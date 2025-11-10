# Frontend - Monitoring

## Visão Geral

O sistema de monitoramento do frontend é responsável por coletar métricas, logs e eventos da aplicação React. Ele implementa estratégias de monitoramento em tempo real, análise de performance e alertas para garantir a qualidade e confiabilidade da aplicação.

## Estratégias de Monitoramento

### 1. Métricas de Performance

**Responsabilidade:** Coleta de métricas de performance da aplicação.

**Implementação:**
```typescript
// src/monitoring/performanceMetrics.ts
export interface PerformanceMetrics {
  coreWebVitals: {
    lcp: number; // Largest Contentful Paint
    fid: number; // First Input Delay
    cls: number; // Cumulative Layout Shift
    fcp: number; // First Contentful Paint
    ttfb: number; // Time to First Byte
  };
  loading: {
    domContentLoaded: number;
    loadComplete: number;
    firstPaint: number;
    firstContentfulPaint: number;
    firstMeaningfulPaint: number;
  };
  resources: {
    totalSize: number;
    totalRequests: number;
    imageSize: number;
    cssSize: number;
    jsSize: number;
    fontSize: number;
  };
  navigation: {
    redirectCount: number;
    navigationType: string;
    unloadEventStart: number;
    unloadEventEnd: number;
    loadEventStart: number;
    loadEventEnd: number;
  };
}

export class PerformanceMetricsCollector {
  private static instance: PerformanceMetricsCollector;
  private metrics: PerformanceMetrics;
  private observers: PerformanceObserver[];
  
  static getInstance(): PerformanceMetricsCollector {
    if (!PerformanceMetricsCollector.instance) {
      PerformanceMetricsCollector.instance = new PerformanceMetricsCollector();
    }
    return PerformanceMetricsCollector.instance;
  }
  
  constructor() {
    this.metrics = {
      coreWebVitals: {
        lcp: 0,
        fid: 0,
        cls: 0,
        fcp: 0,
        ttfb: 0,
      },
      loading: {
        domContentLoaded: 0,
        loadComplete: 0,
        firstPaint: 0,
        firstContentfulPaint: 0,
        firstMeaningfulPaint: 0,
      },
      resources: {
        totalSize: 0,
        totalRequests: 0,
        imageSize: 0,
        cssSize: 0,
        jsSize: 0,
        fontSize: 0,
      },
      navigation: {
        redirectCount: 0,
        navigationType: '',
        unloadEventStart: 0,
        unloadEventEnd: 0,
        loadEventStart: 0,
        loadEventEnd: 0,
      },
    };
    
    this.observers = [];
  }
  
  // Inicializar coleta de métricas
  init() {
    this.collectCoreWebVitals();
    this.collectLoadingMetrics();
    this.collectResourceMetrics();
    this.collectNavigationMetrics();
  }
  
  // Coletar Core Web Vitals
  private collectCoreWebVitals() {
    if (!('PerformanceObserver' in window)) return;
    
    // LCP - Largest Contentful Paint
    try {
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        this.metrics.coreWebVitals.lcp = lastEntry.startTime;
      });
      
      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
      this.observers.push(lcpObserver);
    } catch (e) {
      console.warn('LCP monitoring not supported');
    }
    
    // FID - First Input Delay
    try {
      const fidObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach(entry => {
          if (entry.processingStart && entry.startTime) {
            this.metrics.coreWebVitals.fid = entry.processingStart - entry.startTime;
          }
        });
      });
      
      fidObserver.observe({ entryTypes: ['first-input'] });
      this.observers.push(fidObserver);
    } catch (e) {
      console.warn('FID monitoring not supported');
    }
    
    // CLS - Cumulative Layout Shift
    try {
      let clsValue = 0;
      const clsObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach(entry => {
          if (!(entry as any).hadRecentInput) {
            clsValue += (entry as any).value;
          }
        });
        this.metrics.coreWebVitals.cls = clsValue;
      });
      
      clsObserver.observe({ entryTypes: ['layout-shift'] });
      this.observers.push(clsObserver);
    } catch (e) {
      console.warn('CLS monitoring not supported');
    }
    
    // FCP - First Contentful Paint
    try {
      const fcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach(entry => {
          if (entry.name === 'first-contentful-paint') {
            this.metrics.coreWebVitals.fcp = entry.startTime;
          }
        });
      });
      
      fcpObserver.observe({ entryTypes: ['paint'] });
      this.observers.push(fcpObserver);
    } catch (e) {
      console.warn('FCP monitoring not supported');
    }
    
    // TTFB - Time to First Byte
    try {
      const ttfbObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach(entry => {
          if (entry.entryType === 'navigation') {
            this.metrics.coreWebVitals.ttfb = entry.responseStart - entry.requestStart;
          }
        });
      });
      
      ttfbObserver.observe({ entryTypes: ['navigation'] });
      this.observers.push(ttfbObserver);
    } catch (e) {
      console.warn('TTFB monitoring not supported');
    }
  }
  
  // Coletar métricas de carregamento
  private collectLoadingMetrics() {
    // DOM Content Loaded
    window.addEventListener('DOMContentLoaded', () => {
      this.metrics.loading.domContentLoaded = performance.now();
    });
    
    // Load Complete
    window.addEventListener('load', () => {
      this.metrics.loading.loadComplete = performance.now();
    });
    
    // First Paint e First Contentful Paint
    if ('PerformanceObserver' in window) {
      try {
        const paintObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach(entry => {
            if (entry.name === 'first-paint') {
              this.metrics.loading.firstPaint = entry.startTime;
            } else if (entry.name === 'first-contentful-paint') {
              this.metrics.loading.firstContentfulPaint = entry.startTime;
            }
          });
        });
        
        paintObserver.observe({ entryTypes: ['paint'] });
        this.observers.push(paintObserver);
      } catch (e) {
        console.warn('Paint monitoring not supported');
      }
    }
  }
  
  // Coletar métricas de recursos
  private collectResourceMetrics() {
    if ('PerformanceObserver' in window) {
      try {
        const resourceObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          
          entries.forEach(entry => {
            const resource = entry as PerformanceResourceTiming;
            
            this.metrics.resources.totalRequests++;
            this.metrics.resources.totalSize += resource.transferSize || 0;
            
            switch (resource.initiatorType) {
              case 'img':
                this.metrics.resources.imageSize += resource.transferSize || 0;
                break;
              case 'link':
                this.metrics.resources.cssSize += resource.transferSize || 0;
                break;
              case 'script':
                this.metrics.resources.jsSize += resource.transferSize || 0;
                break;
              case 'font':
                this.metrics.resources.fontSize += resource.transferSize || 0;
                break;
            }
          });
        });
        
        resourceObserver.observe({ entryTypes: ['resource'] });
        this.observers.push(resourceObserver);
      } catch (e) {
        console.warn('Resource monitoring not supported');
      }
    }
  }
  
  // Coletar métricas de navegação
  private collectNavigationMetrics() {
    if ('PerformanceObserver' in window) {
      try {
        const navigationObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach(entry => {
            if (entry.entryType === 'navigation') {
              const nav = entry as PerformanceNavigationTiming;
              this.metrics.navigation.redirectCount = nav.redirectCount;
              this.metrics.navigation.navigationType = nav.type;
              this.metrics.navigation.unloadEventStart = nav.unloadEventStart;
              this.metrics.navigation.unloadEventEnd = nav.unloadEventEnd;
              this.metrics.navigation.loadEventStart = nav.loadEventStart;
              this.metrics.navigation.loadEventEnd = nav.loadEventEnd;
            }
          });
        });
        
        navigationObserver.observe({ entryTypes: ['navigation'] });
        this.observers.push(navigationObserver);
      } catch (e) {
        console.warn('Navigation monitoring not supported');
      }
    }
  }
  
  // Obter métricas
  getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }
  
  // Obter pontuação de performance
  getPerformanceScore(): number {
    const { coreWebVitals } = this.metrics;
    let score = 100;
    
    // LCP (deve ser < 2.5s)
    if (coreWebVitals.lcp > 2500) {
      score -= 30;
    } else if (coreWebVitals.lcp > 4000) {
      score -= 50;
    }
    
    // FID (deve ser < 100ms)
    if (coreWebVitals.fid > 100) {
      score -= 20;
    } else if (coreWebVitals.fid > 300) {
      score -= 40;
    }
    
    // CLS (deve ser < 0.1)
    if (coreWebVitals.cls > 0.1) {
      score -= 20;
    } else if (coreWebVitals.cls > 0.25) {
      score -= 40;
    }
    
    return Math.max(0, score);
  }
  
  // Limpar observadores
  cleanup() {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
  }
}
```

