# Frontend - Performance

## Visão Geral

O sistema de performance do frontend é responsável por otimizar a aplicação React para máxima velocidade e eficiência. Ele implementa estratégias de otimização, monitoramento de performance e técnicas avançadas para garantir uma experiência de usuário rápida e responsiva.

## Estratégias de Performance

### 1. Otimização de Renderização

**Responsabilidade:** Otimização do processo de renderização do React.

**Implementação:**
```typescript
// src/performance/renderOptimization.ts
export interface RenderOptimizationConfig {
  enableMemoization: boolean;
  enableVirtualization: boolean;
  enableLazyLoading: boolean;
  enableCodeSplitting: boolean;
  enableBundleOptimization: boolean;
  enableImageOptimization: boolean;
  enableFontOptimization: boolean;
  enableCSSOptimization: boolean;
}

export interface PerformanceMetrics {
  renderTime: number;
  componentCount: number;
  reRenderCount: number;
  memoryUsage: number;
  bundleSize: number;
  imageSize: number;
  fontSize: number;
  cssSize: number;
}

export class RenderOptimizationManager {
  private static instance: RenderOptimizationManager;
  private config: RenderOptimizationConfig;
  private metrics: PerformanceMetrics;
  private renderTimes: Map<string, number>;
  private reRenderCounts: Map<string, number>;
  
  static getInstance(): RenderOptimizationManager {
    if (!RenderOptimizationManager.instance) {
      RenderOptimizationManager.instance = new RenderOptimizationManager();
    }
    return RenderOptimizationManager.instance;
  }
  
  constructor() {
    this.config = {
      enableMemoization: true,
      enableVirtualization: true,
      enableLazyLoading: true,
      enableCodeSplitting: true,
      enableBundleOptimization: true,
      enableImageOptimization: true,
      enableFontOptimization: true,
      enableCSSOptimization: true,
    };
    
    this.metrics = {
      renderTime: 0,
      componentCount: 0,
      reRenderCount: 0,
      memoryUsage: 0,
      bundleSize: 0,
      imageSize: 0,
      fontSize: 0,
      cssSize: 0,
    };
    
    this.renderTimes = new Map();
    this.reRenderCounts = new Map();
  }
  
  // Configurar otimização de renderização
  setConfig(config: Partial<RenderOptimizationConfig>) {
    this.config = { ...this.config, ...config };
  }
  
  // Inicializar otimização de renderização
  init() {
    this.setupPerformanceMonitoring();
    this.setupBundleOptimization();
    this.setupImageOptimization();
    this.setupFontOptimization();
    this.setupCSSOptimization();
  }
  
  // Configurar monitoramento de performance
  private setupPerformanceMonitoring() {
    if (!('PerformanceObserver' in window)) return;
    
    // Monitorar renderização
    const renderObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach(entry => {
        if (entry.entryType === 'measure') {
          this.updateRenderTime(entry.name, entry.duration);
        }
      });
    });
    
    try {
      renderObserver.observe({ entryTypes: ['measure'] });
    } catch (e) {
      console.warn('Render monitoring not supported');
    }
    
    // Monitorar memória
    if ('memory' in performance) {
      setInterval(() => {
        this.updateMemoryUsage();
      }, 5000);
    }
  }
  
  // Configurar otimização de bundle
  private setupBundleOptimization() {
    if (!this.config.enableBundleOptimization) return;
    
    // Implementar otimizações de bundle
    this.optimizeBundleSize();
  }
  
  // Configurar otimização de imagens
  private setupImageOptimization() {
    if (!this.config.enableImageOptimization) return;
    
    // Implementar otimizações de imagem
    this.optimizeImages();
  }
  
  // Configurar otimização de fontes
  private setupFontOptimization() {
    if (!this.config.enableFontOptimization) return;
    
    // Implementar otimizações de fonte
    this.optimizeFonts();
  }
  
  // Configurar otimização de CSS
  private setupCSSOptimization() {
    if (!this.config.enableCSSOptimization) return;
    
    // Implementar otimizações de CSS
    this.optimizeCSS();
  }
  
  // Atualizar tempo de renderização
  private updateRenderTime(componentName: string, duration: number) {
    this.renderTimes.set(componentName, duration);
    this.metrics.renderTime = Array.from(this.renderTimes.values()).reduce((a, b) => a + b, 0);
  }
  
  // Atualizar uso de memória
  private updateMemoryUsage() {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      this.metrics.memoryUsage = memory.usedJSHeapSize;
    }
  }
  
  // Otimizar tamanho do bundle
  private optimizeBundleSize() {
    // Implementar otimizações de bundle
    // Por enquanto, apenas log
    console.log('Bundle optimization enabled');
  }
  
  // Otimizar imagens
  private optimizeImages() {
    const images = document.querySelectorAll('img');
    images.forEach(img => {
      // Adicionar lazy loading
      if (this.config.enableLazyLoading) {
        img.setAttribute('loading', 'lazy');
      }
      
      // Adicionar atributos de otimização
      img.setAttribute('decoding', 'async');
      img.setAttribute('fetchpriority', 'low');
    });
  }
  
  // Otimizar fontes
  private optimizeFonts() {
    // Implementar otimizações de fonte
    // Por enquanto, apenas log
    console.log('Font optimization enabled');
  }
  
  // Otimizar CSS
  private optimizeCSS() {
    // Implementar otimizações de CSS
    // Por enquanto, apenas log
    console.log('CSS optimization enabled');
  }
  
  // Obter métricas
  getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }
  
  // Obter estatísticas de renderização
  getRenderStats(): {
    totalRenderTime: number;
    averageRenderTime: number;
    slowestComponent: string;
    fastestComponent: string;
    reRenderCount: number;
  } {
    const renderTimes = Array.from(this.renderTimes.entries());
    const totalRenderTime = renderTimes.reduce((sum, [, time]) => sum + time, 0);
    const averageRenderTime = renderTimes.length > 0 ? totalRenderTime / renderTimes.length : 0;
    
    const slowestComponent = renderTimes.reduce((slowest, [name, time]) => 
      time > (renderTimes.find(([, t]) => t === slowest[1])?.[1] || 0) ? [name, time] : slowest, 
      ['', 0]
    )[0];
    
    const fastestComponent = renderTimes.reduce((fastest, [name, time]) => 
      time < (renderTimes.find(([, t]) => t === fastest[1])?.[1] || Infinity) ? [name, time] : fastest, 
      ['', Infinity]
    )[0];
    
    const reRenderCount = Array.from(this.reRenderCounts.values()).reduce((sum, count) => sum + count, 0);
    
    return {
      totalRenderTime,
      averageRenderTime,
      slowestComponent,
      fastestComponent,
      reRenderCount,
    };
  }
  
  // Obter estatísticas de memória
  getMemoryStats(): {
    usedJSHeapSize: number;
    totalJSHeapSize: number;
    jsHeapSizeLimit: number;
    memoryPressure: 'low' | 'medium' | 'high';
  } {
    if (!('memory' in performance)) {
      return {
        usedJSHeapSize: 0,
        totalJSHeapSize: 0,
        jsHeapSizeLimit: 0,
        memoryPressure: 'low',
      };
    }
    
    const memory = (performance as any).memory;
    const usedPercentage = (memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100;
    
    let memoryPressure: 'low' | 'medium' | 'high' = 'low';
    if (usedPercentage > 80) {
      memoryPressure = 'high';
    } else if (usedPercentage > 60) {
      memoryPressure = 'medium';
    }
    
    return {
      usedJSHeapSize: memory.usedJSHeapSize,
      totalJSHeapSize: memory.totalJSHeapSize,
      jsHeapSizeLimit: memory.jsHeapSizeLimit,
      memoryPressure,
    };
  }
  
  // Obter estatísticas de bundle
  getBundleStats(): {
    totalSize: number;
    gzippedSize: number;
    chunkCount: number;
    duplicateModules: number;
  } {
    // Implementar estatísticas de bundle
    // Por enquanto, retornar valores padrão
    return {
      totalSize: 0,
      gzippedSize: 0,
      chunkCount: 0,
      duplicateModules: 0,
    };
  }
  
  // Obter estatísticas de recursos
  getResourceStats(): {
    imageSize: number;
    fontSize: number;
    cssSize: number;
    jsSize: number;
    totalSize: number;
  } {
    // Implementar estatísticas de recursos
    // Por enquanto, retornar valores padrão
    return {
      imageSize: 0,
      fontSize: 0,
      cssSize: 0,
      jsSize: 0,
      totalSize: 0,
    };
  }
  
  // Obter estatísticas gerais
  getOverallStats(): {
    performanceScore: number;
    recommendations: string[];
  } {
    const renderStats = this.getRenderStats();
    const memoryStats = this.getMemoryStats();
    const bundleStats = this.getBundleStats();
    const resourceStats = this.getResourceStats();
    
    let performanceScore = 100;
    const recommendations: string[] = [];
    
    // Penalizar por tempo de renderização alto
    if (renderStats.averageRenderTime > 16) {
      performanceScore -= 20;
      recommendations.push('Otimizar tempo de renderização dos componentes');
    }
    
    // Penalizar por uso de memória alto
    if (memoryStats.memoryPressure === 'high') {
      performanceScore -= 30;
      recommendations.push('Reduzir uso de memória');
    }
    
    // Penalizar por tamanho de bundle alto
    if (bundleStats.totalSize > 1024 * 1024) { // 1MB
      performanceScore -= 15;
      recommendations.push('Otimizar tamanho do bundle');
    }
    
    // Penalizar por tamanho de recursos alto
    if (resourceStats.totalSize > 5 * 1024 * 1024) { // 5MB
      performanceScore -= 10;
      recommendations.push('Otimizar tamanho dos recursos');
    }
    
    return {
      performanceScore: Math.max(0, performanceScore),
      recommendations,
    };
  }
}
```

