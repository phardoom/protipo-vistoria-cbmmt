# Frontend - PWA

## Visão Geral

O sistema PWA (Progressive Web App) do frontend é responsável por transformar a aplicação React em uma aplicação web progressiva. Ele implementa funcionalidades offline, notificações push, instalação e outras características de aplicativos nativos para melhorar a experiência do usuário.

## Estratégias de PWA

### 1. Service Worker

**Responsabilidade:** Implementação de service worker para funcionalidades offline.

**Implementação:**
```typescript
// src/pwa/serviceWorker.ts
export interface ServiceWorkerConfig {
  cacheName: string;
  cacheVersion: string;
  offlinePage: string;
  cacheStrategy: 'cacheFirst' | 'networkFirst' | 'staleWhileRevalidate' | 'networkOnly' | 'cacheOnly';
  cachePatterns: string[];
  excludePatterns: string[];
}

export class ServiceWorkerManager {
  private static instance: ServiceWorkerManager;
  private config: ServiceWorkerConfig;
  private registration: ServiceWorkerRegistration | null = null;
  
  static getInstance(): ServiceWorkerManager {
    if (!ServiceWorkerManager.instance) {
      ServiceWorkerManager.instance = new ServiceWorkerManager();
    }
    return ServiceWorkerManager.instance;
  }
  
  constructor() {
    this.config = {
      cacheName: 'vistoria-cache',
      cacheVersion: '1.0.0',
      offlinePage: '/offline',
      cacheStrategy: 'staleWhileRevalidate',
      cachePatterns: [
        '/',
        '/static/js/',
        '/static/css/',
        '/static/media/',
        '/manifest.json',
        '/favicon.ico',
      ],
      excludePatterns: [
        '/api/',
        '/auth/',
        '/admin/',
      ],
    };
  }
  
  // Registrar service worker
  async register(): Promise<ServiceWorkerRegistration | null> {
    if (!('serviceWorker' in navigator)) {
      console.warn('Service Worker not supported');
      return null;
    }
    
    try {
      this.registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/',
      });
      
      console.log('Service Worker registered:', this.registration);
      
      // Escutar atualizações
      this.registration.addEventListener('updatefound', () => {
        const newWorker = this.registration?.installing;
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // Nova versão disponível
              this.showUpdateNotification();
            }
          });
        }
      });
      
      return this.registration;
    } catch (error) {
      console.error('Service Worker registration failed:', error);
      return null;
    }
  }
  
  // Desregistrar service worker
  async unregister(): Promise<boolean> {
    if (!this.registration) return false;
    
    try {
      const result = await this.registration.unregister();
      console.log('Service Worker unregistered:', result);
      return result;
    } catch (error) {
      console.error('Service Worker unregistration failed:', error);
      return false;
    }
  }
  
  // Verificar se está online
  isOnline(): boolean {
    return navigator.onLine;
  }
  
  // Escutar mudanças de conectividade
  onConnectivityChange(callback: (isOnline: boolean) => void) {
    window.addEventListener('online', () => callback(true));
    window.addEventListener('offline', () => callback(false));
  }
  
  // Obter status do service worker
  getStatus(): 'installed' | 'updated' | 'offline' | 'error' {
    if (!this.registration) return 'error';
    
    if (!navigator.serviceWorker.controller) return 'offline';
    
    if (this.registration.waiting) return 'updated';
    
    return 'installed';
  }
  
  // Atualizar service worker
  async update(): Promise<void> {
    if (!this.registration) return;
    
    try {
      await this.registration.update();
    } catch (error) {
      console.error('Service Worker update failed:', error);
    }
  }
  
  // Mostrar notificação de atualização
  private showUpdateNotification() {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Nova versão disponível', {
        body: 'Uma nova versão da aplicação está disponível. Clique para atualizar.',
        icon: '/icon-192x192.png',
        tag: 'update-available',
      });
    }
  }
  
  // Configurar cache
  setCacheConfig(config: Partial<ServiceWorkerConfig>) {
    this.config = { ...this.config, ...config };
  }
  
  // Obter configuração de cache
  getCacheConfig(): ServiceWorkerConfig {
    return { ...this.config };
  }
}
```

