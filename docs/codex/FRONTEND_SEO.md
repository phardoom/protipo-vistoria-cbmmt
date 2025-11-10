# Frontend - SEO

## Visão Geral

O sistema de SEO do frontend é responsável por otimizar a aplicação React para mecanismos de busca e melhorar a visibilidade online. Ele implementa estratégias de otimização técnica, conteúdo e estrutura para garantir melhor ranking nos resultados de busca.

## Estratégias de SEO

### 1. Sistema de Meta Tags

**Responsabilidade:** Sistema de gerenciamento de meta tags.

**Implementação:**
```typescript
// src/seo/metaTags.ts
export interface MetaTagConfig {
  enableDynamicMetaTags: boolean;
  enableOpenGraph: boolean;
  enableTwitterCards: boolean;
  enableSchemaMarkup: boolean;
  enableCanonicalUrls: boolean;
  enableRobotsMeta: boolean;
  enableViewportMeta: boolean;
  enableCharsetMeta: boolean;
}

export interface MetaTag {
  name?: string;
  property?: string;
  content: string;
  httpEquiv?: string;
}

export interface OpenGraphTag {
  property: string;
  content: string;
}

export interface TwitterCardTag {
  name: string;
  content: string;
}

export class MetaTagsManager {
  private static instance: MetaTagsManager;
  private config: MetaTagConfig;
  private metaTags: Map<string, MetaTag>;
  private openGraphTags: Map<string, OpenGraphTag>;
  private twitterCardTags: Map<string, TwitterCardTag>;
  
  static getInstance(): MetaTagsManager {
    if (!MetaTagsManager.instance) {
      MetaTagsManager.instance = new MetaTagsManager();
    }
    return MetaTagsManager.instance;
  }
  
  constructor() {
    this.config = {
      enableDynamicMetaTags: true,
      enableOpenGraph: true,
      enableTwitterCards: true,
      enableSchemaMarkup: true,
      enableCanonicalUrls: true,
      enableRobotsMeta: true,
      enableViewportMeta: true,
      enableCharsetMeta: true,
    };
    
    this.metaTags = new Map();
    this.openGraphTags = new Map();
    this.twitterCardTags = new Map();
  }
  
  // Configurar meta tags
  setConfig(config: Partial<MetaTagConfig>) {
    this.config = { ...this.config, ...config };
  }
  
  // Inicializar meta tags
  init() {
    this.setupDefaultMetaTags();
    this.setupDynamicMetaTags();
  }
  
  // Configurar meta tags padrão
  private setupDefaultMetaTags() {
    // Charset
    if (this.config.enableCharsetMeta) {
      this.setMetaTag('charset', 'utf-8');
    }
    
    // Viewport
    if (this.config.enableViewportMeta) {
      this.setMetaTag('viewport', 'width=device-width, initial-scale=1.0');
    }
    
    // Robots
    if (this.config.enableRobotsMeta) {
      this.setMetaTag('robots', 'index, follow');
    }
  }
  
  // Configurar meta tags dinâmicas
  private setupDynamicMetaTags() {
    if (!this.config.enableDynamicMetaTags) return;
    
    // Observer para mudanças de rota
    window.addEventListener('popstate', () => {
      this.updateMetaTagsForCurrentRoute();
    });
    
    // Observer para mudanças de título
    const titleObserver = new MutationObserver(() => {
      this.updateMetaTagsForCurrentRoute();
    });
    
    titleObserver.observe(document.head, {
      childList: true,
      subtree: true,
    });
  }
  
  // Definir meta tag
  setMetaTag(name: string, content: string, httpEquiv?: string) {
    const metaTag: MetaTag = {
      name,
      content,
      httpEquiv,
    };
    
    this.metaTags.set(name, metaTag);
    this.updateMetaTagInDOM(metaTag);
  }
  
  // Definir tag Open Graph
  setOpenGraphTag(property: string, content: string) {
    if (!this.config.enableOpenGraph) return;
    
    const openGraphTag: OpenGraphTag = {
      property,
      content,
    };
    
    this.openGraphTags.set(property, openGraphTag);
    this.updateOpenGraphTagInDOM(openGraphTag);
  }
  
  // Definir tag Twitter Card
  setTwitterCardTag(name: string, content: string) {
    if (!this.config.enableTwitterCards) return;
    
    const twitterCardTag: TwitterCardTag = {
      name,
      content,
    };
    
    this.twitterCardTags.set(name, twitterCardTag);
    this.updateTwitterCardTagInDOM(twitterCardTag);
  }
  
  // Atualizar meta tag no DOM
  private updateMetaTagInDOM(metaTag: MetaTag) {
    let element = document.querySelector(`meta[name="${metaTag.name}"]`) as HTMLMetaElement;
    
    if (!element) {
      element = document.createElement('meta');
      if (metaTag.name) {
        element.setAttribute('name', metaTag.name);
      }
      if (metaTag.httpEquiv) {
        element.setAttribute('http-equiv', metaTag.httpEquiv);
      }
      document.head.appendChild(element);
    }
    
    element.setAttribute('content', metaTag.content);
  }
  
  // Atualizar tag Open Graph no DOM
  private updateOpenGraphTagInDOM(openGraphTag: OpenGraphTag) {
    let element = document.querySelector(`meta[property="${openGraphTag.property}"]`) as HTMLMetaElement;
    
    if (!element) {
      element = document.createElement('meta');
      element.setAttribute('property', openGraphTag.property);
      document.head.appendChild(element);
    }
    
    element.setAttribute('content', openGraphTag.content);
  }
  
  // Atualizar tag Twitter Card no DOM
  private updateTwitterCardTagInDOM(twitterCardTag: TwitterCardTag) {
    let element = document.querySelector(`meta[name="${twitterCardTag.name}"]`) as HTMLMetaElement;
    
    if (!element) {
      element = document.createElement('meta');
      element.setAttribute('name', twitterCardTag.name);
      document.head.appendChild(element);
    }
    
    element.setAttribute('content', twitterCardTag.content);
  }
  
  // Atualizar meta tags para rota atual
  private updateMetaTagsForCurrentRoute() {
    const currentPath = window.location.pathname;
    const currentTitle = document.title;
    
    // Atualizar título
    this.setMetaTag('title', currentTitle);
    
    // Atualizar descrição
    const description = this.generateDescriptionForRoute(currentPath);
    this.setMetaTag('description', description);
    
    // Atualizar palavras-chave
    const keywords = this.generateKeywordsForRoute(currentPath);
    this.setMetaTag('keywords', keywords);
    
    // Atualizar Open Graph
    if (this.config.enableOpenGraph) {
      this.updateOpenGraphForRoute(currentPath, currentTitle, description);
    }
    
    // Atualizar Twitter Cards
    if (this.config.enableTwitterCards) {
      this.updateTwitterCardsForRoute(currentPath, currentTitle, description);
    }
    
    // Atualizar URL canônica
    if (this.config.enableCanonicalUrls) {
      this.updateCanonicalUrl(currentPath);
    }
  }
  
  // Gerar descrição para rota
  private generateDescriptionForRoute(path: string): string {
    const descriptions: Record<string, string> = {
      '/': 'Sistema de Auto Vistoria Digital para Bombeiros - Gerencie vistorias e processos PSCIP de forma eficiente',
      '/dashboard': 'Dashboard do Sistema de Auto Vistoria Digital - Acompanhe suas vistorias e processos',
      '/vistorias': 'Vistorias do Sistema de Auto Vistoria Digital - Visualize e gerencie todas as vistorias',
      '/responsaveis': 'Responsáveis Técnicos - Gerencie responsáveis técnicos do sistema',
      '/relatorios': 'Relatórios do Sistema - Visualize relatórios e análises das vistorias',
    };
    
    return descriptions[path] || 'Sistema de Auto Vistoria Digital para Bombeiros';
  }
  
  // Gerar palavras-chave para rota
  private generateKeywordsForRoute(path: string): string {
    const keywords: Record<string, string> = {
      '/': 'auto vistoria digital, bombeiros, pscip, vistorias, sistema',
      '/dashboard': 'dashboard, vistorias, processos, bombeiros',
      '/vistorias': 'vistorias, processos, pscip, bombeiros',
      '/responsaveis': 'responsáveis técnicos, bombeiros, sistema',
      '/relatorios': 'relatórios, análises, vistorias, bombeiros',
    };
    
    return keywords[path] || 'auto vistoria digital, bombeiros, sistema';
  }
  
  // Atualizar Open Graph para rota
  private updateOpenGraphForRoute(path: string, title: string, description: string) {
    this.setOpenGraphTag('og:title', title);
    this.setOpenGraphTag('og:description', description);
    this.setOpenGraphTag('og:url', window.location.href);
    this.setOpenGraphTag('og:type', 'website');
    this.setOpenGraphTag('og:site_name', 'Sistema de Auto Vistoria Digital');
    this.setOpenGraphTag('og:locale', 'pt_BR');
  }
  
  // Atualizar Twitter Cards para rota
  private updateTwitterCardsForRoute(path: string, title: string, description: string) {
    this.setTwitterCardTag('twitter:card', 'summary');
    this.setTwitterCardTag('twitter:title', title);
    this.setTwitterCardTag('twitter:description', description);
    this.setTwitterCardTag('twitter:url', window.location.href);
  }
  
  // Atualizar URL canônica
  private updateCanonicalUrl(path: string) {
    let element = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    
    if (!element) {
      element = document.createElement('link');
      element.setAttribute('rel', 'canonical');
      document.head.appendChild(element);
    }
    
    element.setAttribute('href', window.location.href);
  }
  
  // Obter meta tags
  getMetaTags(): MetaTag[] {
    return Array.from(this.metaTags.values());
  }
  
  // Obter tags Open Graph
  getOpenGraphTags(): OpenGraphTag[] {
    return Array.from(this.openGraphTags.values());
  }
  
  // Obter tags Twitter Card
  getTwitterCardTags(): TwitterCardTag[] {
    return Array.from(this.twitterCardTags.values());
  }
  
  // Obter configuração
  getConfig(): MetaTagConfig {
    return { ...this.config };
  }
}
```