### 2. Otimização de Recursos

**Responsabilidade:** Otimização de recursos estáticos.

**Implementação:**
```typescript
// src/performance/resourceOptimization.ts
export interface ResourceOptimizationConfig {
  enableImageOptimization: boolean;
  enableFontOptimization: boolean;
  enableCSSOptimization: boolean;
  enableJSOptimization: boolean;
  enablePreloading: boolean;
  enablePrefetching: boolean;
  enableCompression: boolean;
  enableCaching: boolean;
}

export interface ResourceInfo {
  url: string;
  type: 'image' | 'font' | 'css' | 'js' | 'html' | 'other';
  size: number;
  compressedSize: number;
  loadTime: number;
  cached: boolean;
  preloaded: boolean;
  prefetched: boolean;
}

export class ResourceOptimizationManager {
  private static instance: ResourceOptimizationManager;
  private config: ResourceOptimizationConfig;
  private resources: Map<string, ResourceInfo>;
  private preloadQueue: string[];
  private prefetchQueue: string[];
  
  static getInstance(): ResourceOptimizationManager {
    if (!ResourceOptimizationManager.instance) {
      ResourceOptimizationManager.instance = new ResourceOptimizationManager();
    }
    return ResourceOptimizationManager.instance;
  }
  
  constructor() {
    this.config = {
      enableImageOptimization: true,
      enableFontOptimization: true,
      enableCSSOptimization: true,
      enableJSOptimization: true,
      enablePreloading: true,
      enablePrefetching: true,
      enableCompression: true,
      enableCaching: true,
    };
    
    this.resources = new Map();
    this.preloadQueue = [];
    this.prefetchQueue = [];
  }
  
  // Configurar otimização de recursos
  setConfig(config: Partial<ResourceOptimizationConfig>) {
    this.config = { ...this.config, ...config };
  }
  
  // Inicializar otimização de recursos
  init() {
    this.setupResourceMonitoring();
    this.setupPreloading();
    this.setupPrefetching();
    this.setupCompression();
    this.setupCaching();
  }
  
  // Configurar monitoramento de recursos
  private setupResourceMonitoring() {
    if (!('PerformanceObserver' in window)) return;
    
    const resourceObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach(entry => {
        if (entry.entryType === 'resource') {
          this.trackResource(entry as PerformanceResourceTiming);
        }
      });
    });
    
    try {
      resourceObserver.observe({ entryTypes: ['resource'] });
    } catch (e) {
      console.warn('Resource monitoring not supported');
    }
  }
  
  // Configurar pré-carregamento
  private setupPreloading() {
    if (!this.config.enablePreloading) return;
    
    // Implementar pré-carregamento
    this.preloadCriticalResources();
  }
  
  // Configurar pré-busca
  private setupPrefetching() {
    if (!this.config.enablePrefetching) return;
    
    // Implementar pré-busca
    this.prefetchResources();
  }
  
  // Configurar compressão
  private setupCompression() {
    if (!this.config.enableCompression) return;
    
    // Implementar compressão
    this.enableCompression();
  }
  
  // Configurar cache
  private setupCaching() {
    if (!this.config.enableCaching) return;
    
    // Implementar cache
    this.enableCaching();
  }
  
  // Rastrear recurso
  private trackResource(entry: PerformanceResourceTiming) {
    const resourceInfo: ResourceInfo = {
      url: entry.name,
      type: this.getResourceType(entry.name),
      size: entry.transferSize || 0,
      compressedSize: entry.decodedBodySize || 0,
      loadTime: entry.responseEnd - entry.requestStart,
      cached: entry.transferSize === 0,
      preloaded: false,
      prefetched: false,
    };
    
    this.resources.set(entry.name, resourceInfo);
  }
  
  // Obter tipo de recurso
  private getResourceType(url: string): ResourceInfo['type'] {
    const extension = url.split('.').pop()?.toLowerCase();
    
    switch (extension) {
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
      case 'webp':
      case 'svg':
        return 'image';
      case 'woff':
      case 'woff2':
      case 'ttf':
      case 'otf':
        return 'font';
      case 'css':
        return 'css';
      case 'js':
        return 'js';
      case 'html':
        return 'html';
      default:
        return 'other';
    }
  }
  
  // Pré-carregar recursos críticos
  private preloadCriticalResources() {
    const criticalResources = [
      '/static/css/main.css',
      '/static/js/main.js',
      '/static/fonts/main.woff2',
    ];
    
    criticalResources.forEach(url => {
      this.preloadResource(url);
    });
  }
  
  // Pré-carregar recurso
  preloadResource(url: string) {
    if (this.preloadQueue.includes(url)) return;
    
    this.preloadQueue.push(url);
    
    const link = document.createElement('link');
    link.rel = 'preload';
    link.href = url;
    link.as = this.getResourceType(url);
    
    if (link.as === 'font') {
      link.crossOrigin = 'anonymous';
    }
    
    document.head.appendChild(link);
    
    // Marcar como pré-carregado
    const resource = this.resources.get(url);
    if (resource) {
      resource.preloaded = true;
    }
  }
  
  // Pré-buscar recursos
  private prefetchResources() {
    const prefetchResources = [
      '/static/js/chunk.js',
      '/static/css/chunk.css',
    ];
    
    prefetchResources.forEach(url => {
      this.prefetchResource(url);
    });
  }
  
  // Pré-buscar recurso
  prefetchResource(url: string) {
    if (this.prefetchQueue.includes(url)) return;
    
    this.prefetchQueue.push(url);
    
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = url;
    
    document.head.appendChild(link);
    
    // Marcar como pré-buscado
    const resource = this.resources.get(url);
    if (resource) {
      resource.prefetched = true;
    }
  }
  
  // Habilitar compressão
  private enableCompression() {
    // Implementar compressão
    // Por enquanto, apenas log
    console.log('Compression enabled');
  }
  
  // Habilitar cache
  private enableCaching() {
    // Implementar cache
    // Por enquanto, apenas log
    console.log('Caching enabled');
  }
  
  // Obter estatísticas de recursos
  getResourceStats(): {
    totalResources: number;
    totalSize: number;
    totalLoadTime: number;
    averageLoadTime: number;
    cachedResources: number;
    preloadedResources: number;
    prefetchedResources: number;
    resourcesByType: Record<string, number>;
  } {
    const resources = Array.from(this.resources.values());
    const totalResources = resources.length;
    const totalSize = resources.reduce((sum, resource) => sum + resource.size, 0);
    const totalLoadTime = resources.reduce((sum, resource) => sum + resource.loadTime, 0);
    const averageLoadTime = totalResources > 0 ? totalLoadTime / totalResources : 0;
    const cachedResources = resources.filter(resource => resource.cached).length;
    const preloadedResources = resources.filter(resource => resource.preloaded).length;
    const prefetchedResources = resources.filter(resource => resource.prefetched).length;
    
    const resourcesByType = resources.reduce((acc, resource) => {
      acc[resource.type] = (acc[resource.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return {
      totalResources,
      totalSize,
      totalLoadTime,
      averageLoadTime,
      cachedResources,
      preloadedResources,
      prefetchedResources,
      resourcesByType,
    };
  }
  
  // Obter estatísticas por tipo
  getStatsByType(type: ResourceInfo['type']): {
    count: number;
    totalSize: number;
    averageSize: number;
    totalLoadTime: number;
    averageLoadTime: number;
  } {
    const resources = Array.from(this.resources.values()).filter(resource => resource.type === type);
    const count = resources.length;
    const totalSize = resources.reduce((sum, resource) => sum + resource.size, 0);
    const averageSize = count > 0 ? totalSize / count : 0;
    const totalLoadTime = resources.reduce((sum, resource) => sum + resource.loadTime, 0);
    const averageLoadTime = count > 0 ? totalLoadTime / count : 0;
    
    return {
      count,
      totalSize,
      averageSize,
      totalLoadTime,
      averageLoadTime,
    };
  }
  
  // Obter recomendações
  getRecommendations(): string[] {
    const recommendations: string[] = [];
    const stats = this.getResourceStats();
    
    // Recomendar otimização de imagens
    const imageStats = this.getStatsByType('image');
    if (imageStats.averageSize > 100 * 1024) { // 100KB
      recommendations.push('Otimizar tamanho das imagens');
    }
    
    // Recomendar pré-carregamento
    if (stats.preloadedResources < stats.totalResources * 0.1) {
      recommendations.push('Aumentar pré-carregamento de recursos críticos');
    }
    
    // Recomendar cache
    if (stats.cachedResources < stats.totalResources * 0.5) {
      recommendations.push('Melhorar estratégia de cache');
    }
    
    return recommendations;
  }
}
```

