# Frontend - Utils

## Visão Geral

As funções utilitárias fornecem funcionalidades auxiliares e helpers para a aplicação frontend. Elas encapsulam lógica comum, formatação de dados, validações e outras operações que podem ser reutilizadas em diferentes partes da aplicação.

## Estrutura de Utils

### 1. Formatação de Dados

#### 1.1. Formatação de Datas
**Responsabilidade:** Formatação e manipulação de datas.

**Funções:**
```typescript
// Formatação de data para exibição
export const formatDate = (date: Date | string): string => {
  const d = new Date(date);
  return d.toLocaleDateString('pt-BR');
};

// Formatação de data e hora
export const formatDateTime = (date: Date | string): string => {
  const d = new Date(date);
  return d.toLocaleString('pt-BR');
};

// Formatação de data relativa
export const formatRelativeDate = (date: Date | string): string => {
  const d = new Date(date);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  if (days === 0) return 'Hoje';
  if (days === 1) return 'Ontem';
  if (days < 7) return `${days} dias atrás`;
  
  return formatDate(date);
};

// Validação de data
export const isValidDate = (date: any): boolean => {
  return date instanceof Date && !isNaN(date.getTime());
};
```

#### 1.2. Formatação de Números
**Responsabilidade:** Formatação de números e valores monetários.

**Funções:**
```typescript
// Formatação de número com separadores
export const formatNumber = (num: number): string => {
  return num.toLocaleString('pt-BR');
};

// Formatação de área em metros quadrados
export const formatArea = (area: number): string => {
  return `${formatNumber(area)} m²`;
};

// Formatação de telefone
export const formatPhone = (phone: string): string => {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 11) {
    return cleaned.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  }
  if (cleaned.length === 10) {
    return cleaned.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
  }
  return phone;
};

// Formatação de CPF/CNPJ
export const formatDocument = (document: string): string => {
  const cleaned = document.replace(/\D/g, '');
  
  if (cleaned.length === 11) {
    return cleaned.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }
  if (cleaned.length === 14) {
    return cleaned.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
  }
  
  return document;
};
```

### 2. Validações

#### 2.1. Validação de Formulários
**Responsabilidade:** Validação de dados de formulários.

**Funções:**
```typescript
// Validação de email
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validação de telefone
export const isValidPhone = (phone: string): boolean => {
  const cleaned = phone.replace(/\D/g, '');
  return cleaned.length === 10 || cleaned.length === 11;
};

// Validação de CPF
export const isValidCPF = (cpf: string): boolean => {
  const cleaned = cpf.replace(/\D/g, '');
  
  if (cleaned.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(cleaned)) return false;
  
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(cleaned.charAt(i)) * (10 - i);
  }
  let remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(cleaned.charAt(9))) return false;
  
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(cleaned.charAt(i)) * (11 - i);
  }
  remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(cleaned.charAt(10))) return false;
  
  return true;
};

// Validação de CREA
export const isValidCREA = (crea: string): boolean => {
  const cleaned = crea.replace(/\D/g, '');
  return cleaned.length >= 6 && cleaned.length <= 10;
};
```

#### 2.2. Validação de Arquivos
**Responsabilidade:** Validação de uploads e arquivos.

**Funções:**
```typescript
// Validação de tipo de arquivo
export const isValidFileType = (file: File, allowedTypes: string[]): boolean => {
  return allowedTypes.includes(file.type);
};

// Validação de tamanho de arquivo
export const isValidFileSize = (file: File, maxSizeMB: number): boolean => {
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  return file.size <= maxSizeBytes;
};

// Validação de imagem
export const isValidImage = (file: File): boolean => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
  return isValidFileType(file, allowedTypes) && isValidFileSize(file, 5);
};
```

### 3. Manipulação de Strings

#### 3.1. Transformação de Texto
**Responsabilidade:** Transformação e manipulação de strings.

**Funções:**
```typescript
// Capitalização de texto
export const capitalize = (text: string): string => {
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
};

// Capitalização de cada palavra
export const capitalizeWords = (text: string): string => {
  return text.split(' ').map(word => capitalize(word)).join(' ');
};

// Remoção de acentos
export const removeAccents = (text: string): string => {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
};

// Geração de slug
export const generateSlug = (text: string): string => {
  return removeAccents(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
};

// Truncamento de texto
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};
```

#### 3.2. Busca e Filtros
**Responsabilidade:** Funcionalidades de busca e filtro.

**Funções:**
```typescript
// Busca em texto
export const searchInText = (text: string, query: string): boolean => {
  const normalizedText = removeAccents(text.toLowerCase());
  const normalizedQuery = removeAccents(query.toLowerCase());
  return normalizedText.includes(normalizedQuery);
};

// Filtro de array por texto
export const filterByText = <T>(
  items: T[],
  query: string,
  getText: (item: T) => string
): T[] => {
  if (!query.trim()) return items;
  
  return items.filter(item => {
    const text = getText(item);
    return searchInText(text, query);
  });
};

// Ordenação de array
export const sortBy = <T>(
  items: T[],
  key: keyof T,
  direction: 'asc' | 'desc' = 'asc'
): T[] => {
  return [...items].sort((a, b) => {
    const aVal = a[key];
    const bVal = b[key];
    
    if (aVal < bVal) return direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return direction === 'asc' ? 1 : -1;
    return 0;
  });
};
```

