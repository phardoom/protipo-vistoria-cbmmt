# Frontend - Build

## Visão Geral

O processo de build do frontend é responsável por compilar, otimizar e empacotar a aplicação React para produção. Ele utiliza Vite como bundler principal e implementa otimizações avançadas para performance e tamanho do bundle.

## Configuração de Build

### 1. Vite Configuration (`vite.config.ts`)

**Responsabilidade:** Configuração principal do Vite para build e desenvolvimento.

**Implementação:**
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [
    react({
      jsxRuntime: 'automatic',
      jsxImportSource: '@emotion/react',
    }),
  ],
  
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
      '@components': resolve(__dirname, './src/components'),
      '@pages': resolve(__dirname, './src/pages'),
      '@hooks': resolve(__dirname, './src/hooks'),
      '@services': resolve(__dirname, './src/services'),
      '@utils': resolve(__dirname, './src/utils'),
      '@types': resolve(__dirname, './src/types'),
      '@config': resolve(__dirname, './src/config'),
    },
  },
  
  build: {
    outDir: 'dist',
    sourcemap: true,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          router: ['react-router-dom'],
          ui: ['@headlessui/react', '@heroicons/react'],
          utils: ['date-fns', 'lodash-es'],
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
  
  server: {
    port: 3000,
    open: true,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
  
  preview: {
    port: 4173,
    open: true,
  },
});
```

### 2. TypeScript Configuration (`tsconfig.json`)

**Responsabilidade:** Configuração do TypeScript para compilação e type checking.

**Implementação:**
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@components/*": ["./src/components/*"],
      "@pages/*": ["./src/pages/*"],
      "@hooks/*": ["./src/hooks/*"],
      "@services/*": ["./src/services/*"],
      "@utils/*": ["./src/utils/*"],
      "@types/*": ["./src/types/*"],
      "@config/*": ["./src/config/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

### 3. Tailwind Configuration (`tailwind.config.js`)

**Responsabilidade:** Configuração do Tailwind CSS para estilos e temas.

**Implementação:**
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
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
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
};
```

## Scripts de Build

### 1. Package.json Scripts

**Responsabilidade:** Scripts para diferentes tipos de build e desenvolvimento.

**Implementação:**
```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "build:dev": "tsc && vite build --mode development",
    "build:staging": "tsc && vite build --mode staging",
    "build:production": "tsc && vite build --mode production",
    "preview": "vite preview",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "lint:fix": "eslint . --ext ts,tsx --fix",
    "type-check": "tsc --noEmit",
    "test": "vitest",
    "test:coverage": "vitest --coverage",
    "analyze": "npm run build && npx vite-bundle-analyzer dist/assets/*.js"
  }
}
```

### 2. Build Scripts Customizados

**Responsabilidade:** Scripts personalizados para build e deploy.

**Implementação:**
```bash
#!/bin/bash
# scripts/build.sh

set -e

echo "🚀 Starting build process..."

# Limpar build anterior
echo "🧹 Cleaning previous build..."
rm -rf dist

# Verificar tipos
echo "🔍 Type checking..."
npm run type-check

# Linting
echo "🔍 Linting..."
npm run lint

# Build
echo "🏗️ Building..."
npm run build

# Verificar tamanho do bundle
echo "📊 Bundle size analysis..."
npm run analyze

echo "✅ Build completed successfully!"
```

## Otimizações de Build

### 1. Code Splitting

**Responsabilidade:** Divisão do código em chunks menores para melhor performance.

**Implementação:**
```typescript
// Lazy loading de páginas
const DashboardPage = lazy(() => import('../pages/DashboardPage'));
const VistoriasPage = lazy(() => import('../pages/VistoriasPage'));
const LoginPage = lazy(() => import('../pages/LoginPage'));

// Lazy loading de componentes
const PhotoGallery = lazy(() => import('../components/molecules/PhotoGallery'));
const ChecklistStep = lazy(() => import('../components/molecules/ChecklistStep'));
```

### 2. Tree Shaking

**Responsabilidade:** Remoção de código não utilizado para reduzir o tamanho do bundle.

**Implementação:**
```typescript
// Importações específicas
import { formatDate, formatPhone } from '../utils/formatters';
import { Button, Input } from '../components/atoms';

// Evitar importações de módulos inteiros
// ❌ import * as utils from '../utils';
// ✅ import { specificFunction } from '../utils';
```

### 3. Asset Optimization

**Responsabilidade:** Otimização de assets estáticos.

