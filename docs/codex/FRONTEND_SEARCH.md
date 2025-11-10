# Frontend - Search

## Visão Geral

O sistema de busca do frontend é responsável por implementar funcionalidades de pesquisa e filtragem de dados dentro da aplicação. Ele implementa estratégias de busca local, busca em tempo real e filtros avançados para garantir uma experiência de usuário eficiente e intuitiva.

## Estratégias de Busca

### 1. Sistema de Busca Local

**Responsabilidade:** Sistema de busca local em dados.

**Implementação:**
```typescript
// src/search/localSearch.ts
export interface LocalSearchConfig {
  enableFuzzySearch: boolean;
  enableCaseSensitive: boolean;
  enableRegexSearch: boolean;
  maxResults: number;
  searchDelay: number;
  enableHighlighting: boolean;
  enableSorting: boolean;
  enableFiltering: boolean;
}

export interface SearchResult<T = any> {
  item: T;
  score: number;
  highlights: string[];
  matchedFields: string[];
}

export interface SearchOptions {
  fields?: string[];
  limit?: number;
  offset?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  filters?: Record<string, any>;
  fuzzy?: boolean;
  caseSensitive?: boolean;
  regex?: boolean;
}

export class LocalSearchManager<T = any> {
  private static instance: LocalSearchManager;
  private config: LocalSearchConfig;
  private data: T[];
  private searchIndex: Map<string, T[]>;
  private searchTimeout: NodeJS.Timeout | null;
  
  static getInstance(): LocalSearchManager {
    if (!LocalSearchManager.instance) {
      LocalSearchManager.instance = new LocalSearchManager();
    }
    return LocalSearchManager.instance;
  }
  
  constructor() {
    this.config = {
      enableFuzzySearch: true,
      enableCaseSensitive: false,
      enableRegexSearch: false,
      maxResults: 100,
      searchDelay: 300,
      enableHighlighting: true,
      enableSorting: true,
      enableFiltering: true,
    };
    
    this.data = [];
    this.searchIndex = new Map();
    this.searchTimeout = null;
  }
  
  // Configurar busca local
  setConfig(config: Partial<LocalSearchConfig>) {
    this.config = { ...this.config, ...config };
  }
  
  // Inicializar busca local
  init(data: T[]) {
    this.data = data;
    this.buildSearchIndex();
  }
  
  // Construir índice de busca
  private buildSearchIndex() {
    this.searchIndex.clear();
    
    this.data.forEach((item, index) => {
      const searchableText = this.extractSearchableText(item);
      const words = this.tokenizeText(searchableText);
      
      words.forEach(word => {
        if (!this.searchIndex.has(word)) {
          this.searchIndex.set(word, []);
        }
        this.searchIndex.get(word)!.push(item);
      });
    });
  }
  
  // Extrair texto pesquisável
  private extractSearchableText(item: T): string {
    const text: string[] = [];
    
    if (typeof item === 'object' && item !== null) {
      Object.values(item).forEach(value => {
        if (typeof value === 'string') {
          text.push(value);
        } else if (typeof value === 'number') {
          text.push(value.toString());
        } else if (Array.isArray(value)) {
          value.forEach(v => {
            if (typeof v === 'string') {
              text.push(v);
            }
          });
        }
      });
    }
    
    return text.join(' ');
  }
  
  // Tokenizar texto
  private tokenizeText(text: string): string[] {
    return text
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 0);
  }
  
  // Buscar dados
  search(query: string, options: SearchOptions = {}): SearchResult<T>[] {
    if (!query.trim()) {
      return [];
    }
    
    const results: SearchResult<T>[] = [];
    const searchQuery = this.config.enableCaseSensitive ? query : query.toLowerCase();
    
    // Buscar por correspondência exata
    const exactMatches = this.searchExact(searchQuery, options);
    results.push(...exactMatches);
    
    // Buscar por correspondência parcial
    if (this.config.enableFuzzySearch) {
      const fuzzyMatches = this.searchFuzzy(searchQuery, options);
      results.push(...fuzzyMatches);
    }
    
    // Buscar por regex
    if (this.config.enableRegexSearch) {
      const regexMatches = this.searchRegex(searchQuery, options);
      results.push(...regexMatches);
    }
    
    // Remover duplicatas e ordenar por score
    const uniqueResults = this.removeDuplicates(results);
    const sortedResults = this.sortResults(uniqueResults, options);
    
    // Aplicar limite
    const limit = options.limit || this.config.maxResults;
    return sortedResults.slice(0, limit);
  }
  
  // Buscar correspondência exata
  private searchExact(query: string, options: SearchOptions): SearchResult<T>[] {
    const results: SearchResult<T>[] = [];
    const fields = options.fields || [];
    
    this.data.forEach(item => {
      if (typeof item === 'object' && item !== null) {
        const itemData = item as Record<string, any>;
        
        fields.forEach(field => {
          const value = itemData[field];
          if (typeof value === 'string' && value.includes(query)) {
            results.push({
              item,
              score: 1.0,
              highlights: [value],
              matchedFields: [field],
            });
          }
        });
      }
    });
    
    return results;
  }
  
  // Buscar correspondência fuzzy
  private searchFuzzy(query: string, options: SearchOptions): SearchResult<T>[] {
    const results: SearchResult<T>[] = [];
    const fields = options.fields || [];
    
    this.data.forEach(item => {
      if (typeof item === 'object' && item !== null) {
        const itemData = item as Record<string, any>;
        let maxScore = 0;
        const highlights: string[] = [];
        const matchedFields: string[] = [];
        
        fields.forEach(field => {
          const value = itemData[field];
          if (typeof value === 'string') {
            const score = this.calculateFuzzyScore(value, query);
            if (score > 0) {
              maxScore = Math.max(maxScore, score);
              highlights.push(value);
              matchedFields.push(field);
            }
          }
        });
        
        if (maxScore > 0) {
          results.push({
            item,
            score: maxScore,
            highlights,
            matchedFields,
          });
        }
      }
    });
    
    return results;
  }
  
  // Buscar por regex
  private searchRegex(query: string, options: SearchOptions): SearchResult<T>[] {
    const results: SearchResult<T>[] = [];
    const fields = options.fields || [];
    
    try {
      const regex = new RegExp(query, this.config.enableCaseSensitive ? 'g' : 'gi');
      
      this.data.forEach(item => {
        if (typeof item === 'object' && item !== null) {
          const itemData = item as Record<string, any>;
          const highlights: string[] = [];
          const matchedFields: string[] = [];
          
          fields.forEach(field => {
            const value = itemData[field];
            if (typeof value === 'string' && regex.test(value)) {
              highlights.push(value);
              matchedFields.push(field);
            }
          });
          
          if (highlights.length > 0) {
            results.push({
              item,
              score: 0.8,
              highlights,
              matchedFields,
            });
          }
        }
      });
    } catch (error) {
      console.error('Invalid regex pattern:', error);
    }
    
    return results;
  }
  
  // Calcular score fuzzy
  private calculateFuzzyScore(text: string, query: string): number {
    const textLower = text.toLowerCase();
    const queryLower = query.toLowerCase();
    
    if (textLower.includes(queryLower)) {
      return 0.9;
    }
    
    let score = 0;
    let queryIndex = 0;
    
    for (let i = 0; i < textLower.length && queryIndex < queryLower.length; i++) {
      if (textLower[i] === queryLower[queryIndex]) {
        score++;
        queryIndex++;
      }
    }
    
    return queryIndex === queryLower.length ? score / queryLower.length : 0;
  }
  
  // Remover duplicatas
  private removeDuplicates(results: SearchResult<T>[]): SearchResult<T>[] {
    const seen = new Set();
    return results.filter(result => {
      const key = JSON.stringify(result.item);
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }
  
  // Ordenar resultados
  private sortResults(results: SearchResult<T>[], options: SearchOptions): SearchResult<T>[] {
    if (!this.config.enableSorting) {
      return results;
    }
    
    const sortBy = options.sortBy;
    const sortOrder = options.sortOrder || 'desc';
    
    if (sortBy) {
      return results.sort((a, b) => {
        const aValue = this.getFieldValue(a.item, sortBy);
        const bValue = this.getFieldValue(b.item, sortBy);
        
        if (sortOrder === 'asc') {
          return aValue > bValue ? 1 : -1;
        } else {
          return aValue < bValue ? 1 : -1;
        }
      });
    }
    
    return results.sort((a, b) => b.score - a.score);
  }
  
  // Obter valor do campo
  private getFieldValue(item: T, field: string): any {
    if (typeof item === 'object' && item !== null) {
      const itemData = item as Record<string, any>;
      return itemData[field];
    }
    return null;
  }
  
  // Filtrar dados
  filter(filters: Record<string, any>): T[] {
    if (!this.config.enableFiltering) {
      return this.data;
    }
    
    return this.data.filter(item => {
      if (typeof item === 'object' && item !== null) {
        const itemData = item as Record<string, any>;
        
        return Object.entries(filters).every(([key, value]) => {
          const itemValue = itemData[key];
          
          if (Array.isArray(value)) {
            return value.includes(itemValue);
          }
          
          if (typeof value === 'object' && value !== null) {
            if (value.min !== undefined && value.max !== undefined) {
              return itemValue >= value.min && itemValue <= value.max;
            }
            if (value.min !== undefined) {
              return itemValue >= value.min;
            }
            if (value.max !== undefined) {
              return itemValue <= value.max;
            }
          }
          
          return itemValue === value;
        });
      }
      
      return false;
    });
  }
  
  // Obter dados
  getData(): T[] {
    return [...this.data];
  }
  
  // Atualizar dados
  updateData(data: T[]) {
    this.data = data;
    this.buildSearchIndex();
  }
  
  // Adicionar item
  addItem(item: T) {
    this.data.push(item);
    this.buildSearchIndex();
  }
  
  // Remover item
  removeItem(item: T) {
    const index = this.data.indexOf(item);
    if (index > -1) {
      this.data.splice(index, 1);
      this.buildSearchIndex();
    }
  }
  
  // Obter configuração
  getConfig(): LocalSearchConfig {
    return { ...this.config };
  }
}
```

