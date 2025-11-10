# Frontend - Config

## Visão Geral

A configuração do frontend define as configurações da aplicação, variáveis de ambiente, temas, e outras configurações que controlam o comportamento da aplicação. Ela é organizada de forma modular e permite fácil customização e manutenção.

## Estrutura de Configuração

### 1. Variáveis de Ambiente (`.env`)

**Responsabilidade:** Configurações específicas do ambiente de execução.

**Arquivos:**
- `.env` - Configurações padrão
- `.env.local` - Configurações locais (não versionado)
- `.env.development` - Configurações de desenvolvimento
- `.env.production` - Configurações de produção

**Variáveis:**
```bash
# API Configuration
VITE_API_URL=http://localhost:3000/api
VITE_API_TIMEOUT=10000

# App Configuration
VITE_APP_NAME=Sistema de Vistorias
VITE_APP_VERSION=1.0.0
VITE_APP_DESCRIPTION=Sistema de gerenciamento de vistorias técnicas

# Environment
VITE_NODE_ENV=development
VITE_DEBUG=true

# External Services
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
VITE_SENTRY_DSN=your_sentry_dsn

# Features Flags
VITE_ENABLE_NOTIFICATIONS=true
VITE_ENABLE_OFFLINE_MODE=false
VITE_ENABLE_ANALYTICS=false

# Limits
VITE_MAX_FILE_SIZE=5242880
VITE_MAX_PHOTOS_PER_VISTORIA=20
VITE_MAX_DOCUMENTS_PER_PROCESS=10
```

### 2. Configuração da Aplicação (`src/config/app.ts`)

**Responsabilidade:** Configurações centralizadas da aplicação.

**Implementação:**
```typescript
export const appConfig = {
  name: import.meta.env.VITE_APP_NAME || 'Sistema de Vistorias',
  version: import.meta.env.VITE_APP_VERSION || '1.0.0',
  description: import.meta.env.VITE_APP_DESCRIPTION || 'Sistema de gerenciamento de vistorias técnicas',
  environment: import.meta.env.VITE_NODE_ENV || 'development',
  debug: import.meta.env.VITE_DEBUG === 'true',
  
  api: {
    baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
    timeout: parseInt(import.meta.env.VITE_API_TIMEOUT || '10000'),
  },
  
  features: {
    enableNotifications: import.meta.env.VITE_ENABLE_NOTIFICATIONS === 'true',
    enableOfflineMode: import.meta.env.VITE_ENABLE_OFFLINE_MODE === 'true',
    enableAnalytics: import.meta.env.VITE_ENABLE_ANALYTICS === 'true',
  },
  
  limits: {
    maxFileSize: parseInt(import.meta.env.VITE_MAX_FILE_SIZE || '5242880'),
    maxPhotosPerVistoria: parseInt(import.meta.env.VITE_MAX_PHOTOS_PER_VISTORIA || '20'),
    maxDocumentsPerProcess: parseInt(import.meta.env.VITE_MAX_DOCUMENTS_PER_PROCESS || '10'),
  },
  
  external: {
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    sentryDsn: import.meta.env.VITE_SENTRY_DSN,
  },
} as const;
```

### 3. Configuração de Tema (`src/config/theme.ts`)

**Responsabilidade:** Configurações de tema e estilos da aplicação.

