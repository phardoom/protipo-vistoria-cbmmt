# Frontend - Analytics

## Visão Geral

O sistema de analytics do frontend é responsável por coletar, processar e enviar dados de uso e comportamento dos usuários para análise e tomada de decisões. Ele implementa estratégias de coleta de dados, métricas de performance e análise de comportamento para garantir insights valiosos sobre o uso da aplicação.

## Estratégias de Analytics

### 1. Sistema de Coleta de Dados

**Responsabilidade:** Sistema de coleta de dados de uso.

**Implementação:**
```typescript
// src/analytics/dataCollection.ts
export interface DataCollectionConfig {
  enablePageTracking: boolean;
  enableEventTracking: boolean;
  enableUserTracking: boolean;
  enablePerformanceTracking: boolean;
  enableErrorTracking: boolean;
  enableCustomMetrics: boolean;
  batchSize: number;
  flushInterval: number;
  enableDebugMode: boolean;
}

export interface AnalyticsEvent {
  id: string;
  type: string;
  category: string;
  action: string;
  label?: string;
  value?: number;
  properties: Record<string, any>;
  timestamp: Date;
  userId?: string;
  sessionId: string;
  pageUrl: string;
  userAgent: string;
  referrer?: string;
}

export class DataCollectionManager {
  private static instance: DataCollectionManager;
  private config: DataCollectionConfig;
  private events: AnalyticsEvent[];
  private isEnabled: boolean;
  private flushTimer: NodeJS.Timeout | null;
  
  static getInstance(): DataCollectionManager {
    if (!DataCollectionManager.instance) {
      DataCollectionManager.instance = new DataCollectionManager();
    }
    return DataCollectionManager.instance;
  }
  
  constructor() {
    this.config = {
      enablePageTracking: true,
      enableEventTracking: true,
      enableUserTracking: true,
      enablePerformanceTracking: true,
      enableErrorTracking: true,
      enableCustomMetrics: true,
      batchSize: 10,
      flushInterval: 30000, // 30 segundos
      enableDebugMode: false,
    };
    
    this.events = [];
    this.isEnabled = false;
    this.flushTimer = null;
  }
  
  // Configurar coleta de dados
  setConfig(config: Partial<DataCollectionConfig>) {
    this.config = { ...this.config, ...config };
  }
  
  // Inicializar coleta de dados
  init() {
    this.isEnabled = true;
    this.setupEventListeners();
    this.setupPerformanceTracking();
    this.setupErrorTracking();
    this.startFlushTimer();
  }
  
  // Configurar listeners de eventos
  private setupEventListeners() {
    if (!this.config.enableEventTracking) return;
    
    // Listener para cliques
    document.addEventListener('click', (event) => {
      this.trackClick(event);
    });
    
    // Listener para formulários
    document.addEventListener('submit', (event) => {
      this.trackFormSubmit(event);
    });
    
    // Listener para mudanças de página
    window.addEventListener('popstate', () => {
      this.trackPageView();
    });
    
    // Listener para scroll
    let scrollTimeout: NodeJS.Timeout;
    window.addEventListener('scroll', () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        this.trackScroll();
      }, 1000);
    });
  }
  
  // Configurar tracking de performance
  private setupPerformanceTracking() {
    if (!this.config.enablePerformanceTracking) return;
    
    // Observer para performance
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        list.getEntries().forEach((entry) => {
          this.trackPerformance(entry);
        });
      });
      
      observer.observe({ entryTypes: ['navigation', 'paint', 'largest-contentful-paint'] });
    }
  }
  
  // Configurar tracking de erros
  private setupErrorTracking() {
    if (!this.config.enableErrorTracking) return;
    
    // Listener para erros JavaScript
    window.addEventListener('error', (event) => {
      this.trackError(event);
    });
    
    // Listener para promises rejeitadas
    window.addEventListener('unhandledrejection', (event) => {
      this.trackPromiseRejection(event);
    });
  }
  
  // Iniciar timer de flush
  private startFlushTimer() {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
    }
    
    this.flushTimer = setInterval(() => {
      this.flush();
    }, this.config.flushInterval);
  }
  
  // Rastrear evento
  trackEvent(type: string, category: string, action: string, label?: string, value?: number, properties: Record<string, any> = {}) {
    if (!this.isEnabled || !this.config.enableEventTracking) return;
    
    const event: AnalyticsEvent = {
      id: this.generateEventId(),
      type,
      category,
      action,
      label,
      value,
      properties,
      timestamp: new Date(),
      sessionId: this.getSessionId(),
      pageUrl: window.location.href,
      userAgent: navigator.userAgent,
      referrer: document.referrer,
    };
    
    this.events.push(event);
    
    if (this.events.length >= this.config.batchSize) {
      this.flush();
    }
  }
  
  // Rastrear visualização de página
  trackPageView(page?: string, title?: string) {
    if (!this.isEnabled || !this.config.enablePageTracking) return;
    
    this.trackEvent('pageview', 'navigation', 'page_view', page, undefined, {
      page_title: title || document.title,
      page_location: page || window.location.href,
      page_path: page || window.location.pathname,
    });
  }
  
  // Rastrear clique
  private trackClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target) return;
    
    const element = target.closest('[data-analytics]');
    if (!element) return;
    
    const analyticsData = element.getAttribute('data-analytics');
    if (!analyticsData) return;
    
    try {
      const data = JSON.parse(analyticsData);
      this.trackEvent('click', data.category || 'interaction', data.action || 'click', data.label, data.value, data.properties);
    } catch (error) {
      console.error('Invalid analytics data:', error);
    }
  }
  
  // Rastrear envio de formulário
  private trackFormSubmit(event: Event) {
    const form = event.target as HTMLFormElement;
    if (!form) return;
    
    this.trackEvent('form', 'interaction', 'form_submit', form.name || form.id, undefined, {
      form_name: form.name,
      form_id: form.id,
      form_action: form.action,
      form_method: form.method,
    });
  }
  
  // Rastrear scroll
  private trackScroll() {
    const scrollPercentage = Math.round((window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100);
    
    this.trackEvent('scroll', 'engagement', 'scroll', undefined, scrollPercentage, {
      scroll_percentage: scrollPercentage,
      scroll_depth: window.scrollY,
    });
  }
  
  // Rastrear performance
  private trackPerformance(entry: PerformanceEntry) {
    this.trackEvent('performance', 'performance', entry.entryType, entry.name, entry.duration, {
      entry_type: entry.entryType,
      entry_name: entry.name,
      entry_duration: entry.duration,
      entry_start_time: entry.startTime,
    });
  }
  
  // Rastrear erro
  private trackError(event: ErrorEvent) {
    this.trackEvent('error', 'error', 'javascript_error', event.message, undefined, {
      error_message: event.message,
      error_filename: event.filename,
      error_line: event.lineno,
      error_column: event.colno,
      error_stack: event.error?.stack,
    });
  }
  
  // Rastrear rejeição de promise
  private trackPromiseRejection(event: PromiseRejectionEvent) {
    this.trackEvent('error', 'error', 'promise_rejection', event.reason?.message || 'Unknown error', undefined, {
      error_message: event.reason?.message,
      error_stack: event.reason?.stack,
    });
  }
  
  // Enviar eventos
  private async flush() {
    if (this.events.length === 0) return;
    
    const eventsToSend = [...this.events];
    this.events = [];
    
    try {
      await this.sendEvents(eventsToSend);
    } catch (error) {
      console.error('Failed to send analytics events:', error);
      // Recolocar eventos na fila em caso de erro
      this.events.unshift(...eventsToSend);
    }
  }
  
  // Enviar eventos para servidor
  private async sendEvents(events: AnalyticsEvent[]) {
    const response = await fetch('/api/analytics/events', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ events }),
    });
    
    if (!response.ok) {
      throw new Error(`Failed to send events: ${response.status}`);
    }
  }
  
  // Gerar ID de evento
  private generateEventId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // Obter ID de sessão
  private getSessionId(): string {
    let sessionId = sessionStorage.getItem('analytics_session_id');
    if (!sessionId) {
      sessionId = this.generateEventId();
      sessionStorage.setItem('analytics_session_id', sessionId);
    }
    return sessionId;
  }
  
  // Habilitar debug
  enableDebug() {
    this.config.enableDebugMode = true;
  }
  
  // Desabilitar debug
  disableDebug() {
    this.config.enableDebugMode = false;
  }
  
  // Obter eventos
  getEvents(): AnalyticsEvent[] {
    return [...this.events];
  }
  
  // Limpar eventos
  clearEvents() {
    this.events = [];
  }
  
  // Obter configuração
  getConfig(): DataCollectionConfig {
    return { ...this.config };
  }
}
```