### 2. Sistema de Busca em Tempo Real

**Responsabilidade:** Sistema de busca em tempo real.

**Implementação:**
```typescript
// src/search/realtimeSearch.ts
export interface RealtimeSearchConfig {
  enableDebouncing: boolean;
  debounceDelay: number;
  enableThrottling: boolean;
  throttleDelay: number;
  enableCaching: boolean;
  cacheSize: number;
  enablePrefetching: boolean;
  prefetchDelay: number;
}

export interface SearchCache {
  query: string;
  results: any[];
  timestamp: Date;
  ttl: number;
}

export class RealtimeSearchManager {
  private static instance: RealtimeSearchManager;
  private config: RealtimeSearchConfig;
  private searchCache: Map<string, SearchCache>;
  private searchTimeout: NodeJS.Timeout | null;
  private prefetchTimeout: NodeJS.Timeout | null;
  
  static getInstance(): RealtimeSearchManager {
    if (!RealtimeSearchManager.instance) {
      RealtimeSearchManager.instance = new RealtimeSearchManager();
    }
    return RealtimeSearchManager.instance;
  }
  
  constructor() {
    this.config = {
      enableDebouncing: true,
      debounceDelay: 300,
      enableThrottling: false,
      throttleDelay: 100,
      enableCaching: true,
      cacheSize: 100,
      enablePrefetching: true,
      prefetchDelay: 1000,
    };
    
    this.searchCache = new Map();
    this.searchTimeout = null;
    this.prefetchTimeout = null;
  }
  
  // Configurar busca em tempo real
  setConfig(config: Partial<RealtimeSearchConfig>) {
    this.config = { ...this.config, ...config };
  }
  
  // Inicializar busca em tempo real
  init() {
    this.setupCacheCleanup();
    this.setupPrefetching();
  }
  
  // Configurar limpeza de cache
  private setupCacheCleanup() {
    setInterval(() => {
      this.cleanupCache();
    }, 60000); // Limpar cache a cada minuto
  }
  
  // Configurar prefetching
  private setupPrefetching() {
    if (!this.config.enablePrefetching) return;
    
    this.prefetchTimeout = setInterval(() => {
      this.prefetchPopularQueries();
    }, this.config.prefetchDelay);
  }
  
  // Buscar em tempo real
  async searchRealtime(query: string, searchFunction: (query: string) => Promise<any[]>): Promise<any[]> {
    if (!query.trim()) {
      return [];
    }
    
    // Verificar cache
    if (this.config.enableCaching) {
      const cachedResult = this.getFromCache(query);
      if (cachedResult) {
        return cachedResult;
      }
    }
    
    // Debounce/throttle
    if (this.config.enableDebouncing) {
      return new Promise((resolve) => {
        if (this.searchTimeout) {
          clearTimeout(this.searchTimeout);
        }
        
        this.searchTimeout = setTimeout(async () => {
          const results = await searchFunction(query);
          this.setCache(query, results);
          resolve(results);
        }, this.config.debounceDelay);
      });
    }
    
    if (this.config.enableThrottling) {
      return new Promise((resolve) => {
        if (this.searchTimeout) {
          clearTimeout(this.searchTimeout);
        }
        
        this.searchTimeout = setTimeout(async () => {
          const results = await searchFunction(query);
          this.setCache(query, results);
          resolve(results);
        }, this.config.throttleDelay);
      });
    }
    
    // Busca imediata
    const results = await searchFunction(query);
    this.setCache(query, results);
    return results;
  }
  
  // Obter do cache
  private getFromCache(query: string): any[] | null {
    const cache = this.searchCache.get(query);
    if (!cache) return null;
    
    const now = new Date();
    if (now.getTime() - cache.timestamp.getTime() > cache.ttl) {
      this.searchCache.delete(query);
      return null;
    }
    
    return cache.results;
  }
  
  // Definir cache
  private setCache(query: string, results: any[]) {
    if (!this.config.enableCaching) return;
    
    // Limitar tamanho do cache
    if (this.searchCache.size >= this.config.cacheSize) {
      const oldestKey = this.searchCache.keys().next().value;
      this.searchCache.delete(oldestKey);
    }
    
    this.searchCache.set(query, {
      query,
      results,
      timestamp: new Date(),
      ttl: 300000, // 5 minutos
    });
  }
  
  // Limpar cache
  private cleanupCache() {
    const now = new Date();
    for (const [key, cache] of this.searchCache.entries()) {
      if (now.getTime() - cache.timestamp.getTime() > cache.ttl) {
        this.searchCache.delete(key);
      }
    }
  }
  
  // Prefetch queries populares
  private async prefetchPopularQueries() {
    // Implementar lógica de prefetch baseada em queries populares
    const popularQueries = this.getPopularQueries();
    
    for (const query of popularQueries) {
      if (!this.getFromCache(query)) {
        // Prefetch query
        this.prefetchQuery(query);
      }
    }
  }
  
  // Obter queries populares
  private getPopularQueries(): string[] {
    // Implementar lógica para obter queries populares
    return [];
  }
  
  // Prefetch query
  private async prefetchQuery(query: string) {
    // Implementar lógica de prefetch
  }
  
  // Limpar cache
  clearCache() {
    this.searchCache.clear();
  }
  
  // Obter estatísticas do cache
  getCacheStats() {
    return {
      size: this.searchCache.size,
      maxSize: this.config.cacheSize,
      hitRate: this.calculateHitRate(),
    };
  }
  
  // Calcular taxa de acerto
  private calculateHitRate(): number {
    // Implementar cálculo de taxa de acerto
    return 0;
  }
  
  // Obter configuração
  getConfig(): RealtimeSearchConfig {
    return { ...this.config };
  }
}
```