### 3. Monitoramento de Performance

**Responsabilidade:** Monitoramento contínuo de performance.

**Implementação:**
```typescript
// src/performance/performanceMonitoring.ts
export interface PerformanceMonitoringConfig {
  enableRealTimeMonitoring: boolean;
  enableCoreWebVitals: boolean;
  enableResourceMonitoring: boolean;
  enableUserTiming: boolean;
  enableLongTaskMonitoring: boolean;
  enableMemoryMonitoring: boolean;
  enableNetworkMonitoring: boolean;
  enableErrorMonitoring: boolean;
  samplingRate: number;
  reportInterval: number;
}

export interface PerformanceReport {
  timestamp: number;
  coreWebVitals: {
    lcp: number;
    fid: number;
    cls: number;
    fcp: number;
    ttfb: number;
  };
  resources: {
    totalSize: number;
    totalRequests: number;
    averageLoadTime: number;
  };
  memory: {
    usedJSHeapSize: number;
    totalJSHeapSize: number;
    jsHeapSizeLimit: number;
  };
  errors: {
    count: number;
    types: Record<string, number>;
  };
  recommendations: string[];
}

export class PerformanceMonitoringManager {
  private static instance: PerformanceMonitoringManager;
  private config: PerformanceMonitoringConfig;
  private reports: PerformanceReport[];
  private observers: PerformanceObserver[];
  private errorCounts: Map<string, number>;
  private longTaskCount: number;
  
  static getInstance(): PerformanceMonitoringManager {
    if (!PerformanceMonitoringManager.instance) {
      PerformanceMonitoringManager.instance = new PerformanceMonitoringManager();
    }
    return PerformanceMonitoringManager.instance;
  }
  
  constructor() {
    this.config = {
      enableRealTimeMonitoring: true,
      enableCoreWebVitals: true,
      enableResourceMonitoring: true,
      enableUserTiming: true,
      enableLongTaskMonitoring: true,
      enableMemoryMonitoring: true,
      enableNetworkMonitoring: true,
      enableErrorMonitoring: true,
      samplingRate: 0.1, // 10%
      reportInterval: 60000, // 1 minuto
    };
    
    this.reports = [];
    this.observers = [];
    this.errorCounts = new Map();
    this.longTaskCount = 0;
  }
  
  // Configurar monitoramento de performance
  setConfig(config: Partial<PerformanceMonitoringConfig>) {
    this.config = { ...this.config, ...config };
  }
  
  // Inicializar monitoramento de performance
  init() {
    this.setupCoreWebVitals();
    this.setupResourceMonitoring();
    this.setupUserTiming();
    this.setupLongTaskMonitoring();
    this.setupMemoryMonitoring();
    this.setupNetworkMonitoring();
    this.setupErrorMonitoring();
    this.setupReporting();
  }
  
  // Configurar Core Web Vitals
  private setupCoreWebVitals() {
    if (!this.config.enableCoreWebVitals || !('PerformanceObserver' in window)) return;
    
    // LCP
    try {
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        this.updateCoreWebVital('lcp', lastEntry.startTime);
      });
      
      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
      this.observers.push(lcpObserver);
    } catch (e) {
      console.warn('LCP monitoring not supported');
    }
    
    // FID
    try {
      const fidObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach(entry => {
          if (entry.processingStart && entry.startTime) {
            this.updateCoreWebVital('fid', entry.processingStart - entry.startTime);
          }
        });
      });
      
      fidObserver.observe({ entryTypes: ['first-input'] });
      this.observers.push(fidObserver);
    } catch (e) {
      console.warn('FID monitoring not supported');
    }
    
    // CLS
    try {
      let clsValue = 0;
      const clsObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach(entry => {
          if (!(entry as any).hadRecentInput) {
            clsValue += (entry as any).value;
          }
        });
        this.updateCoreWebVital('cls', clsValue);
      });
      
      clsObserver.observe({ entryTypes: ['layout-shift'] });
      this.observers.push(clsObserver);
    } catch (e) {
      console.warn('CLS monitoring not supported');
    }
    
    // FCP
    try {
      const fcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach(entry => {
          if (entry.name === 'first-contentful-paint') {
            this.updateCoreWebVital('fcp', entry.startTime);
          }
        });
      });
      
      fcpObserver.observe({ entryTypes: ['paint'] });
      this.observers.push(fcpObserver);
    } catch (e) {
      console.warn('FCP monitoring not supported');
    }
    
    // TTFB
    try {
      const ttfbObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach(entry => {
          if (entry.entryType === 'navigation') {
            this.updateCoreWebVital('ttfb', entry.responseStart - entry.requestStart);
          }
        });
      });
      
      ttfbObserver.observe({ entryTypes: ['navigation'] });
      this.observers.push(ttfbObserver);
    } catch (e) {
      console.warn('TTFB monitoring not supported');
    }
  }
  
  // Configurar monitoramento de recursos
  private setupResourceMonitoring() {
    if (!this.config.enableResourceMonitoring || !('PerformanceObserver' in window)) return;
    
    try {
      const resourceObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach(entry => {
          if (entry.entryType === 'resource') {
            this.trackResource(entry as PerformanceResourceTiming);
          }
        });
      });
      
      resourceObserver.observe({ entryTypes: ['resource'] });
      this.observers.push(resourceObserver);
    } catch (e) {
      console.warn('Resource monitoring not supported');
    }
  }
  
  // Configurar User Timing
  private setupUserTiming() {
    if (!this.config.enableUserTiming || !('PerformanceObserver' in window)) return;
    
    try {
      const userTimingObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach(entry => {
          if (entry.entryType === 'measure') {
            this.trackUserTiming(entry);
          }
        });
      });
      
      userTimingObserver.observe({ entryTypes: ['measure'] });
      this.observers.push(userTimingObserver);
    } catch (e) {
      console.warn('User timing monitoring not supported');
    }
  }
  
  // Configurar monitoramento de tarefas longas
  private setupLongTaskMonitoring() {
    if (!this.config.enableLongTaskMonitoring || !('PerformanceObserver' in window)) return;
    
    try {
      const longTaskObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach(entry => {
          if (entry.entryType === 'longtask') {
            this.trackLongTask(entry);
          }
        });
      });
      
      longTaskObserver.observe({ entryTypes: ['longtask'] });
      this.observers.push(longTaskObserver);
    } catch (e) {
      console.warn('Long task monitoring not supported');
    }
  }
  
  // Configurar monitoramento de memória
  private setupMemoryMonitoring() {
    if (!this.config.enableMemoryMonitoring) return;
    
    setInterval(() => {
      this.updateMemoryUsage();
    }, 5000);
  }
  
  // Configurar monitoramento de rede
  private setupNetworkMonitoring() {
    if (!this.config.enableNetworkMonitoring) return;
    
    // Implementar monitoramento de rede
    this.trackNetworkStatus();
  }
  
  // Configurar monitoramento de erros
  private setupErrorMonitoring() {
    if (!this.config.enableErrorMonitoring) return;
    
    window.addEventListener('error', this.handleError.bind(this));
    window.addEventListener('unhandledrejection', this.handleUnhandledRejection.bind(this));
  }
  
  // Configurar relatórios
  private setupReporting() {
    setInterval(() => {
      this.generateReport();
    }, this.config.reportInterval);
  }
  
  // Atualizar Core Web Vital
  private updateCoreWebVital(metric: string, value: number) {
    // Implementar atualização de Core Web Vital
    console.log(`Core Web Vital ${metric}:`, value);
  }
  
  // Rastrear recurso
  private trackResource(entry: PerformanceResourceTiming) {
    // Implementar rastreamento de recurso
    console.log('Resource tracked:', entry.name);
  }
  
  // Rastrear User Timing
  private trackUserTiming(entry: PerformanceEntry) {
    // Implementar rastreamento de User Timing
    console.log('User timing tracked:', entry.name);
  }
  
  // Rastrear tarefa longa
  private trackLongTask(entry: PerformanceEntry) {
    this.longTaskCount++;
    console.log('Long task detected:', entry.duration);
  }
  
  // Atualizar uso de memória
  private updateMemoryUsage() {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      console.log('Memory usage:', memory.usedJSHeapSize);
    }
  }
  
  // Rastrear status da rede
  private trackNetworkStatus() {
    // Implementar rastreamento de status da rede
    console.log('Network status tracked');
  }
  
  // Manipular erro
  private handleError(event: ErrorEvent) {
    const errorType = event.error?.name || 'Error';
    const count = this.errorCounts.get(errorType) || 0;
    this.errorCounts.set(errorType, count + 1);
  }
  
  // Manipular rejeição não tratada
  private handleUnhandledRejection(event: PromiseRejectionEvent) {
    const errorType = 'UnhandledRejection';
    const count = this.errorCounts.get(errorType) || 0;
    this.errorCounts.set(errorType, count + 1);
  }
  
  // Gerar relatório
  private generateReport() {
    const report: PerformanceReport = {
      timestamp: Date.now(),
      coreWebVitals: {
        lcp: 0,
        fid: 0,
        cls: 0,
        fcp: 0,
        ttfb: 0,
      },
      resources: {
        totalSize: 0,
        totalRequests: 0,
        averageLoadTime: 0,
      },
      memory: {
        usedJSHeapSize: 0,
        totalJSHeapSize: 0,
        jsHeapSizeLimit: 0,
      },
      errors: {
        count: Array.from(this.errorCounts.values()).reduce((sum, count) => sum + count, 0),
        types: Object.fromEntries(this.errorCounts),
      },
      recommendations: [],
    };
    
    this.reports.push(report);
    
    // Manter apenas os relatórios mais recentes
    if (this.reports.length > 100) {
      this.reports = this.reports.slice(-100);
    }
    
    // Enviar relatório se necessário
    if (this.config.enableRealTimeMonitoring) {
      this.sendReport(report);
    }
  }
  
  // Enviar relatório
  private sendReport(report: PerformanceReport) {
    // Implementar envio de relatório
    console.log('Performance report sent:', report);
  }
  
  // Obter relatórios
  getReports(): PerformanceReport[] {
    return [...this.reports];
  }
  
  // Obter último relatório
  getLastReport(): PerformanceReport | null {
    return this.reports[this.reports.length - 1] || null;
  }
  
  // Obter estatísticas
  getStats(): {
    totalReports: number;
    longTaskCount: number;
    errorCount: number;
    averageCoreWebVitals: Record<string, number>;
  } {
    const totalReports = this.reports.length;
    const errorCount = Array.from(this.errorCounts.values()).reduce((sum, count) => sum + count, 0);
    
    const averageCoreWebVitals = this.reports.reduce((acc, report) => {
      Object.keys(report.coreWebVitals).forEach(key => {
        acc[key] = (acc[key] || 0) + (report.coreWebVitals as any)[key];
      });
      return acc;
    }, {} as Record<string, number>);
    
    Object.keys(averageCoreWebVitals).forEach(key => {
      averageCoreWebVitals[key] = averageCoreWebVitals[key] / totalReports;
    });
    
    return {
      totalReports,
      longTaskCount: this.longTaskCount,
      errorCount,
      averageCoreWebVitals,
    };
  }
  
  // Limpar observadores
  cleanup() {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
  }
}
```