### 2. Cache Management

**Responsabilidade:** Gerenciamento de cache para funcionalidades offline.

**Implementação:**
```typescript
// src/pwa/cacheManager.ts
export interface CacheItem {
  url: string;
  response: Response;
  timestamp: number;
  size: number;
}

export class CacheManager {
  private static instance: CacheManager;
  private cache: Cache | null = null;
  private config: ServiceWorkerConfig;
  
  static getInstance(): CacheManager {
    if (!CacheManager.instance) {
      CacheManager.instance = new CacheManager();
    }
    return CacheManager.instance;
  }
  
  constructor() {
    this.config = ServiceWorkerManager.getInstance().getCacheConfig();
  }
  
  // Inicializar cache
  async init(): Promise<void> {
    if (!('caches' in window)) {
      console.warn('Cache API not supported');
      return;
    }
    
    try {
      this.cache = await caches.open(`${this.config.cacheName}-${this.config.cacheVersion}`);
      console.log('Cache initialized:', this.cache);
    } catch (error) {
      console.error('Cache initialization failed:', error);
    }
  }
  
  // Adicionar ao cache
  async addToCache(url: string, response: Response): Promise<void> {
    if (!this.cache) return;
    
    try {
      await this.cache.put(url, response.clone());
      console.log('Added to cache:', url);
    } catch (error) {
      console.error('Failed to add to cache:', error);
    }
  }
  
  // Obter do cache
  async getFromCache(url: string): Promise<Response | null> {
    if (!this.cache) return null;
    
    try {
      const response = await this.cache.match(url);
      return response || null;
    } catch (error) {
      console.error('Failed to get from cache:', error);
      return null;
    }
  }
  
  // Verificar se está no cache
  async isCached(url: string): Promise<boolean> {
    if (!this.cache) return false;
    
    try {
      const response = await this.cache.match(url);
      return !!response;
    } catch (error) {
      console.error('Failed to check cache:', error);
      return false;
    }
  }
  
  // Remover do cache
  async removeFromCache(url: string): Promise<void> {
    if (!this.cache) return;
    
    try {
      await this.cache.delete(url);
      console.log('Removed from cache:', url);
    } catch (error) {
      console.error('Failed to remove from cache:', error);
    }
  }
  
  // Limpar cache
  async clearCache(): Promise<void> {
    if (!this.cache) return;
    
    try {
      await this.cache.clear();
      console.log('Cache cleared');
    } catch (error) {
      console.error('Failed to clear cache:', error);
    }
  }
  
  // Obter estatísticas do cache
  async getCacheStats(): Promise<{ size: number; count: number; items: CacheItem[] }> {
    if (!this.cache) return { size: 0, count: 0, items: [] };
    
    try {
      const keys = await this.cache.keys();
      const items: CacheItem[] = [];
      let totalSize = 0;
      
      for (const key of keys) {
        const response = await this.cache.match(key);
        if (response) {
          const size = response.headers.get('content-length') ? 
            parseInt(response.headers.get('content-length')!) : 0;
          
          items.push({
            url: key.url,
            response: response.clone(),
            timestamp: Date.now(),
            size,
          });
          
          totalSize += size;
        }
      }
      
      return {
        size: totalSize,
        count: items.length,
        items,
      };
    } catch (error) {
      console.error('Failed to get cache stats:', error);
      return { size: 0, count: 0, items: [] };
    }
  }
  
  // Pré-carregar recursos
  async preloadResources(urls: string[]): Promise<void> {
    if (!this.cache) return;
    
    try {
      const responses = await Promise.all(
        urls.map(url => fetch(url))
      );
      
      await Promise.all(
        responses.map((response, index) => 
          this.addToCache(urls[index], response)
        )
      );
      
      console.log('Resources preloaded:', urls);
    } catch (error) {
      console.error('Failed to preload resources:', error);
    }
  }
  
  // Gerenciar cache por estratégia
  async handleRequest(request: Request): Promise<Response> {
    const url = new URL(request.url);
    
    // Verificar se deve ser excluído
    if (this.config.excludePatterns.some(pattern => url.pathname.includes(pattern))) {
      return fetch(request);
    }
    
    // Aplicar estratégia de cache
    switch (this.config.cacheStrategy) {
      case 'cacheFirst':
        return this.cacheFirst(request);
      case 'networkFirst':
        return this.networkFirst(request);
      case 'staleWhileRevalidate':
        return this.staleWhileRevalidate(request);
      case 'networkOnly':
        return fetch(request);
      case 'cacheOnly':
        return this.cacheOnly(request);
      default:
        return this.staleWhileRevalidate(request);
    }
  }
  
  // Estratégia: Cache First
  private async cacheFirst(request: Request): Promise<Response> {
    const cachedResponse = await this.getFromCache(request.url);
    
    if (cachedResponse) {
      return cachedResponse;
    }
    
    const networkResponse = await fetch(request);
    await this.addToCache(request.url, networkResponse.clone());
    
    return networkResponse;
  }
  
  // Estratégia: Network First
  private async networkFirst(request: Request): Promise<Response> {
    try {
      const networkResponse = await fetch(request);
      await this.addToCache(request.url, networkResponse.clone());
      return networkResponse;
    } catch (error) {
      const cachedResponse = await this.getFromCache(request.url);
      if (cachedResponse) {
        return cachedResponse;
      }
      throw error;
    }
  }
  
  // Estratégia: Stale While Revalidate
  private async staleWhileRevalidate(request: Request): Promise<Response> {
    const cachedResponse = await this.getFromCache(request.url);
    
    const networkPromise = fetch(request).then(response => {
      this.addToCache(request.url, response.clone());
      return response;
    });
    
    if (cachedResponse) {
      return cachedResponse;
    }
    
    return networkPromise;
  }
  
  // Estratégia: Cache Only
  private async cacheOnly(request: Request): Promise<Response> {
    const cachedResponse = await this.getFromCache(request.url);
    
    if (!cachedResponse) {
      throw new Error('Resource not in cache');
    }
    
    return cachedResponse;
  }
}
```