## Componentes de Busca

### 1. Componente de Busca

**Responsabilidade:** Componente principal de busca.

**Implementação:**
```typescript
// src/components/search/SearchProvider.tsx
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { LocalSearchManager } from '../../search/localSearch';
import { RealtimeSearchManager } from '../../search/realtimeSearch';

interface SearchContextType {
  localSearch: LocalSearchManager;
  realtimeSearch: RealtimeSearchManager;
  isSearchEnabled: boolean;
  enableSearch: () => void;
  disableSearch: () => void;
}

const SearchContext = createContext<SearchContextType | null>(null);

interface SearchProviderProps {
  children: ReactNode;
}

export const SearchProvider: React.FC<SearchProviderProps> = ({ children }) => {
  const [isSearchEnabled, setIsSearchEnabled] = useState(false);
  
  const localSearch = LocalSearchManager.getInstance();
  const realtimeSearch = RealtimeSearchManager.getInstance();
  
  useEffect(() => {
    enableSearch();
    
    return () => {
      disableSearch();
    };
  }, []);
  
  const enableSearch = () => {
    setIsSearchEnabled(true);
    realtimeSearch.init();
  };
  
  const disableSearch = () => {
    setIsSearchEnabled(false);
  };
  
  return (
    <SearchContext.Provider value={{
      localSearch,
      realtimeSearch,
      isSearchEnabled,
      enableSearch,
      disableSearch,
    }}>
      {children}
    </SearchContext.Provider>
  );
};

export const useSearch = () => {
  const context = useContext(SearchContext);
  if (!context) {
    throw new Error('useSearch must be used within SearchProvider');
  }
  return context;
};
```