### 2. Sistema de Métricas

**Responsabilidade:** Sistema de métricas e KPIs.

**Implementação:**
```typescript
// src/analytics/metrics.ts
export interface MetricsConfig {
  enableRealTimeMetrics: boolean;
  enableHistoricalMetrics: boolean;
  enableCustomMetrics: boolean;
  metricsInterval: number;
  enablePerformanceMetrics: boolean;
  enableUserMetrics: boolean;
  enableBusinessMetrics: boolean;
}

export interface Metric {
  id: string;
  name: string;
  type: 'counter' | 'gauge' | 'histogram' | 'timer';
  value: number;
  timestamp: Date;
  tags: Record<string, string>;
  metadata: Record<string, any>;
}

export class MetricsManager {
  private static instance: MetricsManager;
  private config: MetricsConfig;
  private metrics: Map<string, Metric>;
  private isEnabled: boolean;
  private metricsTimer: NodeJS.Timeout | null;
  
  static getInstance(): MetricsManager {
    if (!MetricsManager.instance) {
      MetricsManager.instance = new MetricsManager();
    }
    return MetricsManager.instance;
  }
  
  constructor() {
    this.config = {
      enableRealTimeMetrics: true,
      enableHistoricalMetrics: true,
      enableCustomMetrics: true,
      metricsInterval: 60000, // 1 minuto
      enablePerformanceMetrics: true,
      enableUserMetrics: true,
      enableBusinessMetrics: true,
    };
    
    this.metrics = new Map();
    this.isEnabled = false;
    this.metricsTimer = null;
  }
  
  // Configurar métricas
  setConfig(config: Partial<MetricsConfig>) {
    this.config = { ...this.config, ...config };
  }
  
  // Inicializar métricas
  init() {
    this.isEnabled = true;
    this.setupPerformanceMetrics();
    this.setupUserMetrics();
    this.setupBusinessMetrics();
    this.startMetricsTimer();
  }
  
  // Configurar métricas de performance
  private setupPerformanceMetrics() {
    if (!this.config.enablePerformanceMetrics) return;
    
    // Métricas de carregamento
    window.addEventListener('load', () => {
      this.recordMetric('page_load_time', 'timer', performance.now());
    });
    
    // Métricas de interação
    let interactionStart = 0;
    document.addEventListener('mousedown', () => {
      interactionStart = performance.now();
    });
    
    document.addEventListener('mouseup', () => {
      if (interactionStart > 0) {
        const interactionTime = performance.now() - interactionStart;
        this.recordMetric('interaction_time', 'timer', interactionTime);
        interactionStart = 0;
      }
    });
  }
  
  // Configurar métricas de usuário
  private setupUserMetrics() {
    if (!this.config.enableUserMetrics) return;
    
    // Métricas de sessão
    this.recordMetric('session_start', 'counter', 1);
    
    // Métricas de tempo na página
    let pageStartTime = Date.now();
    window.addEventListener('beforeunload', () => {
      const timeOnPage = Date.now() - pageStartTime;
      this.recordMetric('time_on_page', 'timer', timeOnPage);
    });
  }
  
  // Configurar métricas de negócio
  private setupBusinessMetrics() {
    if (!this.config.enableBusinessMetrics) return;
    
    // Métricas de conversão
    this.recordMetric('page_views', 'counter', 1);
    this.recordMetric('unique_visitors', 'counter', 1);
  }
  
  // Iniciar timer de métricas
  private startMetricsTimer() {
    if (this.metricsTimer) {
      clearInterval(this.metricsTimer);
    }
    
    this.metricsTimer = setInterval(() => {
      this.collectMetrics();
    }, this.config.metricsInterval);
  }
  
  // Registrar métrica
  recordMetric(name: string, type: 'counter' | 'gauge' | 'histogram' | 'timer', value: number, tags: Record<string, string> = {}, metadata: Record<string, any> = {}) {
    if (!this.isEnabled || !this.config.enableCustomMetrics) return;
    
    const metric: Metric = {
      id: this.generateMetricId(),
      name,
      type,
      value,
      timestamp: new Date(),
      tags,
      metadata,
    };
    
    this.metrics.set(metric.id, metric);
  }
  
  // Coletar métricas
  private collectMetrics() {
    if (!this.config.enableRealTimeMetrics) return;
    
    // Coletar métricas de performance
    if (this.config.enablePerformanceMetrics) {
      this.collectPerformanceMetrics();
    }
    
    // Coletar métricas de usuário
    if (this.config.enableUserMetrics) {
      this.collectUserMetrics();
    }
    
    // Coletar métricas de negócio
    if (this.config.enableBusinessMetrics) {
      this.collectBusinessMetrics();
    }
  }
  
  // Coletar métricas de performance
  private collectPerformanceMetrics() {
    // Métricas de memória
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      this.recordMetric('memory_used', 'gauge', memory.usedJSHeapSize);
      this.recordMetric('memory_total', 'gauge', memory.totalJSHeapSize);
      this.recordMetric('memory_limit', 'gauge', memory.jsHeapSizeLimit);
    }
    
    // Métricas de timing
    const timing = performance.timing;
    this.recordMetric('dom_loading', 'timer', timing.domLoading);
    this.recordMetric('dom_interactive', 'timer', timing.domInteractive);
    this.recordMetric('dom_complete', 'timer', timing.domComplete);
  }
  
  // Coletar métricas de usuário
  private collectUserMetrics() {
    // Métricas de viewport
    this.recordMetric('viewport_width', 'gauge', window.innerWidth);
    this.recordMetric('viewport_height', 'gauge', window.innerHeight);
    
    // Métricas de conexão
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      this.recordMetric('connection_type', 'gauge', connection.effectiveType);
      this.recordMetric('connection_speed', 'gauge', connection.downlink);
    }
  }
  
  // Coletar métricas de negócio
  private collectBusinessMetrics() {
    // Métricas de engajamento
    this.recordMetric('scroll_depth', 'gauge', this.getScrollDepth());
    this.recordMetric('time_on_page', 'timer', this.getTimeOnPage());
  }
  
  // Obter profundidade de scroll
  private getScrollDepth(): number {
    const scrollTop = window.scrollY;
    const documentHeight = document.body.scrollHeight;
    const windowHeight = window.innerHeight;
    
    return Math.round((scrollTop / (documentHeight - windowHeight)) * 100);
  }
  
  // Obter tempo na página
  private getTimeOnPage(): number {
    return Date.now() - performance.timing.navigationStart;
  }
  
  // Gerar ID de métrica
  private generateMetricId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // Obter métricas
  getMetrics(): Metric[] {
    return Array.from(this.metrics.values());
  }
  
  // Obter métrica por nome
  getMetricByName(name: string): Metric[] {
    return Array.from(this.metrics.values()).filter(metric => metric.name === name);
  }
  
  // Limpar métricas
  clearMetrics() {
    this.metrics.clear();
  }
  
  // Obter configuração
  getConfig(): MetricsConfig {
    return { ...this.config };
  }
}
```