### 3. Notificações Push

**Responsabilidade:** Sistema de notificações push para PWA.

**Implementação:**
```typescript
// src/pwa/pushNotifications.ts
export interface PushNotificationConfig {
  vapidPublicKey: string;
  vapidPrivateKey: string;
  endpoint: string;
  userVisibleOnly: boolean;
  requireInteraction: boolean;
}

export interface NotificationPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  image?: string;
  tag?: string;
  data?: any;
  actions?: NotificationAction[];
  requireInteraction?: boolean;
  silent?: boolean;
}

export class PushNotificationManager {
  private static instance: PushNotificationManager;
  private config: PushNotificationConfig;
  private subscription: PushSubscription | null = null;
  
  static getInstance(): PushNotificationManager {
    if (!PushNotificationManager.instance) {
      PushNotificationManager.instance = new PushNotificationManager();
    }
    return PushNotificationManager.instance;
  }
  
  constructor() {
    this.config = {
      vapidPublicKey: process.env.REACT_APP_VAPID_PUBLIC_KEY || '',
      vapidPrivateKey: process.env.REACT_APP_VAPID_PRIVATE_KEY || '',
      endpoint: process.env.REACT_APP_PUSH_ENDPOINT || '',
      userVisibleOnly: true,
      requireInteraction: false,
    };
  }
  
  // Verificar suporte
  isSupported(): boolean {
    return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  }
  
  // Solicitar permissão
  async requestPermission(): Promise<NotificationPermission> {
    if (!this.isSupported()) {
      throw new Error('Push notifications not supported');
    }
    
    try {
      const permission = await Notification.requestPermission();
      console.log('Notification permission:', permission);
      return permission;
    } catch (error) {
      console.error('Failed to request notification permission:', error);
      throw error;
    }
  }
  
  // Verificar permissão
  getPermission(): NotificationPermission {
    if (!this.isSupported()) return 'denied';
    return Notification.permission;
  }
  
  // Subscrever para notificações push
  async subscribe(): Promise<PushSubscription | null> {
    if (!this.isSupported()) {
      throw new Error('Push notifications not supported');
    }
    
    if (this.getPermission() !== 'granted') {
      throw new Error('Notification permission not granted');
    }
    
    try {
      const registration = await navigator.serviceWorker.ready;
      
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: this.config.userVisibleOnly,
        applicationServerKey: this.urlBase64ToUint8Array(this.config.vapidPublicKey),
      });
      
      this.subscription = subscription;
      console.log('Push subscription created:', subscription);
      
      // Enviar subscription para o servidor
      await this.sendSubscriptionToServer(subscription);
      
      return subscription;
    } catch (error) {
      console.error('Failed to subscribe to push notifications:', error);
      throw error;
    }
  }
  
  // Desinscrever de notificações push
  async unsubscribe(): Promise<boolean> {
    if (!this.subscription) return false;
    
    try {
      const result = await this.subscription.unsubscribe();
      console.log('Push subscription removed:', result);
      
      this.subscription = null;
      
      // Notificar servidor
      await this.removeSubscriptionFromServer();
      
      return result;
    } catch (error) {
      console.error('Failed to unsubscribe from push notifications:', error);
      return false;
    }
  }
  
  // Verificar se está inscrito
  isSubscribed(): boolean {
    return !!this.subscription;
  }
  
  // Obter subscription
  getSubscription(): PushSubscription | null {
    return this.subscription;
  }
  
  // Enviar notificação local
  async showLocalNotification(payload: NotificationPayload): Promise<void> {
    if (!this.isSupported()) {
      throw new Error('Notifications not supported');
    }
    
    if (this.getPermission() !== 'granted') {
      throw new Error('Notification permission not granted');
    }
    
    try {
      const notification = new Notification(payload.title, {
        body: payload.body,
        icon: payload.icon || '/icon-192x192.png',
        badge: payload.badge || '/badge-72x72.png',
        image: payload.image,
        tag: payload.tag,
        data: payload.data,
        actions: payload.actions,
        requireInteraction: payload.requireInteraction || this.config.requireInteraction,
        silent: payload.silent || false,
      });
      
      // Escutar clique na notificação
      notification.addEventListener('click', () => {
        window.focus();
        notification.close();
      });
      
      // Auto-fechar após 5 segundos
      setTimeout(() => {
        notification.close();
      }, 5000);
      
      console.log('Local notification shown:', payload.title);
    } catch (error) {
      console.error('Failed to show local notification:', error);
      throw error;
    }
  }
  
  // Enviar subscription para o servidor
  private async sendSubscriptionToServer(subscription: PushSubscription): Promise<void> {
    try {
      const response = await fetch(`${this.config.endpoint}/push/subscribe`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subscription: subscription.toJSON(),
          userAgent: navigator.userAgent,
          timestamp: new Date().toISOString(),
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to send subscription to server');
      }
      
      console.log('Subscription sent to server');
    } catch (error) {
      console.error('Failed to send subscription to server:', error);
      throw error;
    }
  }
  
  // Remover subscription do servidor
  private async removeSubscriptionFromServer(): Promise<void> {
    try {
      const response = await fetch(`${this.config.endpoint}/push/unsubscribe`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subscription: this.subscription?.toJSON(),
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to remove subscription from server');
      }
      
      console.log('Subscription removed from server');
    } catch (error) {
      console.error('Failed to remove subscription from server:', error);
      throw error;
    }
  }
  
  // Converter chave VAPID
  private urlBase64ToUint8Array(base64String: string): Uint8Array {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/');
    
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    
    return outputArray;
  }
}
```