## Componentes de Performance

### 1. Componente de Performance

**Responsabilidade:** Componente principal de performance.

**Implementação:**
```typescript
// src/components/performance/PerformanceProvider.tsx
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { RenderOptimizationManager } from '../../performance/renderOptimization';
import { ResourceOptimizationManager } from '../../performance/resourceOptimization';
import { PerformanceMonitoringManager } from '../../performance/performanceMonitoring';

interface PerformanceContextType {
  renderOptimization: RenderOptimizationManager;
  resourceOptimization: ResourceOptimizationManager;
  performanceMonitoring: PerformanceMonitoringManager;
  isOptimized: boolean;
  enableOptimization: () => void;
  disableOptimization: () => void;
}

const PerformanceContext = createContext<PerformanceContextType | null>(null);

interface PerformanceProviderProps {
  children: ReactNode;
  config?: {
    enableRenderOptimization?: boolean;
    enableResourceOptimization?: boolean;
    enablePerformanceMonitoring?: boolean;
    optimizationLevel?: 'low' | 'medium' | 'high';
  };
}

export const PerformanceProvider: React.FC<PerformanceProviderProps> = ({ 
  children, 
  config = {} 
}) => {
  const [isOptimized, setIsOptimized] = useState(false);
  
  const renderOptimization = RenderOptimizationManager.getInstance();
  const resourceOptimization = ResourceOptimizationManager.getInstance();
  const performanceMonitoring = PerformanceMonitoringManager.getInstance();
  
  useEffect(() => {
    if (config.enableRenderOptimization) {
      renderOptimization.init();
    }
    
    if (config.enableResourceOptimization) {
      resourceOptimization.init();
    }
    
    if (config.enablePerformanceMonitoring) {
      performanceMonitoring.init();
    }
    
    setIsOptimized(true);
  }, [config, renderOptimization, resourceOptimization, performanceMonitoring]);
  
  const enableOptimization = () => {
    setIsOptimized(true);
    renderOptimization.init();
    resourceOptimization.init();
    performanceMonitoring.init();
  };
  
  const disableOptimization = () => {
    setIsOptimized(false);
    performanceMonitoring.cleanup();
  };
  
  return (
    <PerformanceContext.Provider value={{
      renderOptimization,
      resourceOptimization,
      performanceMonitoring,
      isOptimized,
      enableOptimization,
      disableOptimization,
    }}>
      {children}
    </PerformanceContext.Provider>
  );
};

export const usePerformance = () => {
  const context = useContext(PerformanceContext);
  if (!context) {
    throw new Error('usePerformance must be used within PerformanceProvider');
  }
  return context;
};
```