### 2. Logs e Eventos

**Responsabilidade:** Sistema de logs e eventos da aplicação.

**Implementação:**
```typescript
// src/monitoring/logging.ts
export interface LogEntry {
  timestamp: number;
  level: 'debug' | 'info' | 'warn' | 'error';
  message: string;
  context?: any;
  stack?: string;
  userId?: string;
  sessionId?: string;
  url?: string;
  userAgent?: string;
}

export interface EventEntry {
  timestamp: number;
  type: string;
  data: any;
  userId?: string;
  sessionId?: string;
  url?: string;
  userAgent?: string;
}

export class LoggingManager {
  private static instance: LoggingManager;
  private logs: LogEntry[];
  private events: EventEntry[];
  private maxLogs: number;
  private maxEvents: number;
  private sessionId: string;
  
  static getInstance(): LoggingManager {
    if (!LoggingManager.instance) {
      LoggingManager.instance = new LoggingManager();
    }
    return LoggingManager.instance;
  }
  
  constructor() {
    this.logs = [];
    this.events = [];
    this.maxLogs = 1000;
    this.maxEvents = 1000;
    this.sessionId = this.generateSessionId();
  }
  
  // Gerar ID de sessão
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // Log de debug
  debug(message: string, context?: any) {
    this.addLog('debug', message, context);
  }
  
  // Log de informação
  info(message: string, context?: any) {
    this.addLog('info', message, context);
  }
  
  // Log de aviso
  warn(message: string, context?: any) {
    this.addLog('warn', message, context);
  }
  
  // Log de erro
  error(message: string, context?: any, stack?: string) {
    this.addLog('error', message, context, stack);
  }
  
  // Adicionar log
  private addLog(level: LogEntry['level'], message: string, context?: any, stack?: string) {
    const logEntry: LogEntry = {
      timestamp: Date.now(),
      level,
      message,
      context,
      stack,
      sessionId: this.sessionId,
      url: window.location.href,
      userAgent: navigator.userAgent,
    };
    
    this.logs.push(logEntry);
    
    // Manter apenas os logs mais recentes
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }
    
    // Log no console
    console[level](message, context);
  }
  
  // Registrar evento
  registerEvent(type: string, data: any) {
    const eventEntry: EventEntry = {
      timestamp: Date.now(),
      type,
      data,
      sessionId: this.sessionId,
      url: window.location.href,
      userAgent: navigator.userAgent,
    };
    
    this.events.push(eventEntry);
    
    // Manter apenas os eventos mais recentes
    if (this.events.length > this.maxEvents) {
      this.events = this.events.slice(-this.maxEvents);
    }
  }
  
  // Obter logs
  getLogs(level?: LogEntry['level']): LogEntry[] {
    if (level) {
      return this.logs.filter(log => log.level === level);
    }
    return [...this.logs];
  }
  
  // Obter eventos
  getEvents(type?: string): EventEntry[] {
    if (type) {
      return this.events.filter(event => event.type === type);
    }
    return [...this.events];
  }
  
  // Limpar logs
  clearLogs() {
    this.logs = [];
  }
  
  // Limpar eventos
  clearEvents() {
    this.events = [];
  }
  
  // Obter estatísticas
  getStats(): {
    totalLogs: number;
    logsByLevel: Record<string, number>;
    totalEvents: number;
    eventsByType: Record<string, number>;
    sessionId: string;
  } {
    const logsByLevel = this.logs.reduce((acc, log) => {
      acc[log.level] = (acc[log.level] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const eventsByType = this.events.reduce((acc, event) => {
      acc[event.type] = (acc[event.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return {
      totalLogs: this.logs.length,
      logsByLevel,
      totalEvents: this.events.length,
      eventsByType,
      sessionId: this.sessionId,
    };
  }
  
  // Enviar logs para servidor
  async sendLogsToServer(endpoint: string) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          logs: this.logs,
          events: this.events,
          stats: this.getStats(),
          timestamp: new Date().toISOString(),
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to send logs to server');
      }
      
      console.log('Logs sent to server successfully');
    } catch (error) {
      console.error('Failed to send logs to server:', error);
    }
  }
}
```