## Componentes de PWA

### 1. Componente de PWA

**Responsabilidade:** Componente principal de PWA.

**Implementação:**
```typescript
// src/components/pwa/PWAProvider.tsx
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { ServiceWorkerManager } from '../../pwa/serviceWorker';
import { CacheManager } from '../../pwa/cacheManager';
import { PushNotificationManager } from '../../pwa/pushNotifications';

interface PWAContextType {
  serviceWorker: ServiceWorkerManager;
  cacheManager: CacheManager;
  pushNotifications: PushNotificationManager;
  isOnline: boolean;
  isInstalled: boolean;
  canInstall: boolean;
  installPrompt: any;
}

const PWAContext = createContext<PWAContextType | null>(null);

interface PWAProviderProps {
  children: ReactNode;
}

export const PWAProvider: React.FC<PWAProviderProps> = ({ children }) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isInstalled, setIsInstalled] = useState(false);
  const [canInstall, setCanInstall] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  
  const serviceWorker = ServiceWorkerManager.getInstance();
  const cacheManager = CacheManager.getInstance();
  const pushNotifications = PushNotificationManager.getInstance();
  
  useEffect(() => {
    // Inicializar service worker
    serviceWorker.register().then(registration => {
      if (registration) {
        console.log('Service Worker registered successfully');
      }
    });
    
    // Inicializar cache manager
    cacheManager.init();
    
    // Escutar mudanças de conectividade
    serviceWorker.onConnectivityChange(setIsOnline);
    
    // Verificar se está instalado
    const checkInstalled = () => {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
      const isInStandaloneMode = ('standalone' in window.navigator) && (window.navigator as any).standalone;
      
      setIsInstalled(isStandalone || (isIOS && isInStandaloneMode));
    };
    
    checkInstalled();
    
    // Escutar evento de instalação
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setInstallPrompt(e);
      setCanInstall(true);
    });
    
    // Escutar evento de instalação concluída
    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
      setCanInstall(false);
      setInstallPrompt(null);
    });
    
  }, [serviceWorker, cacheManager]);
  
  return (
    <PWAContext.Provider value={{
      serviceWorker,
      cacheManager,
      pushNotifications,
      isOnline,
      isInstalled,
      canInstall,
      installPrompt,
    }}>
      {children}
    </PWAContext.Provider>
  );
};

export const usePWA = () => {
  const context = useContext(PWAContext);
  if (!context) {
    throw new Error('usePWA must be used within PWAProvider');
  }
  return context;
};
```