### 2. Hook de Performance

**Responsabilidade:** Hook para gerenciar performance.

**Implementação:**
```typescript
// src/hooks/usePerformance.ts
import { useCallback } from 'react';
import { usePerformance } from '../components/performance/PerformanceProvider';

export const usePerformance = () => {
  const { 
    renderOptimization, 
    resourceOptimization, 
    performanceMonitoring, 
    isOptimized 
  } = usePerformance();
  
  // Obter métricas de renderização
  const getRenderMetrics = useCallback(() => {
    return renderOptimization.getMetrics();
  }, [renderOptimization]);
  
  // Obter estatísticas de renderização
  const getRenderStats = useCallback(() => {
    return renderOptimization.getRenderStats();
  }, [renderOptimization]);
  
  // Obter estatísticas de memória
  const getMemoryStats = useCallback(() => {
    return renderOptimization.getMemoryStats();
  }, [renderOptimization]);
  
  // Obter estatísticas de bundle
  const getBundleStats = useCallback(() => {
    return renderOptimization.getBundleStats();
  }, [renderOptimization]);
  
  // Obter estatísticas de recursos
  const getResourceStats = useCallback(() => {
    return resourceOptimization.getResourceStats();
  }, [resourceOptimization]);
  
  // Obter estatísticas por tipo
  const getStatsByType = useCallback((type: string) => {
    return resourceOptimization.getStatsByType(type as any);
  }, [resourceOptimization]);
  
  // Obter recomendações
  const getRecommendations = useCallback(() => {
    return resourceOptimization.getRecommendations();
  }, [resourceOptimization]);
  
  // Obter relatórios de performance
  const getPerformanceReports = useCallback(() => {
    return performanceMonitoring.getReports();
  }, [performanceMonitoring]);
  
  // Obter último relatório
  const getLastReport = useCallback(() => {
    return performanceMonitoring.getLastReport();
  }, [performanceMonitoring]);
  
  // Obter estatísticas de monitoramento
  const getMonitoringStats = useCallback(() => {
    return performanceMonitoring.getStats();
  }, [performanceMonitoring]);
  
  // Obter estatísticas gerais
  const getOverallStats = useCallback(() => {
    return renderOptimization.getOverallStats();
  }, [renderOptimization]);
  
  return {
    isOptimized,
    getRenderMetrics,
    getRenderStats,
    getMemoryStats,
    getBundleStats,
    getResourceStats,
    getStatsByType,
    getRecommendations,
    getPerformanceReports,
    getLastReport,
    getMonitoringStats,
    getOverallStats,
  };
};
```