### 2. Hook de Busca

**Responsabilidade:** Hook para gerenciar busca.

**Implementação:**
```typescript
// src/hooks/useSearch.ts
import { useCallback, useState } from 'react';
import { useSearch } from '../components/search/SearchProvider';

export const useSearch = () => {
  const { localSearch, realtimeSearch, isSearchEnabled } = useSearch();
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  
  // Buscar dados
  const search = useCallback((query: string, options: any = {}) => {
    if (!isSearchEnabled) return;
    
    setIsSearching(true);
    const results = localSearch.search(query, options);
    setSearchResults(results);
    setIsSearching(false);
  }, [localSearch, isSearchEnabled]);
  
  // Buscar em tempo real
  const searchRealtime = useCallback(async (query: string, searchFunction: (query: string) => Promise<any[]>) => {
    if (!isSearchEnabled) return;
    
    setIsSearching(true);
    const results = await realtimeSearch.searchRealtime(query, searchFunction);
    setSearchResults(results);
    setIsSearching(false);
  }, [realtimeSearch, isSearchEnabled]);
  
  // Filtrar dados
  const filter = useCallback((filters: Record<string, any>) => {
    if (!isSearchEnabled) return;
    
    const results = localSearch.filter(filters);
    setSearchResults(results);
  }, [localSearch, isSearchEnabled]);
  
  // Obter resultados
  const getResults = useCallback(() => {
    return searchResults;
  }, [searchResults]);
  
  // Limpar resultados
  const clearResults = useCallback(() => {
    setSearchResults([]);
  }, []);
  
  // Obter estatísticas do cache
  const getCacheStats = useCallback(() => {
    return realtimeSearch.getCacheStats();
  }, [realtimeSearch]);
  
  // Limpar cache
  const clearCache = useCallback(() => {
    realtimeSearch.clearCache();
  }, [realtimeSearch]);
  
  return {
    isSearchEnabled,
    searchResults,
    isSearching,
    search,
    searchRealtime,
    filter,
    getResults,
    clearResults,
    getCacheStats,
    clearCache,
  };
};
```