### 2. Hook de PWA

**Responsabilidade:** Hook para gerenciar PWA.

**Implementação:**
```typescript
// src/hooks/usePWA.ts
import { useEffect, useState, useCallback } from 'react';
import { usePWA } from '../components/pwa/PWAProvider';

export const usePWA = () => {
  const { 
    serviceWorker, 
    cacheManager, 
    pushNotifications, 
    isOnline, 
    isInstalled, 
    canInstall, 
    installPrompt 
  } = usePWA();
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Instalar PWA
  const install = useCallback(async () => {
    if (!canInstall || !installPrompt) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await installPrompt.prompt();
      console.log('Install prompt result:', result);
    } catch (err) {
      setError('Failed to install PWA');
      console.error('Install failed:', err);
    } finally {
      setIsLoading(false);
    }
  }, [canInstall, installPrompt]);
  
  // Solicitar permissão para notificações
  const requestNotificationPermission = useCallback(async () => {
    try {
      const permission = await pushNotifications.requestPermission();
      return permission === 'granted';
    } catch (err) {
      setError('Failed to request notification permission');
      console.error('Permission request failed:', err);
      return false;
    }
  }, [pushNotifications]);
  
  // Subscrever para notificações push
  const subscribeToPush = useCallback(async () => {
    try {
      const subscription = await pushNotifications.subscribe();
      return !!subscription;
    } catch (err) {
      setError('Failed to subscribe to push notifications');
      console.error('Push subscription failed:', err);
      return false;
    }
  }, [pushNotifications]);
  
  // Desinscrever de notificações push
  const unsubscribeFromPush = useCallback(async () => {
    try {
      const result = await pushNotifications.unsubscribe();
      return result;
    } catch (err) {
      setError('Failed to unsubscribe from push notifications');
      console.error('Push unsubscription failed:', err);
      return false;
    }
  }, [pushNotifications]);
  
  // Mostrar notificação local
  const showNotification = useCallback(async (title: string, body: string) => {
    try {
      await pushNotifications.showLocalNotification({ title, body });
    } catch (err) {
      setError('Failed to show notification');
      console.error('Notification failed:', err);
    }
  }, [pushNotifications]);
  
  // Obter estatísticas do cache
  const getCacheStats = useCallback(async () => {
    try {
      return await cacheManager.getCacheStats();
    } catch (err) {
      setError('Failed to get cache stats');
      console.error('Cache stats failed:', err);
      return null;
    }
  }, [cacheManager]);
  
  // Limpar cache
  const clearCache = useCallback(async () => {
    try {
      await cacheManager.clearCache();
    } catch (err) {
      setError('Failed to clear cache');
      console.error('Cache clear failed:', err);
    }
  }, [cacheManager]);
  
  // Atualizar service worker
  const updateServiceWorker = useCallback(async () => {
    try {
      await serviceWorker.update();
    } catch (err) {
      setError('Failed to update service worker');
      console.error('Service worker update failed:', err);
    }
  }, [serviceWorker]);
  
  return {
    isOnline,
    isInstalled,
    canInstall,
    isLoading,
    error,
    install,
    requestNotificationPermission,
    subscribeToPush,
    unsubscribeFromPush,
    showNotification,
    getCacheStats,
    clearCache,
    updateServiceWorker,
  };
};
```