## Configuração de Performance

### 1. Configuração Inicial

**Responsabilidade:** Configuração inicial do sistema de performance.

**Implementação:**
```typescript
// src/performance/index.ts
import { RenderOptimizationManager } from './renderOptimization';
import { ResourceOptimizationManager } from './resourceOptimization';
import { PerformanceMonitoringManager } from './performanceMonitoring';

export const initPerformance = (config: {
  enableRenderOptimization?: boolean;
  enableResourceOptimization?: boolean;
  enablePerformanceMonitoring?: boolean;
  optimizationLevel?: 'low' | 'medium' | 'high';
}) => {
  const renderOptimization = RenderOptimizationManager.getInstance();
  const resourceOptimization = ResourceOptimizationManager.getInstance();
  const performanceMonitoring = PerformanceMonitoringManager.getInstance();
  
  // Configurar otimização de renderização
  if (config.enableRenderOptimization) {
    renderOptimization.init();
  }
  
  // Configurar otimização de recursos
  if (config.enableResourceOptimization) {
    resourceOptimization.init();
  }
  
  // Configurar monitoramento de performance
  if (config.enablePerformanceMonitoring) {
    performanceMonitoring.init();
  }
  
  return {
    renderOptimization,
    resourceOptimization,
    performanceMonitoring,
  };
};

export { RenderOptimizationManager, ResourceOptimizationManager, PerformanceMonitoringManager };
```