### 3. Alertas e Notificações

**Responsabilidade:** Sistema de alertas e notificações.

**Implementação:**
```typescript
// src/monitoring/alerts.ts
export interface AlertRule {
  id: string;
  name: string;
  condition: (metrics: any) => boolean;
  threshold: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  enabled: boolean;
  cooldown: number; // em milissegundos
  lastTriggered?: number;
}

export interface Alert {
  id: string;
  ruleId: string;
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: number;
  data: any;
  acknowledged: boolean;
  resolved: boolean;
}

export class AlertManager {
  private static instance: AlertManager;
  private rules: AlertRule[];
  private alerts: Alert[];
  private maxAlerts: number;
  
  static getInstance(): AlertManager {
    if (!AlertManager.instance) {
      AlertManager.instance = new AlertManager();
    }
    return AlertManager.instance;
  }
  
  constructor() {
    this.rules = [];
    this.alerts = [];
    this.maxAlerts = 100;
    
    // Configurar regras padrão
    this.setupDefaultRules();
  }
  
  // Configurar regras padrão
  private setupDefaultRules() {
    // Regra para LCP alto
    this.addRule({
      id: 'lcp_high',
      name: 'LCP Alto',
      condition: (metrics) => metrics.coreWebVitals.lcp > 4000,
      threshold: 4000,
      severity: 'high',
      enabled: true,
      cooldown: 300000, // 5 minutos
    });
    
    // Regra para FID alto
    this.addRule({
      id: 'fid_high',
      name: 'FID Alto',
      condition: (metrics) => metrics.coreWebVitals.fid > 300,
      threshold: 300,
      severity: 'high',
      enabled: true,
      cooldown: 300000, // 5 minutos
    });
    
    // Regra para CLS alto
    this.addRule({
      id: 'cls_high',
      name: 'CLS Alto',
      condition: (metrics) => metrics.coreWebVitals.cls > 0.25,
      threshold: 0.25,
      severity: 'high',
      enabled: true,
      cooldown: 300000, // 5 minutos
    });
    
    // Regra para muitos erros
    this.addRule({
      id: 'error_rate_high',
      name: 'Taxa de Erro Alta',
      condition: (metrics) => metrics.errorRate > 0.1,
      threshold: 0.1,
      severity: 'critical',
      enabled: true,
      cooldown: 60000, // 1 minuto
    });
  }
  
  // Adicionar regra
  addRule(rule: AlertRule) {
    this.rules.push(rule);
  }
  
  // Remover regra
  removeRule(ruleId: string) {
    this.rules = this.rules.filter(rule => rule.id !== ruleId);
  }
  
  // Atualizar regra
  updateRule(ruleId: string, updates: Partial<AlertRule>) {
    const ruleIndex = this.rules.findIndex(rule => rule.id === ruleId);
    if (ruleIndex !== -1) {
      this.rules[ruleIndex] = { ...this.rules[ruleIndex], ...updates };
    }
  }
  
  // Verificar alertas
  checkAlerts(metrics: any) {
    this.rules.forEach(rule => {
      if (!rule.enabled) return;
      
      // Verificar cooldown
      if (rule.lastTriggered && Date.now() - rule.lastTriggered < rule.cooldown) {
        return;
      }
      
      // Verificar condição
      if (rule.condition(metrics)) {
        this.triggerAlert(rule, metrics);
      }
    });
  }
  
  // Disparar alerta
  private triggerAlert(rule: AlertRule, metrics: any) {
    const alert: Alert = {
      id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      ruleId: rule.id,
      message: `${rule.name}: ${rule.threshold}`,
      severity: rule.severity,
      timestamp: Date.now(),
      data: metrics,
      acknowledged: false,
      resolved: false,
    };
    
    this.alerts.push(alert);
    
    // Manter apenas os alertas mais recentes
    if (this.alerts.length > this.maxAlerts) {
      this.alerts = this.alerts.slice(-this.maxAlerts);
    }
    
    // Atualizar última vez que foi disparado
    rule.lastTriggered = Date.now();
    
    // Notificar
    this.notifyAlert(alert);
  }
  
  // Notificar alerta
  private notifyAlert(alert: Alert) {
    // Notificação no console
    console.warn(`ALERT [${alert.severity.toUpperCase()}]: ${alert.message}`);
    
    // Notificação visual (se suportado)
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(`Alerta: ${alert.message}`, {
        body: `Severidade: ${alert.severity}`,
        icon: '/icon-192x192.png',
        tag: alert.id,
      });
    }
    
    // Evento customizado
    window.dispatchEvent(new CustomEvent('alert', { detail: alert }));
  }
  
  // Obter alertas
  getAlerts(severity?: Alert['severity']): Alert[] {
    if (severity) {
      return this.alerts.filter(alert => alert.severity === severity);
    }
    return [...this.alerts];
  }
  
  // Obter alertas ativos
  getActiveAlerts(): Alert[] {
    return this.alerts.filter(alert => !alert.resolved);
  }
  
  // Reconhecer alerta
  acknowledgeAlert(alertId: string) {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.acknowledged = true;
    }
  }
  
  // Resolver alerta
  resolveAlert(alertId: string) {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.resolved = true;
    }
  }
  
  // Limpar alertas
  clearAlerts() {
    this.alerts = [];
  }
  
  // Obter estatísticas
  getStats(): {
    totalAlerts: number;
    alertsBySeverity: Record<string, number>;
    activeAlerts: number;
    acknowledgedAlerts: number;
    resolvedAlerts: number;
  } {
    const alertsBySeverity = this.alerts.reduce((acc, alert) => {
      acc[alert.severity] = (acc[alert.severity] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return {
      totalAlerts: this.alerts.length,
      alertsBySeverity,
      activeAlerts: this.getActiveAlerts().length,
      acknowledgedAlerts: this.alerts.filter(a => a.acknowledged).length,
      resolvedAlerts: this.alerts.filter(a => a.resolved).length,
    };
  }
}
```

