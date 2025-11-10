# Frontend - Internationalization

## Visão Geral

O sistema de internacionalização do frontend é responsável por tornar a aplicação React multilíngue e adaptável a diferentes culturas e regiões. Ele implementa estratégias de tradução, formatação de dados e adaptação cultural para garantir uma experiência localizada para usuários de diferentes países.

## Estratégias de Internacionalização

### 1. Sistema de Tradução

**Responsabilidade:** Sistema de tradução e localização.

**Implementação:**
```typescript
// src/internationalization/translation.ts
export interface TranslationConfig {
  defaultLanguage: string;
  supportedLanguages: string[];
  fallbackLanguage: string;
  enablePluralization: boolean;
  enableContext: boolean;
  enableInterpolation: boolean;
  enableNamespace: boolean;
}

export interface TranslationData {
  [key: string]: string | TranslationData;
}

export interface TranslationContext {
  language: string;
  namespace: string;
  context: string;
  count: number;
  variables: Record<string, any>;
}

export class TranslationManager {
  private static instance: TranslationManager;
  private config: TranslationConfig;
  private translations: Map<string, TranslationData>;
  private currentLanguage: string;
  private currentNamespace: string;
  private currentContext: string;
  
  static getInstance(): TranslationManager {
    if (!TranslationManager.instance) {
      TranslationManager.instance = new TranslationManager();
    }
    return TranslationManager.instance;
  }
  
  constructor() {
    this.config = {
      defaultLanguage: 'pt-BR',
      supportedLanguages: ['pt-BR', 'en-US', 'es-ES'],
      fallbackLanguage: 'pt-BR',
      enablePluralization: true,
      enableContext: true,
      enableInterpolation: true,
      enableNamespace: true,
    };
    
    this.translations = new Map();
    this.currentLanguage = this.config.defaultLanguage;
    this.currentNamespace = 'default';
    this.currentContext = 'default';
  }
  
  // Configurar sistema de tradução
  setConfig(config: Partial<TranslationConfig>) {
    this.config = { ...this.config, ...config };
  }
  
  // Inicializar sistema de tradução
  async init() {
    await this.loadTranslations();
    this.setupLanguageDetection();
    this.setupLanguageSwitching();
  }
  
  // Carregar traduções
  private async loadTranslations() {
    for (const language of this.config.supportedLanguages) {
      try {
        const translation = await this.loadLanguageTranslation(language);
        this.translations.set(language, translation);
      } catch (error) {
        console.error(`Failed to load translation for ${language}:`, error);
      }
    }
  }
  
  // Carregar tradução de idioma
  private async loadLanguageTranslation(language: string): Promise<TranslationData> {
    const response = await fetch(`/locales/${language}.json`);
    if (!response.ok) {
      throw new Error(`Failed to load translation for ${language}`);
    }
    return await response.json();
  }
  
  // Configurar detecção de idioma
  private setupLanguageDetection() {
    // Detectar idioma do navegador
    const browserLanguage = navigator.language || navigator.languages[0];
    const detectedLanguage = this.detectLanguage(browserLanguage);
    
    if (detectedLanguage) {
      this.setLanguage(detectedLanguage);
    }
  }
  
  // Configurar troca de idioma
  private setupLanguageSwitching() {
    // Escutar mudanças de idioma
    window.addEventListener('languagechange', () => {
      const browserLanguage = navigator.language;
      const detectedLanguage = this.detectLanguage(browserLanguage);
      
      if (detectedLanguage && detectedLanguage !== this.currentLanguage) {
        this.setLanguage(detectedLanguage);
      }
    });
  }
  
  // Detectar idioma
  private detectLanguage(browserLanguage: string): string | null {
    // Verificar se o idioma é suportado
    if (this.config.supportedLanguages.includes(browserLanguage)) {
      return browserLanguage;
    }
    
    // Verificar idioma base (sem região)
    const baseLanguage = browserLanguage.split('-')[0];
    const supportedBaseLanguage = this.config.supportedLanguages.find(lang => 
      lang.startsWith(baseLanguage)
    );
    
    if (supportedBaseLanguage) {
      return supportedBaseLanguage;
    }
    
    return null;
  }
  
  // Definir idioma
  setLanguage(language: string) {
    if (!this.config.supportedLanguages.includes(language)) {
      console.warn(`Language ${language} is not supported`);
      return;
    }
    
    this.currentLanguage = language;
    document.documentElement.lang = language;
    
    // Notificar mudança de idioma
    window.dispatchEvent(new CustomEvent('languagechange', { 
      detail: { language } 
    }));
  }
  
  // Obter idioma atual
  getCurrentLanguage(): string {
    return this.currentLanguage;
  }
  
  // Definir namespace
  setNamespace(namespace: string) {
    this.currentNamespace = namespace;
  }
  
  // Obter namespace atual
  getCurrentNamespace(): string {
    return this.currentNamespace;
  }
  
  // Definir contexto
  setContext(context: string) {
    this.currentContext = context;
  }
  
  // Obter contexto atual
  getCurrentContext(): string {
    return this.currentContext;
  }
  
  // Traduzir chave
  translate(key: string, options: Partial<TranslationContext> = {}): string {
    const context: TranslationContext = {
      language: options.language || this.currentLanguage,
      namespace: options.namespace || this.currentNamespace,
      context: options.context || this.currentContext,
      count: options.count || 1,
      variables: options.variables || {},
    };
    
    const translation = this.getTranslation(key, context);
    
    if (this.config.enableInterpolation) {
      return this.interpolate(translation, context.variables);
    }
    
    return translation;
  }
  
  // Obter tradução
  private getTranslation(key: string, context: TranslationContext): string {
    const translation = this.getTranslationFromLanguage(key, context.language, context.namespace);
    
    if (translation) {
      return translation;
    }
    
    // Fallback para idioma padrão
    if (context.language !== this.config.fallbackLanguage) {
      const fallbackTranslation = this.getTranslationFromLanguage(
        key, 
        this.config.fallbackLanguage, 
        context.namespace
      );
      
      if (fallbackTranslation) {
        return fallbackTranslation;
      }
    }
    
    // Fallback para chave
    return key;
  }
  
  // Obter tradução de idioma específico
  private getTranslationFromLanguage(key: string, language: string, namespace: string): string | null {
    const languageTranslations = this.translations.get(language);
    if (!languageTranslations) return null;
    
    const namespaceTranslations = languageTranslations[namespace];
    if (!namespaceTranslations) return null;
    
    const keys = key.split('.');
    let translation: any = namespaceTranslations;
    
    for (const k of keys) {
      if (typeof translation === 'object' && translation !== null) {
        translation = translation[k];
      } else {
        return null;
      }
    }
    
    if (typeof translation === 'string') {
      return translation;
    }
    
    return null;
  }
  
  // Interpolar variáveis
  private interpolate(text: string, variables: Record<string, any>): string {
    return text.replace(/\{\{(\w+)\}\}/g, (match, key) => {
      return variables[key] !== undefined ? String(variables[key]) : match;
    });
  }
  
  // Verificar se chave existe
  hasTranslation(key: string, language?: string, namespace?: string): boolean {
    const lang = language || this.currentLanguage;
    const ns = namespace || this.currentNamespace;
    
    return this.getTranslationFromLanguage(key, lang, ns) !== null;
  }
  
  // Obter todas as traduções
  getAllTranslations(language?: string, namespace?: string): TranslationData {
    const lang = language || this.currentLanguage;
    const ns = namespace || this.currentNamespace;
    
    const languageTranslations = this.translations.get(lang);
    if (!languageTranslations) return {};
    
    return languageTranslations[ns] || {};
  }
  
  // Obter idiomas suportados
  getSupportedLanguages(): string[] {
    return [...this.config.supportedLanguages];
  }
  
  // Obter configuração
  getConfig(): TranslationConfig {
    return { ...this.config };
  }
}
```