**Implementação:**
```typescript
export const themeConfig = {
  colors: {
    primary: {
      50: '#eff6ff',
      100: '#dbeafe',
      200: '#bfdbfe',
      300: '#93c5fd',
      400: '#60a5fa',
      500: '#3b82f6',
      600: '#2563eb',
      700: '#1d4ed8',
      800: '#1e40af',
      900: '#1e3a8a',
    },
    secondary: {
      50: '#f8fafc',
      100: '#f1f5f9',
      200: '#e2e8f0',
      300: '#cbd5e1',
      400: '#94a3b8',
      500: '#64748b',
      600: '#475569',
      700: '#334155',
      800: '#1e293b',
      900: '#0f172a',
    },
    success: {
      50: '#f0fdf4',
      100: '#dcfce7',
      200: '#bbf7d0',
      300: '#86efac',
      400: '#4ade80',
      500: '#22c55e',
      600: '#16a34a',
      700: '#15803d',
      800: '#166534',
      900: '#14532d',
    },
    warning: {
      50: '#fffbeb',
      100: '#fef3c7',
      200: '#fde68a',
      300: '#fcd34d',
      400: '#fbbf24',
      500: '#f59e0b',
      600: '#d97706',
      700: '#b45309',
      800: '#92400e',
      900: '#78350f',
    },
    error: {
      50: '#fef2f2',
      100: '#fee2e2',
      200: '#fecaca',
      300: '#fca5a5',
      400: '#f87171',
      500: '#ef4444',
      600: '#dc2626',
      700: '#b91c1c',
      800: '#991b1b',
      900: '#7f1d1d',
    },
  },
  
  typography: {
    fontFamily: {
      sans: ['Inter', 'system-ui', 'sans-serif'],
      serif: ['Georgia', 'serif'],
      mono: ['Fira Code', 'monospace'],
    },
    fontSize: {
      xs: '0.75rem',
      sm: '0.875rem',
      base: '1rem',
      lg: '1.125rem',
      xl: '1.25rem',
      '2xl': '1.5rem',
      '3xl': '1.875rem',
      '4xl': '2.25rem',
      '5xl': '3rem',
    },
    fontWeight: {
      light: '300',
      normal: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
    },
  },
  
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    '2xl': '3rem',
    '3xl': '4rem',
    '4xl': '6rem',
  },
  
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },
  
  borderRadius: {
    none: '0',
    sm: '0.125rem',
    base: '0.25rem',
    md: '0.375rem',
    lg: '0.5rem',
    xl: '0.75rem',
    '2xl': '1rem',
    full: '9999px',
  },
  
  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    base: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
  },
} as const;
```

### 4. Configuração de Rotas (`src/config/routes.ts`)

**Responsabilidade:** Configuração de rotas e navegação da aplicação.

**Implementação:**
```typescript
export const routesConfig = {
  public: [
    { path: '/login', name: 'Login', component: 'LoginPage' },
    { path: '/register', name: 'Register', component: 'RegisterPage' },
  ],
  
  protected: [
    { path: '/', name: 'Dashboard', component: 'DashboardPage', roles: ['admin', 'user'] },
    { path: '/vistorias', name: 'Vistorias', component: 'VistoriasPage', roles: ['admin', 'user'] },
    { path: '/vistorias/:id', name: 'Vistoria Detail', component: 'VistoriaDetailPage', roles: ['admin', 'user'] },
    { path: '/responsaveis', name: 'Responsáveis', component: 'ResponsaveisPage', roles: ['admin'] },
    { path: '/relatorios', name: 'Relatórios', component: 'RelatoriosPage', roles: ['admin'] },
  ],
  
  redirects: [
    { from: '/dashboard', to: '/' },
    { from: '/home', to: '/' },
  ],
  
  fallback: '/login',
} as const;
```

### 5. Configuração de Validação (`src/config/validation.ts`)

**Responsabilidade:** Configurações de validação e schemas.

**Implementação:**
```typescript
export const validationConfig = {
  rules: {
    email: {
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: 'Email inválido',
    },
    phone: {
      pattern: /^\(\d{2}\)\s\d{4,5}-\d{4}$/,
      message: 'Telefone inválido',
    },
    cpf: {
      pattern: /^\d{3}\.\d{3}\.\d{3}-\d{2}$/,
      message: 'CPF inválido',
    },
    crea: {
      pattern: /^\d{6,10}$/,
      message: 'CREA inválido',
    },
    password: {
      minLength: 8,
      pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
      message: 'Senha deve ter pelo menos 8 caracteres, incluindo maiúscula, minúscula, número e símbolo',
    },
  },
  
  messages: {
    required: 'Este campo é obrigatório',
    minLength: 'Mínimo de {min} caracteres',
    maxLength: 'Máximo de {max} caracteres',
    min: 'Valor mínimo: {min}',
    max: 'Valor máximo: {max}',
    pattern: 'Formato inválido',
    email: 'Email inválido',
    phone: 'Telefone inválido',
    cpf: 'CPF inválido',
    crea: 'CREA inválido',
    password: 'Senha inválida',
  },
} as const;
```