## Componentes de Monitoramento

### 1. Componente de Monitoramento

**Responsabilidade:** Componente principal de monitoramento.

**Implementação:**
```typescript
// src/components/monitoring/MonitoringProvider.tsx
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { PerformanceMetricsCollector } from '../../monitoring/performanceMetrics';
import { LoggingManager } from '../../monitoring/logging';
import { AlertManager } from '../../monitoring/alerts';

interface MonitoringContextType {
  performanceMetrics: PerformanceMetricsCollector;
  logging: LoggingManager;
  alerts: AlertManager;
  isMonitoring: boolean;
  startMonitoring: () => void;
  stopMonitoring: () => void;
}

const MonitoringContext = createContext<MonitoringContextType | null>(null);

interface MonitoringProviderProps {
  children: ReactNode;
  config?: {
    enablePerformanceMetrics?: boolean;
    enableLogging?: boolean;
    enableAlerts?: boolean;
    sendToServer?: boolean;
    serverEndpoint?: string;
  };
}

export const MonitoringProvider: React.FC<MonitoringProviderProps> = ({ 
  children, 
  config = {} 
}) => {
  const [isMonitoring, setIsMonitoring] = useState(false);
  
  const performanceMetrics = PerformanceMetricsCollector.getInstance();
  const logging = LoggingManager.getInstance();
  const alerts = AlertManager.getInstance();
  
  useEffect(() => {
    if (config.enablePerformanceMetrics) {
      performanceMetrics.init();
    }
    
    if (config.enableLogging) {
      logging.info('Monitoring initialized');
    }
    
    if (config.enableAlerts) {
      // Verificar alertas periodicamente
      const interval = setInterval(() => {
        const metrics = performanceMetrics.getMetrics();
        alerts.checkAlerts(metrics);
      }, 30000); // A cada 30 segundos
      
      return () => clearInterval(interval);
    }
    
    if (config.sendToServer && config.serverEndpoint) {
      // Enviar dados para servidor periodicamente
      const interval = setInterval(() => {
        logging.sendLogsToServer(config.serverEndpoint!);
      }, 60000); // A cada 1 minuto
      
      return () => clearInterval(interval);
    }
  }, [config, performanceMetrics, logging, alerts]);
  
  const startMonitoring = () => {
    setIsMonitoring(true);
    logging.info('Monitoring started');
  };
  
  const stopMonitoring = () => {
    setIsMonitoring(false);
    logging.info('Monitoring stopped');
    performanceMetrics.cleanup();
  };
  
  return (
    <MonitoringContext.Provider value={{
      performanceMetrics,
      logging,
      alerts,
      isMonitoring,
      startMonitoring,
      stopMonitoring,
    }}>
      {children}
    </MonitoringContext.Provider>
  );
};

export const useMonitoring = () => {
  const context = useContext(MonitoringContext);
  if (!context) {
    throw new Error('useMonitoring must be used within MonitoringProvider');
  }
  return context;
};
```