### 2. Formatação de Dados

**Responsabilidade:** Formatação de dados localizados.

**Implementação:**
```typescript
// src/internationalization/formatting.ts
export interface FormattingConfig {
  defaultLocale: string;
  supportedLocales: string[];
  enableNumberFormatting: boolean;
  enableDateFormatting: boolean;
  enableCurrencyFormatting: boolean;
  enableTimeFormatting: boolean;
  enableRelativeTimeFormatting: boolean;
}

export interface FormattingOptions {
  locale?: string;
  style?: 'decimal' | 'currency' | 'percent';
  currency?: string;
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
  useGrouping?: boolean;
  timeZone?: string;
  format?: 'short' | 'medium' | 'long' | 'full';
  relative?: boolean;
}

export class FormattingManager {
  private static instance: FormattingManager;
  private config: FormattingConfig;
  private currentLocale: string;
  private formatters: Map<string, Intl.NumberFormat | Intl.DateTimeFormat | Intl.RelativeTimeFormat>;
  
  static getInstance(): FormattingManager {
    if (!FormattingManager.instance) {
      FormattingManager.instance = new FormattingManager();
    }
    return FormattingManager.instance;
  }
  
  constructor() {
    this.config = {
      defaultLocale: 'pt-BR',
      supportedLocales: ['pt-BR', 'en-US', 'es-ES'],
      enableNumberFormatting: true,
      enableDateFormatting: true,
      enableCurrencyFormatting: true,
      enableTimeFormatting: true,
      enableRelativeTimeFormatting: true,
    };
    
    this.currentLocale = this.config.defaultLocale;
    this.formatters = new Map();
  }
  
  // Configurar formatação
  setConfig(config: Partial<FormattingConfig>) {
    this.config = { ...this.config, ...config };
  }
  
  // Inicializar formatação
  init() {
    this.setupLocaleDetection();
    this.setupFormatters();
  }
  
  // Configurar detecção de locale
  private setupLocaleDetection() {
    const browserLocale = navigator.language || navigator.languages[0];
    const detectedLocale = this.detectLocale(browserLocale);
    
    if (detectedLocale) {
      this.setLocale(detectedLocale);
    }
  }
  
  // Configurar formatadores
  private setupFormatters() {
    // Configurar formatadores para cada locale suportado
    for (const locale of this.config.supportedLocales) {
      this.setupLocaleFormatters(locale);
    }
  }
  
  // Configurar formatadores para locale específico
  private setupLocaleFormatters(locale: string) {
    // Formatador de números
    if (this.config.enableNumberFormatting) {
      this.formatters.set(`${locale}-number`, new Intl.NumberFormat(locale));
    }
    
    // Formatador de moeda
    if (this.config.enableCurrencyFormatting) {
      this.formatters.set(`${locale}-currency`, new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: this.getCurrencyForLocale(locale),
      }));
    }
    
    // Formatador de percentual
    if (this.config.enableNumberFormatting) {
      this.formatters.set(`${locale}-percent`, new Intl.NumberFormat(locale, {
        style: 'percent',
      }));
    }
    
    // Formatador de data
    if (this.config.enableDateFormatting) {
      this.formatters.set(`${locale}-date`, new Intl.DateTimeFormat(locale));
    }
    
    // Formatador de tempo
    if (this.config.enableTimeFormatting) {
      this.formatters.set(`${locale}-time`, new Intl.DateTimeFormat(locale, {
        timeStyle: 'medium',
      }));
    }
    
    // Formatador de data e tempo
    if (this.config.enableDateFormatting && this.config.enableTimeFormatting) {
      this.formatters.set(`${locale}-datetime`, new Intl.DateTimeFormat(locale, {
        dateStyle: 'medium',
        timeStyle: 'medium',
      }));
    }
    
    // Formatador de tempo relativo
    if (this.config.enableRelativeTimeFormatting) {
      this.formatters.set(`${locale}-relative`, new Intl.RelativeTimeFormat(locale));
    }
  }
  
  // Detectar locale
  private detectLocale(browserLocale: string): string | null {
    // Verificar se o locale é suportado
    if (this.config.supportedLocales.includes(browserLocale)) {
      return browserLocale;
    }
    
    // Verificar locale base (sem região)
    const baseLocale = browserLocale.split('-')[0];
    const supportedBaseLocale = this.config.supportedLocales.find(locale => 
      locale.startsWith(baseLocale)
    );
    
    if (supportedBaseLocale) {
      return supportedBaseLocale;
    }
    
    return null;
  }
  
  // Definir locale
  setLocale(locale: string) {
    if (!this.config.supportedLocales.includes(locale)) {
      console.warn(`Locale ${locale} is not supported`);
      return;
    }
    
    this.currentLocale = locale;
    
    // Notificar mudança de locale
    window.dispatchEvent(new CustomEvent('localechange', { 
      detail: { locale } 
    }));
  }
  
  // Obter locale atual
  getCurrentLocale(): string {
    return this.currentLocale;
  }
  
  // Formatar número
  formatNumber(value: number, options: FormattingOptions = {}): string {
    if (!this.config.enableNumberFormatting) {
      return value.toString();
    }
    
    const locale = options.locale || this.currentLocale;
    const formatter = this.formatters.get(`${locale}-number`) as Intl.NumberFormat;
    
    if (!formatter) {
      return value.toString();
    }
    
    return formatter.format(value);
  }
  
  // Formatar moeda
  formatCurrency(value: number, options: FormattingOptions = {}): string {
    if (!this.config.enableCurrencyFormatting) {
      return value.toString();
    }
    
    const locale = options.locale || this.currentLocale;
    const currency = options.currency || this.getCurrencyForLocale(locale);
    
    const formatter = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: options.minimumFractionDigits,
      maximumFractionDigits: options.maximumFractionDigits,
      useGrouping: options.useGrouping,
    });
    
    return formatter.format(value);
  }
  
  // Formatar percentual
  formatPercent(value: number, options: FormattingOptions = {}): string {
    if (!this.config.enableNumberFormatting) {
      return `${value}%`;
    }
    
    const locale = options.locale || this.currentLocale;
    const formatter = this.formatters.get(`${locale}-percent`) as Intl.NumberFormat;
    
    if (!formatter) {
      return `${value}%`;
    }
    
    return formatter.format(value);
  }
  
  // Formatar data
  formatDate(value: Date, options: FormattingOptions = {}): string {
    if (!this.config.enableDateFormatting) {
      return value.toLocaleDateString();
    }
    
    const locale = options.locale || this.currentLocale;
    const format = options.format || 'medium';
    
    const formatter = new Intl.DateTimeFormat(locale, {
      dateStyle: format,
      timeZone: options.timeZone,
    });
    
    return formatter.format(value);
  }
  
  // Formatar tempo
  formatTime(value: Date, options: FormattingOptions = {}): string {
    if (!this.config.enableTimeFormatting) {
      return value.toLocaleTimeString();
    }
    
    const locale = options.locale || this.currentLocale;
    const format = options.format || 'medium';
    
    const formatter = new Intl.DateTimeFormat(locale, {
      timeStyle: format,
      timeZone: options.timeZone,
    });
    
    return formatter.format(value);
  }
  
  // Formatar data e tempo
  formatDateTime(value: Date, options: FormattingOptions = {}): string {
    if (!this.config.enableDateFormatting || !this.config.enableTimeFormatting) {
      return value.toLocaleString();
    }
    
    const locale = options.locale || this.currentLocale;
    const format = options.format || 'medium';
    
    const formatter = new Intl.DateTimeFormat(locale, {
      dateStyle: format,
      timeStyle: format,
      timeZone: options.timeZone,
    });
    
    return formatter.format(value);
  }
  
  // Formatar tempo relativo
  formatRelativeTime(value: Date, options: FormattingOptions = {}): string {
    if (!this.config.enableRelativeTimeFormatting) {
      return value.toLocaleString();
    }
    
    const locale = options.locale || this.currentLocale;
    const formatter = this.formatters.get(`${locale}-relative`) as Intl.RelativeTimeFormat;
    
    if (!formatter) {
      return value.toLocaleString();
    }
    
    const now = new Date();
    const diff = value.getTime() - now.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const months = Math.floor(days / 30);
    const years = Math.floor(months / 12);
    
    if (Math.abs(years) >= 1) {
      return formatter.format(years, 'year');
    } else if (Math.abs(months) >= 1) {
      return formatter.format(months, 'month');
    } else if (Math.abs(days) >= 1) {
      return formatter.format(days, 'day');
    } else if (Math.abs(hours) >= 1) {
      return formatter.format(hours, 'hour');
    } else if (Math.abs(minutes) >= 1) {
      return formatter.format(minutes, 'minute');
    } else {
      return formatter.format(seconds, 'second');
    }
  }
  
  // Obter moeda para locale
  private getCurrencyForLocale(locale: string): string {
    const currencyMap: Record<string, string> = {
      'pt-BR': 'BRL',
      'en-US': 'USD',
      'es-ES': 'EUR',
    };
    
    return currencyMap[locale] || 'USD';
  }
  
  // Obter locales suportados
  getSupportedLocales(): string[] {
    return [...this.config.supportedLocales];
  }
  
  // Obter configuração
  getConfig(): FormattingConfig {
    return { ...this.config };
  }
}
```