### 6. Configuração de API (`src/config/api.ts`)

**Responsabilidade:** Configurações específicas da API.

**Implementação:**
```typescript
export const apiConfig = {
  baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: parseInt(import.meta.env.VITE_API_TIMEOUT || '10000'),
  
  endpoints: {
    auth: {
      login: '/auth/login',
      logout: '/auth/logout',
      register: '/auth/register',
      me: '/auth/me',
      refresh: '/auth/refresh',
    },
    vistorias: {
      list: '/vistorias',
      detail: '/vistorias/:id',
      create: '/vistorias',
      update: '/vistorias/:id',
      delete: '/vistorias/:id',
      photos: '/vistorias/:id/photos',
      checklist: '/vistorias/:id/checklist',
    },
    pscip: {
      list: '/pscip',
      detail: '/pscip/:id',
      create: '/pscip',
      update: '/pscip/:id',
      delete: '/pscip/:id',
      documents: '/pscip/:id/documents',
    },
    responsaveis: {
      list: '/responsaveis',
      detail: '/responsaveis/:id',
      create: '/responsaveis',
      update: '/responsaveis/:id',
      delete: '/responsaveis/:id',
      search: '/responsaveis/search',
    },
    checklist: {
      list: '/checklist',
      detail: '/checklist/:id',
      create: '/checklist',
      update: '/checklist/:id',
      delete: '/checklist/:id',
      templates: '/checklist/templates',
    },
  },
  
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  
  retry: {
    attempts: 3,
    delay: 1000,
    backoff: 2,
  },
} as const;
```

## Padrões de Implementação

### 1. Estrutura de Arquivos
```
src/config/
├── index.ts          # Exports principais
├── app.ts            # Configuração da aplicação
├── theme.ts          # Configuração de tema
├── routes.ts         # Configuração de rotas
├── validation.ts     # Configuração de validação
├── api.ts            # Configuração da API
└── constants.ts      # Constantes da aplicação
```

### 2. Convenções
- Configurações imutáveis com `as const`
- Validação de variáveis de ambiente
- Valores padrão apropriados
- Documentação clara

### 3. Tipagem
- Tipos TypeScript para todas as configurações
- Validação de tipos em runtime
- IntelliSense completo
- Prevenção de erros

## Uso nas Aplicações

### 1. Importação de Configurações
```typescript
import { appConfig } from '../config/app';
import { themeConfig } from '../config/theme';
import { apiConfig } from '../config/api';
```

### 2. Uso em Componentes
```typescript
const MyComponent = () => {
  const maxFileSize = appConfig.limits.maxFileSize;
  const primaryColor = themeConfig.colors.primary[500];
  
  return (
    <div style={{ color: primaryColor }}>
      {/* Componente */}
    </div>
  );
};
```

### 3. Uso em Services
```typescript
import { apiConfig } from '../config/api';

export const apiService = {
  baseURL: apiConfig.baseUrl,
  timeout: apiConfig.timeout,
  // ...
};
```

## Extensibilidade

### 1. Novas Configurações
- Estrutura modular para adição de novas configurações
- Fácil extensão de funcionalidades
- Reutilização de padrões
- Consistência na estrutura

### 2. Configurações Customizadas
- Implementação de configurações específicas
- Integração com sistemas externos
- Personalização de comportamento
- Extensão de funcionalidades

## Troubleshooting

### 1. Problemas Comuns
- Variáveis de ambiente não carregadas
- Configurações incorretas
- Problemas de tipagem
- Conflitos de configuração

### 2. Soluções
- Verificação de arquivos .env
- Validação de configurações
- Debugging de tipos
- Revisão de configurações

## Próximos Passos

### 1. Melhorias Planejadas
- Implementação de configuração dinâmica
- Adição de validação de configurações
- Implementação de hot reload
- Otimização de performance

### 2. Novas Configurações
- Configuração de temas dinâmicos
- Configuração de plugins
- Configuração de cache
- Configuração de monitoramento

### 3. Integração
- Integração com sistemas de configuração
- Integração com serviços de terceiros
- Integração com sistemas de monitoramento
- Integração com sistemas de analytics