## Troubleshooting

### 1. Problemas Comuns

**Performance baixa:**
- Verificar métricas de renderização
- Verificar uso de memória
- Verificar tamanho de recursos

**Recursos lentos:**
- Verificar estratégia de cache
- Verificar compressão
- Verificar pré-carregamento

**Monitoramento não funciona:**
- Verificar configuração
- Verificar suporte do navegador
- Verificar observadores

### 2. Soluções

**Debug de Performance:**
```typescript
// Debug de performance
const debugPerformance = () => {
  const renderOptimization = RenderOptimizationManager.getInstance();
  const resourceOptimization = ResourceOptimizationManager.getInstance();
  const performanceMonitoring = PerformanceMonitoringManager.getInstance();
  
  console.log('Render Metrics:', renderOptimization.getMetrics());
  console.log('Render Stats:', renderOptimization.getRenderStats());
  console.log('Memory Stats:', renderOptimization.getMemoryStats());
  console.log('Bundle Stats:', renderOptimization.getBundleStats());
  console.log('Resource Stats:', resourceOptimization.getResourceStats());
  console.log('Performance Reports:', performanceMonitoring.getReports());
  console.log('Monitoring Stats:', performanceMonitoring.getStats());
};
```

## Próximos Passos

### 1. Melhorias Planejadas
- Implementação de otimizações automáticas
- Adição de relatórios de performance
- Implementação de alertas de performance
- Otimização de bundle

### 2. Novas Funcionalidades
- Performance para PWA
- Performance para mobile
- Performance para desktop
- Análise de performance

### 3. Integração
- Integração com ferramentas de performance
- Integração com sistemas de monitoramento
- Integração com sistemas de alertas
- Integração com sistemas de relatórios