### 3. Adaptação Cultural

**Responsabilidade:** Adaptação cultural e regional.

**Implementação:**
```typescript
// src/internationalization/culturalAdaptation.ts
export interface CulturalAdaptationConfig {
  defaultCulture: string;
  supportedCultures: string[];
  enableCulturalFormatting: boolean;
  enableCulturalColors: boolean;
  enableCulturalImages: boolean;
  enableCulturalText: boolean;
  enableCulturalLayout: boolean;
}

export interface CulturalData {
  culture: string;
  language: string;
  region: string;
  currency: string;
  dateFormat: string;
  timeFormat: string;
  numberFormat: string;
  colors: Record<string, string>;
  images: Record<string, string>;
  text: Record<string, string>;
  layout: Record<string, any>;
}

export class CulturalAdaptationManager {
  private static instance: CulturalAdaptationManager;
  private config: CulturalAdaptationConfig;
  private culturalData: Map<string, CulturalData>;
  private currentCulture: string;
  
  static getInstance(): CulturalAdaptationManager {
    if (!CulturalAdaptationManager.instance) {
      CulturalAdaptationManager.instance = new CulturalAdaptationManager();
    }
    return CulturalAdaptationManager.instance;
  }
  
  constructor() {
    this.config = {
      defaultCulture: 'pt-BR',
      supportedCultures: ['pt-BR', 'en-US', 'es-ES'],
      enableCulturalFormatting: true,
      enableCulturalColors: true,
      enableCulturalImages: true,
      enableCulturalText: true,
      enableCulturalLayout: true,
    };
    
    this.culturalData = new Map();
    this.currentCulture = this.config.defaultCulture;
  }
  
  // Configurar adaptação cultural
  setConfig(config: Partial<CulturalAdaptationConfig>) {
    this.config = { ...this.config, ...config };
  }
  
  // Inicializar adaptação cultural
  async init() {
    await this.loadCulturalData();
    this.setupCulturalDetection();
    this.setupCulturalSwitching();
  }
  
  // Carregar dados culturais
  private async loadCulturalData() {
    for (const culture of this.config.supportedCultures) {
      try {
        const data = await this.loadCultureData(culture);
        this.culturalData.set(culture, data);
      } catch (error) {
        console.error(`Failed to load cultural data for ${culture}:`, error);
      }
    }
  }
  
  // Carregar dados de cultura específica
  private async loadCultureData(culture: string): Promise<CulturalData> {
    const response = await fetch(`/cultures/${culture}.json`);
    if (!response.ok) {
      throw new Error(`Failed to load cultural data for ${culture}`);
    }
    return await response.json();
  }
  
  // Configurar detecção cultural
  private setupCulturalDetection() {
    const browserCulture = navigator.language || navigator.languages[0];
    const detectedCulture = this.detectCulture(browserCulture);
    
    if (detectedCulture) {
      this.setCulture(detectedCulture);
    }
  }
  
  // Configurar troca de cultura
  private setupCulturalSwitching() {
    window.addEventListener('culturechange', (event: CustomEvent) => {
      const culture = event.detail.culture;
      if (culture && culture !== this.currentCulture) {
        this.setCulture(culture);
      }
    });
  }
  
  // Detectar cultura
  private detectCulture(browserCulture: string): string | null {
    // Verificar se a cultura é suportada
    if (this.config.supportedCultures.includes(browserCulture)) {
      return browserCulture;
    }
    
    // Verificar cultura base (sem região)
    const baseCulture = browserCulture.split('-')[0];
    const supportedBaseCulture = this.config.supportedCultures.find(culture => 
      culture.startsWith(baseCulture)
    );
    
    if (supportedBaseCulture) {
      return supportedBaseCulture;
    }
    
    return null;
  }
  
  // Definir cultura
  setCulture(culture: string) {
    if (!this.config.supportedCultures.includes(culture)) {
      console.warn(`Culture ${culture} is not supported`);
      return;
    }
    
    this.currentCulture = culture;
    this.applyCulturalAdaptations();
    
    // Notificar mudança de cultura
    window.dispatchEvent(new CustomEvent('culturechange', { 
      detail: { culture } 
    }));
  }
  
  // Obter cultura atual
  getCurrentCulture(): string {
    return this.currentCulture;
  }
  
  // Aplicar adaptações culturais
  private applyCulturalAdaptations() {
    const cultureData = this.culturalData.get(this.currentCulture);
    if (!cultureData) return;
    
    // Aplicar cores culturais
    if (this.config.enableCulturalColors) {
      this.applyCulturalColors(cultureData.colors);
    }
    
    // Aplicar imagens culturais
    if (this.config.enableCulturalImages) {
      this.applyCulturalImages(cultureData.images);
    }
    
    // Aplicar texto cultural
    if (this.config.enableCulturalText) {
      this.applyCulturalText(cultureData.text);
    }
    
    // Aplicar layout cultural
    if (this.config.enableCulturalLayout) {
      this.applyCulturalLayout(cultureData.layout);
    }
  }
  
  // Aplicar cores culturais
  private applyCulturalColors(colors: Record<string, string>) {
    const root = document.documentElement;
    
    Object.entries(colors).forEach(([key, value]) => {
      root.style.setProperty(`--color-${key}`, value);
    });
  }
  
  // Aplicar imagens culturais
  private applyCulturalImages(images: Record<string, string>) {
    Object.entries(images).forEach(([key, value]) => {
      const elements = document.querySelectorAll(`[data-image="${key}"]`);
      elements.forEach(element => {
        if (element instanceof HTMLImageElement) {
          element.src = value;
        } else if (element instanceof HTMLElement) {
          element.style.backgroundImage = `url(${value})`;
        }
      });
    });
  }
  
  // Aplicar texto cultural
  private applyCulturalText(text: Record<string, string>) {
    Object.entries(text).forEach(([key, value]) => {
      const elements = document.querySelectorAll(`[data-text="${key}"]`);
      elements.forEach(element => {
        element.textContent = value;
      });
    });
  }
  
  // Aplicar layout cultural
  private applyCulturalLayout(layout: Record<string, any>) {
    const root = document.documentElement;
    
    Object.entries(layout).forEach(([key, value]) => {
      if (typeof value === 'string') {
        root.style.setProperty(`--layout-${key}`, value);
      } else if (typeof value === 'object') {
        Object.entries(value).forEach(([subKey, subValue]) => {
          root.style.setProperty(`--layout-${key}-${subKey}`, String(subValue));
        });
      }
    });
  }
  
  // Obter dados culturais
  getCulturalData(culture?: string): CulturalData | null {
    const targetCulture = culture || this.currentCulture;
    return this.culturalData.get(targetCulture) || null;
  }
  
  // Obter cor cultural
  getCulturalColor(key: string, culture?: string): string | null {
    const cultureData = this.getCulturalData(culture);
    if (!cultureData) return null;
    
    return cultureData.colors[key] || null;
  }
  
  // Obter imagem cultural
  getCulturalImage(key: string, culture?: string): string | null {
    const cultureData = this.getCulturalData(culture);
    if (!cultureData) return null;
    
    return cultureData.images[key] || null;
  }
  
  // Obter texto cultural
  getCulturalText(key: string, culture?: string): string | null {
    const cultureData = this.getCulturalData(culture);
    if (!cultureData) return null;
    
    return cultureData.text[key] || null;
  }
  
  // Obter layout cultural
  getCulturalLayout(key: string, culture?: string): any {
    const cultureData = this.getCulturalData(culture);
    if (!cultureData) return null;
    
    return cultureData.layout[key] || null;
  }
  
  // Obter culturas suportadas
  getSupportedCultures(): string[] {
    return [...this.config.supportedCultures];
  }
  
  // Obter configuração
  getConfig(): CulturalAdaptationConfig {
    return { ...this.config };
  }
}
```