### 2. Sistema de Schema Markup

**Responsabilidade:** Sistema de schema markup para SEO.

**Implementação:**
```typescript
// src/seo/schemaMarkup.ts
export interface SchemaMarkupConfig {
  enableOrganizationSchema: boolean;
  enableWebSiteSchema: boolean;
  enableWebPageSchema: boolean;
  enableBreadcrumbSchema: boolean;
  enableArticleSchema: boolean;
  enablePersonSchema: boolean;
  enableEventSchema: boolean;
  enableProductSchema: boolean;
}

export interface SchemaMarkup {
  '@context': string;
  '@type': string;
  [key: string]: any;
}

export class SchemaMarkupManager {
  private static instance: SchemaMarkupManager;
  private config: SchemaMarkupConfig;
  private schemaMarkups: Map<string, SchemaMarkup>;
  
  static getInstance(): SchemaMarkupManager {
    if (!SchemaMarkupManager.instance) {
      SchemaMarkupManager.instance = new SchemaMarkupManager();
    }
    return SchemaMarkupManager.instance;
  }
  
  constructor() {
    this.config = {
      enableOrganizationSchema: true,
      enableWebSiteSchema: true,
      enableWebPageSchema: true,
      enableBreadcrumbSchema: true,
      enableArticleSchema: false,
      enablePersonSchema: false,
      enableEventSchema: false,
      enableProductSchema: false,
    };
    
    this.schemaMarkups = new Map();
  }
  
  // Configurar schema markup
  setConfig(config: Partial<SchemaMarkupConfig>) {
    this.config = { ...this.config, ...config };
  }
  
  // Inicializar schema markup
  init() {
    this.setupDefaultSchemaMarkups();
    this.setupDynamicSchemaMarkups();
  }
  
  // Configurar schema markups padrão
  private setupDefaultSchemaMarkups() {
    // Schema da organização
    if (this.config.enableOrganizationSchema) {
      this.setOrganizationSchema();
    }
    
    // Schema do site
    if (this.config.enableWebSiteSchema) {
      this.setWebSiteSchema();
    }
  }
  
  // Configurar schema markups dinâmicos
  private setupDynamicSchemaMarkups() {
    // Observer para mudanças de rota
    window.addEventListener('popstate', () => {
      this.updateSchemaMarkupsForCurrentRoute();
    });
  }
  
  // Definir schema da organização
  private setOrganizationSchema() {
    const organizationSchema: SchemaMarkup = {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Sistema de Auto Vistoria Digital',
      description: 'Sistema de Auto Vistoria Digital para Bombeiros',
      url: window.location.origin,
      logo: `${window.location.origin}/logo.png`,
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: '+55-11-99999-9999',
        contactType: 'customer service',
      },
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Rua dos Bombeiros, 123',
        addressLocality: 'São Paulo',
        addressRegion: 'SP',
        postalCode: '01234-567',
        addressCountry: 'BR',
      },
    };
    
    this.schemaMarkups.set('organization', organizationSchema);
    this.updateSchemaMarkupInDOM('organization', organizationSchema);
  }
  
  // Definir schema do site
  private setWebSiteSchema() {
    const webSiteSchema: SchemaMarkup = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Sistema de Auto Vistoria Digital',
      description: 'Sistema de Auto Vistoria Digital para Bombeiros',
      url: window.location.origin,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${window.location.origin}/search?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    };
    
    this.schemaMarkups.set('website', webSiteSchema);
    this.updateSchemaMarkupInDOM('website', webSiteSchema);
  }
  
  // Atualizar schema markups para rota atual
  private updateSchemaMarkupsForCurrentRoute() {
    const currentPath = window.location.pathname;
    
    // Schema da página
    if (this.config.enableWebPageSchema) {
      this.setWebPageSchema(currentPath);
    }
    
    // Schema de breadcrumb
    if (this.config.enableBreadcrumbSchema) {
      this.setBreadcrumbSchema(currentPath);
    }
  }
  
  // Definir schema da página
  private setWebPageSchema(path: string) {
    const webPageSchema: SchemaMarkup = {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: document.title,
      description: this.generateDescriptionForRoute(path),
      url: window.location.href,
      isPartOf: {
        '@type': 'WebSite',
        name: 'Sistema de Auto Vistoria Digital',
        url: window.location.origin,
      },
      datePublished: new Date().toISOString(),
      dateModified: new Date().toISOString(),
    };
    
    this.schemaMarkups.set('webpage', webPageSchema);
    this.updateSchemaMarkupInDOM('webpage', webPageSchema);
  }
  
  // Definir schema de breadcrumb
  private setBreadcrumbSchema(path: string) {
    const breadcrumbs = this.generateBreadcrumbs(path);
    
    const breadcrumbSchema: SchemaMarkup = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((breadcrumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: breadcrumb.name,
        item: breadcrumb.url,
      })),
    };
    
    this.schemaMarkups.set('breadcrumb', breadcrumbSchema);
    this.updateSchemaMarkupInDOM('breadcrumb', breadcrumbSchema);
  }
  
  // Gerar breadcrumbs para rota
  private generateBreadcrumbs(path: string): Array<{ name: string; url: string }> {
    const breadcrumbs = [
      { name: 'Home', url: window.location.origin },
    ];
    
    const pathSegments = path.split('/').filter(segment => segment);
    
    pathSegments.forEach((segment, index) => {
      const url = window.location.origin + '/' + pathSegments.slice(0, index + 1).join('/');
      const name = this.getBreadcrumbName(segment);
      breadcrumbs.push({ name, url });
    });
    
    return breadcrumbs;
  }
  
  // Obter nome do breadcrumb
  private getBreadcrumbName(segment: string): string {
    const names: Record<string, string> = {
      'dashboard': 'Dashboard',
      'vistorias': 'Vistorias',
      'responsaveis': 'Responsáveis',
      'relatorios': 'Relatórios',
    };
    
    return names[segment] || segment.charAt(0).toUpperCase() + segment.slice(1);
  }
  
  // Gerar descrição para rota
  private generateDescriptionForRoute(path: string): string {
    const descriptions: Record<string, string> = {
      '/': 'Sistema de Auto Vistoria Digital para Bombeiros - Gerencie vistorias e processos PSCIP de forma eficiente',
      '/dashboard': 'Dashboard do Sistema de Auto Vistoria Digital - Acompanhe suas vistorias e processos',
      '/vistorias': 'Vistorias do Sistema de Auto Vistoria Digital - Visualize e gerencie todas as vistorias',
      '/responsaveis': 'Responsáveis Técnicos - Gerencie responsáveis técnicos do sistema',
      '/relatorios': 'Relatórios do Sistema - Visualize relatórios e análises das vistorias',
    };
    
    return descriptions[path] || 'Sistema de Auto Vistoria Digital para Bombeiros';
  }
  
  // Atualizar schema markup no DOM
  private updateSchemaMarkupInDOM(id: string, schemaMarkup: SchemaMarkup) {
    let element = document.querySelector(`script[type="application/ld+json"][data-schema-id="${id}"]`) as HTMLScriptElement;
    
    if (!element) {
      element = document.createElement('script');
      element.setAttribute('type', 'application/ld+json');
      element.setAttribute('data-schema-id', id);
      document.head.appendChild(element);
    }
    
    element.textContent = JSON.stringify(schemaMarkup, null, 2);
  }
  
  // Obter schema markups
  getSchemaMarkups(): SchemaMarkup[] {
    return Array.from(this.schemaMarkups.values());
  }
  
  // Obter configuração
  getConfig(): SchemaMarkupConfig {
    return { ...this.config };
  }
}
```