## Componentes de Analytics

### 1. Componente de Analytics

**Responsabilidade:** Componente principal de analytics.

**Implementação:**
```typescript
// src/components/analytics/AnalyticsProvider.tsx
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { DataCollectionManager } from '../../analytics/dataCollection';
import { MetricsManager } from '../../analytics/metrics';

interface AnalyticsContextType {
  dataCollection: DataCollectionManager;
  metrics: MetricsManager;
  isAnalyticsEnabled: boolean;
  enableAnalytics: () => void;
  disableAnalytics: () => void;
}

const AnalyticsContext = createContext<AnalyticsContextType | null>(null);

interface AnalyticsProviderProps {
  children: ReactNode;
}

export const AnalyticsProvider: React.FC<AnalyticsProviderProps> = ({ children }) => {
  const [isAnalyticsEnabled, setIsAnalyticsEnabled] = useState(false);
  
  const dataCollection = DataCollectionManager.getInstance();
  const metrics = MetricsManager.getInstance();
  
  useEffect(() => {
    enableAnalytics();
    
    return () => {
      disableAnalytics();
    };
  }, []);
  
  const enableAnalytics = () => {
    setIsAnalyticsEnabled(true);
    dataCollection.init();
    metrics.init();
  };
  
  const disableAnalytics = () => {
    setIsAnalyticsEnabled(false);
  };
  
  return (
    <AnalyticsContext.Provider value={{
      dataCollection,
      metrics,
      isAnalyticsEnabled,
      enableAnalytics,
      disableAnalytics,
    }}>
      {children}
    </AnalyticsContext.Provider>
  );
};

export const useAnalytics = () => {
  const context = useContext(AnalyticsContext);
  if (!context) {
    throw new Error('useAnalytics must be used within AnalyticsProvider');
  }
  return context;
};
```