## Configuração de Busca

### 1. Configuração Inicial

**Responsabilidade:** Configuração inicial do sistema de busca.

**Implementação:**
```typescript
// src/search/index.ts
import { LocalSearchManager } from './localSearch';
import { RealtimeSearchManager } from './realtimeSearch';

export const initSearch = () => {
  const localSearch = LocalSearchManager.getInstance();
  const realtimeSearch = RealtimeSearchManager.getInstance();
  
  // Inicializar busca em tempo real
  realtimeSearch.init();
  
  return {
    localSearch,
    realtimeSearch,
  };
};

export { LocalSearchManager, RealtimeSearchManager };
```

## Troubleshooting

### 1. Problemas Comuns

**Busca não funciona:**
- Verificar configuração
- Verificar dados
- Verificar índices

**Performance lenta:**
- Verificar configuração
- Verificar tamanho dos dados
- Verificar índices

**Cache não funciona:**
- Verificar configuração
- Verificar TTL
- Verificar tamanho

### 2. Soluções

**Debug de Busca:**
```typescript
// Debug de busca
const debugSearch = () => {
  const localSearch = LocalSearchManager.getInstance();
  const realtimeSearch = RealtimeSearchManager.getInstance();
  
  console.log('Local Search Config:', localSearch.getConfig());
  console.log('Local Search Data:', localSearch.getData());
  console.log('Realtime Search Config:', realtimeSearch.getConfig());
  console.log('Cache Stats:', realtimeSearch.getCacheStats());
};
```

## Próximos Passos

### 1. Melhorias Planejadas
- Implementação de busca semântica
- Adição de mais algoritmos de busca
- Implementação de busca por voz
- Otimização de performance

### 2. Novas Funcionalidades
- Busca para PWA
- Busca para mobile
- Busca para desktop
- Análise de busca

### 3. Integração
- Integração com ferramentas de busca
- Integração com sistemas de indexação
- Integração com sistemas de análise
- Integração com sistemas de relatórios