## Componentes de Internacionalização

### 1. Componente de Internacionalização

**Responsabilidade:** Componente principal de internacionalização.

**Implementação:**
```typescript
// src/components/internationalization/InternationalizationProvider.tsx
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { TranslationManager } from '../../internationalization/translation';
import { FormattingManager } from '../../internationalization/formatting';
import { CulturalAdaptationManager } from '../../internationalization/culturalAdaptation';

interface InternationalizationContextType {
  translation: TranslationManager;
  formatting: FormattingManager;
  culturalAdaptation: CulturalAdaptationManager;
  isInternationalized: boolean;
  enableInternationalization: () => void;
  disableInternationalization: () => void;
}

const InternationalizationContext = createContext<InternationalizationContextType | null>(null);

interface InternationalizationProviderProps {
  children: ReactNode;
}

export const InternationalizationProvider: React.FC<InternationalizationProviderProps> = ({ children }) => {
  const [isInternationalized, setIsInternationalized] = useState(false);
  
  const translation = TranslationManager.getInstance();
  const formatting = FormattingManager.getInstance();
  const culturalAdaptation = CulturalAdaptationManager.getInstance();
  
  useEffect(() => {
    enableInternationalization();
    
    return () => {
      disableInternationalization();
    };
  }, []);
  
  const enableInternationalization = async () => {
    setIsInternationalized(true);
    await translation.init();
    formatting.init();
    await culturalAdaptation.init();
  };
  
  const disableInternationalization = () => {
    setIsInternationalized(false);
  };
  
  return (
    <InternationalizationContext.Provider value={{
      translation,
      formatting,
      culturalAdaptation,
      isInternationalized,
      enableInternationalization,
      disableInternationalization,
    }}>
      {children}
    </InternationalizationContext.Provider>
  );
};

export const useInternationalization = () => {
  const context = useContext(InternationalizationContext);
  if (!context) {
    throw new Error('useInternationalization must be used within InternationalizationProvider');
  }
  return context;
};
```