### 2. Hook de Analytics

**Responsabilidade:** Hook para gerenciar analytics.

**Implementação:**
```typescript
// src/hooks/useAnalytics.ts
import { useCallback } from 'react';
import { useAnalytics } from '../components/analytics/AnalyticsProvider';

export const useAnalytics = () => {
  const { dataCollection, metrics, isAnalyticsEnabled } = useAnalytics();
  
  // Rastrear evento
  const trackEvent = useCallback((type: string, category: string, action: string, label?: string, value?: number, properties: Record<string, any> = {}) => {
    dataCollection.trackEvent(type, category, action, label, value, properties);
  }, [dataCollection]);
  
  // Rastrear visualização de página
  const trackPageView = useCallback((page?: string, title?: string) => {
    dataCollection.trackPageView(page, title);
  }, [dataCollection]);
  
  // Registrar métrica
  const recordMetric = useCallback((name: string, type: 'counter' | 'gauge' | 'histogram' | 'timer', value: number, tags: Record<string, string> = {}, metadata: Record<string, any> = {}) => {
    metrics.recordMetric(name, type, value, tags, metadata);
  }, [metrics]);
  
  // Obter eventos
  const getEvents = useCallback(() => {
    return dataCollection.getEvents();
  }, [dataCollection]);
  
  // Obter métricas
  const getMetrics = useCallback(() => {
    return metrics.getMetrics();
  }, [metrics]);
  
  // Obter métrica por nome
  const getMetricByName = useCallback((name: string) => {
    return metrics.getMetricByName(name);
  }, [metrics]);
  
  // Limpar eventos
  const clearEvents = useCallback(() => {
    dataCollection.clearEvents();
  }, [dataCollection]);
  
  // Limpar métricas
  const clearMetrics = useCallback(() => {
    metrics.clearMetrics();
  }, [metrics]);
  
  return {
    isAnalyticsEnabled,
    trackEvent,
    trackPageView,
    recordMetric,
    getEvents,
    getMetrics,
    getMetricByName,
    clearEvents,
    clearMetrics,
  };
};
```