## Componentes de SEO

### 1. Componente de SEO

**Responsabilidade:** Componente principal de SEO.

**Implementação:**
```typescript
// src/components/seo/SEOProvider.tsx
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { MetaTagsManager } from '../../seo/metaTags';
import { SchemaMarkupManager } from '../../seo/schemaMarkup';

interface SEOContextType {
  metaTags: MetaTagsManager;
  schemaMarkup: SchemaMarkupManager;
  isSEOEnabled: boolean;
  enableSEO: () => void;
  disableSEO: () => void;
}

const SEOContext = createContext<SEOContextType | null>(null);

interface SEOProviderProps {
  children: ReactNode;
}

export const SEOProvider: React.FC<SEOProviderProps> = ({ children }) => {
  const [isSEOEnabled, setIsSEOEnabled] = useState(false);
  
  const metaTags = MetaTagsManager.getInstance();
  const schemaMarkup = SchemaMarkupManager.getInstance();
  
  useEffect(() => {
    enableSEO();
    
    return () => {
      disableSEO();
    };
  }, []);
  
  const enableSEO = () => {
    setIsSEOEnabled(true);
    metaTags.init();
    schemaMarkup.init();
  };
  
  const disableSEO = () => {
    setIsSEOEnabled(false);
  };
  
  return (
    <SEOContext.Provider value={{
      metaTags,
      schemaMarkup,
      isSEOEnabled,
      enableSEO,
      disableSEO,
    }}>
      {children}
    </SEOContext.Provider>
  );
};

export const useSEO = () => {
  const context = useContext(SEOContext);
  if (!context) {
    throw new Error('useSEO must be used within SEOProvider');
  }
  return context;
};
```