### 2. Hook de Internacionalização

**Responsabilidade:** Hook para gerenciar internacionalização.

**Implementação:**
```typescript
// src/hooks/useInternationalization.ts
import { useCallback } from 'react';
import { useInternationalization } from '../components/internationalization/InternationalizationProvider';

export const useInternationalization = () => {
  const { 
    translation, 
    formatting, 
    culturalAdaptation, 
    isInternationalized 
  } = useInternationalization();
  
  // Traduzir texto
  const t = useCallback((key: string, options: any = {}) => {
    return translation.translate(key, options);
  }, [translation]);
  
  // Verificar se tradução existe
  const hasTranslation = useCallback((key: string, language?: string, namespace?: string) => {
    return translation.hasTranslation(key, language, namespace);
  }, [translation]);
  
  // Obter todas as traduções
  const getAllTranslations = useCallback((language?: string, namespace?: string) => {
    return translation.getAllTranslations(language, namespace);
  }, [translation]);
  
  // Definir idioma
  const setLanguage = useCallback((language: string) => {
    translation.setLanguage(language);
  }, [translation]);
  
  // Obter idioma atual
  const getCurrentLanguage = useCallback(() => {
    return translation.getCurrentLanguage();
  }, [translation]);
  
  // Obter idiomas suportados
  const getSupportedLanguages = useCallback(() => {
    return translation.getSupportedLanguages();
  }, [translation]);
  
  // Formatar número
  const formatNumber = useCallback((value: number, options: any = {}) => {
    return formatting.formatNumber(value, options);
  }, [formatting]);
  
  // Formatar moeda
  const formatCurrency = useCallback((value: number, options: any = {}) => {
    return formatting.formatCurrency(value, options);
  }, [formatting]);
  
  // Formatar percentual
  const formatPercent = useCallback((value: number, options: any = {}) => {
    return formatting.formatPercent(value, options);
  }, [formatting]);
  
  // Formatar data
  const formatDate = useCallback((value: Date, options: any = {}) => {
    return formatting.formatDate(value, options);
  }, [formatting]);
  
  // Formatar tempo
  const formatTime = useCallback((value: Date, options: any = {}) => {
    return formatting.formatTime(value, options);
  }, [formatting]);
  
  // Formatar data e tempo
  const formatDateTime = useCallback((value: Date, options: any = {}) => {
    return formatting.formatDateTime(value, options);
  }, [formatting]);
  
  // Formatar tempo relativo
  const formatRelativeTime = useCallback((value: Date, options: any = {}) => {
    return formatting.formatRelativeTime(value, options);
  }, [formatting]);
  
  // Definir locale
  const setLocale = useCallback((locale: string) => {
    formatting.setLocale(locale);
  }, [formatting]);
  
  // Obter locale atual
  const getCurrentLocale = useCallback(() => {
    return formatting.getCurrentLocale();
  }, [formatting]);
  
  // Obter locales suportados
  const getSupportedLocales = useCallback(() => {
    return formatting.getSupportedLocales();
  }, [formatting]);
  
  // Definir cultura
  const setCulture = useCallback((culture: string) => {
    culturalAdaptation.setCulture(culture);
  }, [culturalAdaptation]);
  
  // Obter cultura atual
  const getCurrentCulture = useCallback(() => {
    return culturalAdaptation.getCurrentCulture();
  }, [culturalAdaptation]);
  
  // Obter dados culturais
  const getCulturalData = useCallback((culture?: string) => {
    return culturalAdaptation.getCulturalData(culture);
  }, [culturalAdaptation]);
  
  // Obter cor cultural
  const getCulturalColor = useCallback((key: string, culture?: string) => {
    return culturalAdaptation.getCulturalColor(key, culture);
  }, [culturalAdaptation]);
  
  // Obter imagem cultural
  const getCulturalImage = useCallback((key: string, culture?: string) => {
    return culturalAdaptation.getCulturalImage(key, culture);
  }, [culturalAdaptation]);
  
  // Obter texto cultural
  const getCulturalText = useCallback((key: string, culture?: string) => {
    return culturalAdaptation.getCulturalText(key, culture);
  }, [culturalAdaptation]);
  
  // Obter layout cultural
  const getCulturalLayout = useCallback((key: string, culture?: string) => {
    return culturalAdaptation.getCulturalLayout(key, culture);
  }, [culturalAdaptation]);
  
  // Obter culturas suportadas
  const getSupportedCultures = useCallback(() => {
    return culturalAdaptation.getSupportedCultures();
  }, [culturalAdaptation]);
  
  return {
    isInternationalized,
    t,
    hasTranslation,
    getAllTranslations,
    setLanguage,
    getCurrentLanguage,
    getSupportedLanguages,
    formatNumber,
    formatCurrency,
    formatPercent,
    formatDate,
    formatTime,
    formatDateTime,
    formatRelativeTime,
    setLocale,
    getCurrentLocale,
    getSupportedLocales,
    setCulture,
    getCurrentCulture,
    getCulturalData,
    getCulturalColor,
    getCulturalImage,
    getCulturalText,
    getCulturalLayout,
    getSupportedCultures,
  };
};
```