### 4. Manipulação de URLs e Navegação

#### 4.1. URLs e Parâmetros
**Responsabilidade:** Manipulação de URLs e parâmetros de rota.

**Funções:**
```typescript
// Construção de URL com parâmetros
export const buildUrl = (baseUrl: string, params: Record<string, any>): string => {
  const url = new URL(baseUrl, window.location.origin);
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== null && value !== undefined) {
      url.searchParams.set(key, String(value));
    }
  });
  
  return url.toString();
};

// Extração de parâmetros da URL
export const getUrlParams = (): Record<string, string> => {
  const params = new URLSearchParams(window.location.search);
  const result: Record<string, string> = {};
  
  params.forEach((value, key) => {
    result[key] = value;
  });
  
  return result;
};

// Atualização de parâmetros da URL
export const updateUrlParams = (params: Record<string, any>): void => {
  const url = new URL(window.location.href);
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== null && value !== undefined) {
      url.searchParams.set(key, String(value));
    } else {
      url.searchParams.delete(key);
    }
  });
  
  window.history.replaceState({}, '', url.toString());
};
```

### 5. Manipulação de Arquivos

#### 5.1. Upload e Download
**Responsabilidade:** Funcionalidades de upload e download de arquivos.

**Funções:**
```typescript
// Conversão de arquivo para base64
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};

// Download de arquivo
export const downloadFile = (url: string, filename: string): void => {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// Redimensionamento de imagem
export const resizeImage = (
  file: File,
  maxWidth: number,
  maxHeight: number,
  quality: number = 0.8
): Promise<File> => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      let { width, height } = img;
      
      if (width > height) {
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = (width * maxHeight) / height;
          height = maxHeight;
        }
      }
      
      canvas.width = width;
      canvas.height = height;
      
      ctx?.drawImage(img, 0, 0, width, height);
      
      canvas.toBlob((blob) => {
        if (blob) {
          const resizedFile = new File([blob], file.name, {
            type: file.type,
            lastModified: Date.now(),
          });
          resolve(resizedFile);
        }
      }, file.type, quality);
    };
    
    img.src = URL.createObjectURL(file);
  });
};
```

### 6. Utilitários de Performance

#### 6.1. Debounce e Throttle
**Responsabilidade:** Controle de frequência de execução de funções.

**Funções:**
```typescript
// Debounce
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  let timeoutId: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

// Throttle
export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  let lastCall = 0;
  
  return (...args: Parameters<T>) => {
    const now = Date.now();
    if (now - lastCall >= delay) {
      lastCall = now;
      func(...args);
    }
  };
};
```

#### 6.2. Cache e Memoização
**Responsabilidade:** Cache de resultados e memoização.

**Funções:**
```typescript
// Cache simples
export const createCache = <K, V>() => {
  const cache = new Map<K, V>();
  
  return {
    get: (key: K): V | undefined => cache.get(key),
    set: (key: K, value: V): void => cache.set(key, value),
    has: (key: K): boolean => cache.has(key),
    delete: (key: K): boolean => cache.delete(key),
    clear: (): void => cache.clear(),
  };
};

// Memoização
export const memoize = <T extends (...args: any[]) => any>(
  func: T
): T => {
  const cache = new Map();
  
  return ((...args: Parameters<T>) => {
    const key = JSON.stringify(args);
    
    if (cache.has(key)) {
      return cache.get(key);
    }
    
    const result = func(...args);
    cache.set(key, result);
    return result;
  }) as T;
};
```

## Padrões de Implementação

### 1. Estrutura de Arquivos
```
src/utils/
├── index.ts           # Exports principais
├── formatters.ts      # Formatação de dados
├── validators.ts      # Validações
├── strings.ts         # Manipulação de strings
├── urls.ts           # URLs e navegação
├── files.ts          # Manipulação de arquivos
└── performance.ts    # Utilitários de performance
```

### 2. Convenções
- Funções puras quando possível
- Tratamento de erros adequado
- Documentação JSDoc
- Testes unitários

### 3. Reutilização
- Funções genéricas e flexíveis
- Parâmetros opcionais
- Valores padrão apropriados
- Interface consistente

## Extensibilidade

### 1. Novos Utilitários
- Estrutura modular
- Fácil adição de funcionalidades
- Reutilização de código
- Padrões consistentes

### 2. Funcionalidades Customizadas
- Implementação de utilitários específicos
- Integração com sistemas externos
- Personalização de comportamento
- Extensão de funcionalidades

## Troubleshooting

### 1. Problemas Comuns
- Erros de validação
- Problemas de formatação
- Erros de manipulação de arquivos
- Problemas de performance

### 2. Soluções
- Verificação de tipos
- Testes de validação
- Debugging de funções
- Análise de performance

## Próximos Passos

### 1. Melhorias Planejadas
- Implementação de testes unitários
- Adição de mais utilitários
- Implementação de cache avançado
- Otimização de performance

### 2. Novos Utilitários
- Utilitários para gráficos
- Utilitários para relatórios
- Utilitários para notificações
- Utilitários para auditoria

### 3. Integração
- Integração com bibliotecas externas
- Integração com serviços de terceiros
- Integração com sistemas de monitoramento
- Integração com sistemas de analytics