### 2. Hook de Monitoramento

**Responsabilidade:** Hook para gerenciar monitoramento.

**Implementação:**
```typescript
// src/hooks/useMonitoring.ts
import { useEffect, useState, useCallback } from 'react';
import { useMonitoring } from '../components/monitoring/MonitoringProvider';

export const useMonitoring = () => {
  const { 
    performanceMetrics, 
    logging, 
    alerts, 
    isMonitoring, 
    startMonitoring, 
    stopMonitoring 
  } = useMonitoring();
  
  const [metrics, setMetrics] = useState(performanceMetrics.getMetrics());
  const [performanceScore, setPerformanceScore] = useState(performanceMetrics.getPerformanceScore());
  const [activeAlerts, setActiveAlerts] = useState(alerts.getActiveAlerts());
  
  // Atualizar métricas
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(performanceMetrics.getMetrics());
      setPerformanceScore(performanceMetrics.getPerformanceScore());
      setActiveAlerts(alerts.getActiveAlerts());
    }, 5000); // A cada 5 segundos
    
    return () => clearInterval(interval);
  }, [performanceMetrics, alerts]);
  
  // Log de debug
  const logDebug = useCallback((message: string, context?: any) => {
    logging.debug(message, context);
  }, [logging]);
  
  // Log de informação
  const logInfo = useCallback((message: string, context?: any) => {
    logging.info(message, context);
  }, [logging]);
  
  // Log de aviso
  const logWarn = useCallback((message: string, context?: any) => {
    logging.warn(message, context);
  }, [logging]);
  
  // Log de erro
  const logError = useCallback((message: string, context?: any, stack?: string) => {
    logging.error(message, context, stack);
  }, [logging]);
  
  // Registrar evento
  const registerEvent = useCallback((type: string, data: any) => {
    logging.registerEvent(type, data);
  }, [logging]);
  
  // Reconhecer alerta
  const acknowledgeAlert = useCallback((alertId: string) => {
    alerts.acknowledgeAlert(alertId);
    setActiveAlerts(alerts.getActiveAlerts());
  }, [alerts]);
  
  // Resolver alerta
  const resolveAlert = useCallback((alertId: string) => {
    alerts.resolveAlert(alertId);
    setActiveAlerts(alerts.getActiveAlerts());
  }, [alerts]);
  
  // Obter estatísticas
  const getStats = useCallback(() => {
    return {
      performance: performanceMetrics.getMetrics(),
      performanceScore: performanceMetrics.getPerformanceScore(),
      logs: logging.getStats(),
      alerts: alerts.getStats(),
    };
  }, [performanceMetrics, logging, alerts]);
  
  return {
    isMonitoring,
    startMonitoring,
    stopMonitoring,
    metrics,
    performanceScore,
    activeAlerts,
    logDebug,
    logInfo,
    logWarn,
    logError,
    registerEvent,
    acknowledgeAlert,
    resolveAlert,
    getStats,
  };
};
```