## Configuração de Analytics

### 1. Configuração Inicial

**Responsabilidade:** Configuração inicial do sistema de analytics.

**Implementação:**
```typescript
// src/analytics/index.ts
import { DataCollectionManager } from './dataCollection';
import { MetricsManager } from './metrics';

export const initAnalytics = () => {
  const dataCollection = DataCollectionManager.getInstance();
  const metrics = MetricsManager.getInstance();
  
  // Inicializar coleta de dados
  dataCollection.init();
  
  // Inicializar métricas
  metrics.init();
  
  return {
    dataCollection,
    metrics,
  };
};

export { DataCollectionManager, MetricsManager };
```

## Troubleshooting

### 1. Problemas Comuns

**Eventos não são enviados:**
- Verificar configuração
- Verificar rede
- Verificar servidor

**Métricas não são coletadas:**
- Verificar configuração
- Verificar suporte do navegador
- Verificar dados

**Performance degradada:**
- Verificar configuração
- Verificar frequência de coleta
- Verificar tamanho dos dados

### 2. Soluções

**Debug de Analytics:**
```typescript
// Debug de analytics
const debugAnalytics = () => {
  const dataCollection = DataCollectionManager.getInstance();
  const metrics = MetricsManager.getInstance();
  
  console.log('Data Collection Config:', dataCollection.getConfig());
  console.log('Events:', dataCollection.getEvents());
  console.log('Metrics Config:', metrics.getConfig());
  console.log('Metrics:', metrics.getMetrics());
};
```

## Próximos Passos

### 1. Melhorias Planejadas
- Implementação de analytics em tempo real
- Adição de mais métricas
- Implementação de dashboards
- Otimização de performance

### 2. Novas Funcionalidades
- Analytics para PWA
- Analytics para mobile
- Analytics para desktop
- Análise de comportamento

### 3. Integração
- Integração com ferramentas de analytics
- Integração com sistemas de BI
- Integração com sistemas de relatórios
- Integração com sistemas de alertas