**Implementação:**
```typescript
// Configuração de assets no Vite
export default defineConfig({
  build: {
    assetsInlineLimit: 4096, // Inline assets menores que 4KB
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name.split('.');
          const ext = info[info.length - 1];
          if (/\.(css)$/.test(assetInfo.name)) {
            return `css/[name]-[hash].${ext}`;
          }
          if (/\.(png|jpe?g|svg|gif|tiff|bmp|ico)$/i.test(assetInfo.name)) {
            return `images/[name]-[hash].${ext}`;
          }
          return `assets/[name]-[hash].${ext}`;
        },
      },
    },
  },
});
```

## Configuração de Ambientes

### 1. Environment Variables

**Responsabilidade:** Configurações específicas por ambiente.

**Arquivos:**
```bash
# .env.development
VITE_API_URL=http://localhost:3000/api
VITE_DEBUG=true
VITE_ENABLE_DEVTOOLS=true

# .env.staging
VITE_API_URL=https://staging-api.example.com/api
VITE_DEBUG=false
VITE_ENABLE_DEVTOOLS=false

# .env.production
VITE_API_URL=https://api.example.com/api
VITE_DEBUG=false
VITE_ENABLE_DEVTOOLS=false
```

### 2. Build Modes

**Responsabilidade:** Diferentes modos de build para diferentes ambientes.

**Implementação:**
```typescript
// vite.config.ts
export default defineConfig(({ mode }) => {
  const isProduction = mode === 'production';
  const isDevelopment = mode === 'development';
  
  return {
    build: {
      minify: isProduction ? 'terser' : false,
      sourcemap: isDevelopment,
      rollupOptions: {
        output: {
          manualChunks: isProduction ? {
            vendor: ['react', 'react-dom'],
            router: ['react-router-dom'],
          } : undefined,
        },
      },
    },
  };
});
```

## Deploy e Distribuição

### 1. Build para Produção

**Responsabilidade:** Processo de build otimizado para produção.

**Comando:**
```bash
npm run build:production
```

**Resultado:**
- Bundle otimizado e minificado
- Assets comprimidos
- Source maps para debugging
- Chunks otimizados para cache

### 2. Deploy para CDN

**Responsabilidade:** Configuração para deploy em CDN.

**Implementação:**
```typescript
// vite.config.ts
export default defineConfig({
  base: 'https://cdn.example.com/app/',
  build: {
    rollupOptions: {
      output: {
        chunkFileNames: 'js/[name]-[hash].js',
        entryFileNames: 'js/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]',
      },
    },
  },
});
```

### 3. Deploy para Docker

**Responsabilidade:** Containerização da aplicação.

**Dockerfile:**
```dockerfile
# Dockerfile
FROM node:18-alpine as builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build:production

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## Monitoramento de Build

### 1. Bundle Analysis

**Responsabilidade:** Análise do tamanho e composição do bundle.

**Implementação:**
```bash
# Instalar ferramenta de análise
npm install --save-dev vite-bundle-analyzer

# Analisar bundle
npm run analyze
```

### 2. Performance Metrics

**Responsabilidade:** Métricas de performance do build.

**Implementação:**
```typescript
// scripts/build-metrics.js
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const buildMetrics = {
  timestamp: new Date().toISOString(),
  bundleSize: 0,
  buildTime: 0,
  chunkCount: 0,
};

// Medir tempo de build
const startTime = Date.now();
execSync('npm run build', { stdio: 'inherit' });
buildMetrics.buildTime = Date.now() - startTime;

// Analisar tamanho do bundle
const distPath = path.join(process.cwd(), 'dist');
const files = fs.readdirSync(distPath, { recursive: true });
buildMetrics.chunkCount = files.length;

// Salvar métricas
fs.writeFileSync(
  path.join(distPath, 'build-metrics.json'),
  JSON.stringify(buildMetrics, null, 2)
);
```

## Troubleshooting

### 1. Problemas Comuns

**Build Falha:**
- Verificar erros de TypeScript
- Verificar dependências
- Verificar configurações

**Bundle Muito Grande:**
- Analisar dependências
- Implementar code splitting
- Otimizar imports

**Performance Lenta:**
- Verificar configurações de build
- Otimizar assets
- Implementar cache

### 2. Soluções

**Debug de Build:**
```bash
# Build com debug
npm run build -- --debug

# Verificar configuração
npx vite --config vite.config.ts --debug
```

**Análise de Bundle:**
```bash
# Analisar bundle
npm run analyze

# Verificar dependências
npx npm-check-updates
```

## Próximos Passos

### 1. Melhorias Planejadas
- Implementação de PWA
- Adição de service workers
- Implementação de cache strategies
- Otimização de performance

### 2. Novas Funcionalidades
- Build incremental
- Hot reload otimizado
- Deploy automático
- Monitoramento de performance

### 3. Integração
- Integração com CI/CD
- Integração com CDN
- Integração com monitoramento
- Integração com analytics