## Configuração de Monitoramento

### 1. Configuração Inicial

**Responsabilidade:** Configuração inicial do sistema de monitoramento.

**Implementação:**
```typescript
// src/monitoring/index.ts
import { PerformanceMetricsCollector } from './performanceMetrics';
import { LoggingManager } from './logging';
import { AlertManager } from './alerts';

export const initMonitoring = (config: {
  enablePerformanceMetrics?: boolean;
  enableLogging?: boolean;
  enableAlerts?: boolean;
  sendToServer?: boolean;
  serverEndpoint?: string;
}) => {
  const performanceMetrics = PerformanceMetricsCollector.getInstance();
  const logging = LoggingManager.getInstance();
  const alerts = AlertManager.getInstance();
  
  // Inicializar métricas de performance
  if (config.enablePerformanceMetrics) {
    performanceMetrics.init();
    logging.info('Performance metrics monitoring enabled');
  }
  
  // Configurar logging
  if (config.enableLogging) {
    logging.info('Logging enabled');
  }
  
  // Configurar alertas
  if (config.enableAlerts) {
    logging.info('Alerts enabled');
  }
  
  // Configurar envio para servidor
  if (config.sendToServer && config.serverEndpoint) {
    logging.info('Server logging enabled', { endpoint: config.serverEndpoint });
  }
  
  return {
    performanceMetrics,
    logging,
    alerts,
  };
};

export { PerformanceMetricsCollector, LoggingManager, AlertManager };
```