## Configuração de Internacionalização

### 1. Configuração Inicial

**Responsabilidade:** Configuração inicial do sistema de internacionalização.

**Implementação:**
```typescript
// src/internationalization/index.ts
import { TranslationManager } from './translation';
import { FormattingManager } from './formatting';
import { CulturalAdaptationManager } from './culturalAdaptation';

export const initInternationalization = async () => {
  const translation = TranslationManager.getInstance();
  const formatting = FormattingManager.getInstance();
  const culturalAdaptation = CulturalAdaptationManager.getInstance();
  
  // Inicializar sistema de tradução
  await translation.init();
  
  // Inicializar formatação
  formatting.init();
  
  // Inicializar adaptação cultural
  await culturalAdaptation.init();
  
  return {
    translation,
    formatting,
    culturalAdaptation,
  };
};

export { TranslationManager, FormattingManager, CulturalAdaptationManager };
```

## Troubleshooting

### 1. Problemas Comuns

**Traduções não carregam:**
- Verificar arquivos de tradução
- Verificar configuração
- Verificar rede

**Formatação não funciona:**
- Verificar suporte do navegador
- Verificar configuração
- Verificar dados

**Adaptação cultural não aplica:**
- Verificar dados culturais
- Verificar configuração
- Verificar elementos

### 2. Soluções