### 2. Hook de SEO

**Responsabilidade:** Hook para gerenciar SEO.

**Implementação:**
```typescript
// src/hooks/useSEO.ts
import { useCallback } from 'react';
import { useSEO } from '../components/seo/SEOProvider';

export const useSEO = () => {
  const { metaTags, schemaMarkup, isSEOEnabled } = useSEO();
  
  // Definir meta tag
  const setMetaTag = useCallback((name: string, content: string, httpEquiv?: string) => {
    metaTags.setMetaTag(name, content, httpEquiv);
  }, [metaTags]);
  
  // Definir tag Open Graph
  const setOpenGraphTag = useCallback((property: string, content: string) => {
    metaTags.setOpenGraphTag(property, content);
  }, [metaTags]);
  
  // Definir tag Twitter Card
  const setTwitterCardTag = useCallback((name: string, content: string) => {
    metaTags.setTwitterCardTag(name, content);
  }, [metaTags]);
  
  // Obter meta tags
  const getMetaTags = useCallback(() => {
    return metaTags.getMetaTags();
  }, [metaTags]);
  
  // Obter tags Open Graph
  const getOpenGraphTags = useCallback(() => {
    return metaTags.getOpenGraphTags();
  }, [metaTags]);
  
  // Obter tags Twitter Card
  const getTwitterCardTags = useCallback(() => {
    return metaTags.getTwitterCardTags();
  }, [metaTags]);
  
  // Obter schema markups
  const getSchemaMarkups = useCallback(() => {
    return schemaMarkup.getSchemaMarkups();
  }, [schemaMarkup]);
  
  return {
    isSEOEnabled,
    setMetaTag,
    setOpenGraphTag,
    setTwitterCardTag,
    getMetaTags,
    getOpenGraphTags,
    getTwitterCardTags,
    getSchemaMarkups,
  };
};
```