## Troubleshooting

### 1. Problemas Comuns

**Métricas não coletadas:**
- Verificar suporte do navegador
- Verificar inicialização
- Verificar observadores

**Logs não enviados:**
- Verificar configuração do servidor
- Verificar endpoint
- Verificar permissões

**Alertas não disparados:**
- Verificar regras
- Verificar condições
- Verificar cooldown

### 2. Soluções

**Debug de Monitoramento:**
```typescript
// Debug de monitoramento
const debugMonitoring = () => {
  const performanceMetrics = PerformanceMetricsCollector.getInstance();
  const logging = LoggingManager.getInstance();
  const alerts = AlertManager.getInstance();
  
  console.log('Performance Metrics:', performanceMetrics.getMetrics());
  console.log('Performance Score:', performanceMetrics.getPerformanceScore());
  console.log('Logs Stats:', logging.getStats());
  console.log('Alerts Stats:', alerts.getStats());
};
```

## Próximos Passos

### 1. Melhorias Planejadas
- Implementação de métricas customizadas
- Adição de dashboards em tempo real
- Implementação de relatórios automáticos
- Otimização de performance

### 2. Novas Funcionalidades
- Monitoramento de usuários
- Monitoramento de erros
- Monitoramento de performance
- Análise de comportamento

### 3. Integração
- Integração com sistemas de monitoramento
- Integração com ferramentas de análise
- Integração com sistemas de alertas
- Integração com sistemas de relatórios