## Configuração de PWA

### 1. Manifest

**Responsabilidade:** Arquivo de manifesto para PWA.

**Implementação:**
```json
// public/manifest.json
{
  "name": "Sistema de Vistoria Digital",
  "short_name": "Vistoria Digital",
  "description": "Sistema completo para vistorias digitais com checklist, fotos e relatórios",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#3b82f6",
  "orientation": "portrait-primary",
  "scope": "/",
  "lang": "pt-BR",
  "dir": "ltr",
  "categories": ["productivity", "business", "utilities"],
  "icons": [
    {
      "src": "/icon-72x72.png",
      "sizes": "72x72",
      "type": "image/png",
      "purpose": "maskable any"
    },
    {
      "src": "/icon-96x96.png",
      "sizes": "96x96",
      "type": "image/png",
      "purpose": "maskable any"
    },
    {
      "src": "/icon-128x128.png",
      "sizes": "128x128",
      "type": "image/png",
      "purpose": "maskable any"
    },
    {
      "src": "/icon-144x144.png",
      "sizes": "144x144",
      "type": "image/png",
      "purpose": "maskable any"
    },
    {
      "src": "/icon-152x152.png",
      "sizes": "152x152",
      "type": "image/png",
      "purpose": "maskable any"
    },
    {
      "src": "/icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "maskable any"
    },
    {
      "src": "/icon-384x384.png",
      "sizes": "384x384",
      "type": "image/png",
      "purpose": "maskable any"
    },
    {
      "src": "/icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "maskable any"
    }
  ],
  "screenshots": [
    {
      "src": "/screenshot-1.png",
      "sizes": "1280x720",
      "type": "image/png",
      "form_factor": "wide"
    },
    {
      "src": "/screenshot-2.png",
      "sizes": "750x1334",
      "type": "image/png",
      "form_factor": "narrow"
    }
  ],
  "shortcuts": [
    {
      "name": "Nova Vistoria",
      "short_name": "Nova Vistoria",
      "description": "Iniciar uma nova vistoria",
      "url": "/vistoria/nova",
      "icons": [
        {
          "src": "/shortcut-vistoria.png",
          "sizes": "96x96"
        }
      ]
    },
    {
      "name": "Dashboard",
      "short_name": "Dashboard",
      "description": "Ver dashboard principal",
      "url": "/dashboard",
      "icons": [
        {
          "src": "/shortcut-dashboard.png",
          "sizes": "96x96"
        }
      ]
    }
  ],
  "related_applications": [],
  "prefer_related_applications": false
}
```