**Debug de Internacionalização:**
```typescript
// Debug de internacionalização
const debugInternationalization = () => {
  const translation = TranslationManager.getInstance();
  const formatting = FormattingManager.getInstance();
  const culturalAdaptation = CulturalAdaptationManager.getInstance();
  
  console.log('Translation Config:', translation.getConfig());
  console.log('Current Language:', translation.getCurrentLanguage());
  console.log('Supported Languages:', translation.getSupportedLanguages());
  console.log('Formatting Config:', formatting.getConfig());
  console.log('Current Locale:', formatting.getCurrentLocale());
  console.log('Supported Locales:', formatting.getSupportedLocales());
  console.log('Cultural Adaptation Config:', culturalAdaptation.getConfig());
  console.log('Current Culture:', culturalAdaptation.getCurrentCulture());
  console.log('Supported Cultures:', culturalAdaptation.getSupportedCultures());
};
```

## Próximos Passos

### 1. Melhorias Planejadas
- Implementação de tradução automática
- Adição de mais idiomas
- Implementação de RTL
- Otimização de performance

### 2. Novas Funcionalidades
- Internacionalização para PWA
- Internacionalização para mobile
- Internacionalização para desktop
- Análise de uso

### 3. Integração
- Integração com ferramentas de tradução
- Integração com sistemas de localização
- Integração com sistemas de análise
- Integração com sistemas de relatórios