## Configuração de SEO

### 1. Configuração Inicial

**Responsabilidade:** Configuração inicial do sistema de SEO.

**Implementação:**
```typescript
// src/seo/index.ts
import { MetaTagsManager } from './metaTags';
import { SchemaMarkupManager } from './schemaMarkup';

export const initSEO = () => {
  const metaTags = MetaTagsManager.getInstance();
  const schemaMarkup = SchemaMarkupManager.getInstance();
  
  // Inicializar meta tags
  metaTags.init();
  
  // Inicializar schema markup
  schemaMarkup.init();
  
  return {
    metaTags,
    schemaMarkup,
  };
};

export { MetaTagsManager, SchemaMarkupManager };
```

## Troubleshooting

### 1. Problemas Comuns

**Meta tags não aparecem:**
- Verificar configuração
- Verificar DOM
- Verificar roteamento

**Schema markup não funciona:**
- Verificar configuração
- Verificar JSON-LD
- Verificar validação

**SEO não melhora:**
- Verificar conteúdo
- Verificar estrutura
- Verificar performance

### 2. Soluções

**Debug de SEO:**
```typescript
// Debug de SEO
const debugSEO = () => {
  const metaTags = MetaTagsManager.getInstance();
  const schemaMarkup = SchemaMarkupManager.getInstance();
  
  console.log('Meta Tags Config:', metaTags.getConfig());
  console.log('Meta Tags:', metaTags.getMetaTags());
  console.log('Open Graph Tags:', metaTags.getOpenGraphTags());
  console.log('Twitter Card Tags:', metaTags.getTwitterCardTags());
  console.log('Schema Markup Config:', schemaMarkup.getConfig());
  console.log('Schema Markups:', schemaMarkup.getSchemaMarkups());
};
```

## Próximos Passos

### 1. Melhorias Planejadas
- Implementação de SEO técnico avançado
- Adição de mais schema markups
- Implementação de sitemap
- Otimização de performance

### 2. Novas Funcionalidades
- SEO para PWA
- SEO para mobile
- SEO para desktop
- Análise de SEO

### 3. Integração
- Integração com ferramentas de SEO
- Integração com sistemas de análise
- Integração com sistemas de relatórios
- Integração com sistemas de monitoramento