### 2. Service Worker

**Responsabilidade:** Arquivo de service worker.

**Implementação:**
```javascript
// public/sw.js
const CACHE_NAME = 'vistoria-cache-v1';
const OFFLINE_URL = '/offline';

// Recursos para cache
const CACHE_URLS = [
  '/',
  '/static/js/bundle.js',
  '/static/css/main.css',
  '/manifest.json',
  '/icon-192x192.png',
  '/icon-512x512.png',
];

// Instalar service worker
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache');
        return cache.addAll(CACHE_URLS);
      })
  );
});

// Ativar service worker
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Interceptar requisições
self.addEventListener('fetch', (event) => {
  // Ignorar requisições não-GET
  if (event.request.method !== 'GET') {
    return;
  }
  
  // Ignorar requisições de API
  if (event.request.url.includes('/api/')) {
    return;
  }
  
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Retornar do cache se disponível
        if (response) {
          return response;
        }
        
        // Buscar da rede
        return fetch(event.request).then((response) => {
          // Verificar se é uma resposta válida
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }
          
          // Clonar resposta
          const responseToCache = response.clone();
          
          // Adicionar ao cache
          caches.open(CACHE_NAME)
            .then((cache) => {
              cache.put(event.request, responseToCache);
            });
          
          return response;
        });
      })
      .catch(() => {
        // Retornar página offline se disponível
        if (event.request.destination === 'document') {
          return caches.match(OFFLINE_URL);
        }
      })
  );
});

// Escutar mensagens
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Escutar notificações push
self.addEventListener('push', (event) => {
  const options = {
    body: event.data ? event.data.text() : 'Nova notificação',
    icon: '/icon-192x192.png',
    badge: '/badge-72x72.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'explore',
        title: 'Ver detalhes',
        icon: '/icon-192x192.png'
      },
      {
        action: 'close',
        title: 'Fechar',
        icon: '/icon-192x192.png'
      }
    ]
  };
  
  event.waitUntil(
    self.registration.showNotification('Sistema de Vistoria', options)
  );
});

// Escutar clique em notificação
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  if (event.action === 'explore') {
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});
```

## Troubleshooting

### 1. Problemas Comuns

**Service Worker não registra:**
- Verificar suporte do navegador
- Verificar arquivo sw.js
- Verificar configuração

**Cache não funciona:**
- Verificar estratégia de cache
- Verificar padrões de cache
- Verificar recursos

**Notificações não aparecem:**
- Verificar permissões
- Verificar configuração VAPID
- Verificar service worker

### 2. Soluções

**Debug de PWA:**
```typescript
// Debug de PWA
const debugPWA = () => {
  const serviceWorker = ServiceWorkerManager.getInstance();
  const cacheManager = CacheManager.getInstance();
  const pushNotifications = PushNotificationManager.getInstance();
  
  console.log('Service Worker Status:', serviceWorker.getStatus());
  console.log('Cache Config:', cacheManager.getCacheConfig());
  console.log('Push Notifications Supported:', pushNotifications.isSupported());
  console.log('Notification Permission:', pushNotifications.getPermission());
};
```

## Próximos Passos

### 1. Melhorias Planejadas
- Implementação de sincronização offline
- Adição de funcionalidades nativas
- Implementação de atualizações automáticas
- Otimização de performance

### 2. Novas Funcionalidades
- PWA para desktop
- PWA para TV
- PWA para smartwatch
- Integração com sistemas nativos

### 3. Integração
- Integração com sistemas de notificação
- Integração com ferramentas de análise
- Integração com sistemas de monitoramento
- Integração com sistemas de backup
