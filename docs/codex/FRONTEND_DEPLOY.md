# Frontend - Deploy

## Visão Geral

O processo de deploy do frontend é responsável por distribuir a aplicação React para diferentes ambientes (desenvolvimento, staging, produção) utilizando estratégias de CI/CD, containerização e integração com serviços de hospedagem.

## Estratégias de Deploy

### 1. Deploy Estático

**Responsabilidade:** Deploy de arquivos estáticos para CDN ou servidor web.

**Vantagens:**
- Performance otimizada
- Escalabilidade automática
- Custo reduzido
- Simplicidade de deploy

**Implementação:**
```bash
# Build da aplicação
npm run build:production

# Deploy para CDN
aws s3 sync dist/ s3://my-app-bucket --delete
aws cloudfront create-invalidation --distribution-id E1234567890 --paths "/*"
```

### 2. Deploy com Docker

**Responsabilidade:** Containerização da aplicação para deploy em containers.

**Vantagens:**
- Consistência entre ambientes
- Facilidade de escalabilidade
- Isolamento de dependências
- Portabilidade

**Dockerfile:**
```dockerfile
# Multi-stage build
FROM node:18-alpine as builder

# Instalar dependências
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

# Build da aplicação
COPY . .
RUN npm run build:production

# Stage de produção
FROM nginx:alpine

# Copiar arquivos buildados
COPY --from=builder /app/dist /usr/share/nginx/html

# Configuração do Nginx
COPY nginx.conf /etc/nginx/nginx.conf

# Expor porta
EXPOSE 80

# Comando de inicialização
CMD ["nginx", "-g", "daemon off;"]
```

**nginx.conf:**
```nginx
events {
    worker_connections 1024;
}

http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;
    
    # Configurações de compressão
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
    
    # Configurações de cache
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # Configuração para SPA
    location / {
        try_files $uri $uri/ /index.html;
        add_header Cache-Control "no-cache, no-store, must-revalidate";
    }
    
    # Configuração para API
    location /api {
        proxy_pass http://backend:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 3. Deploy com Kubernetes

**Responsabilidade:** Deploy em cluster Kubernetes para alta disponibilidade.

**Vantagens:**
- Alta disponibilidade
- Escalabilidade automática
- Gerenciamento de recursos
- Monitoramento avançado

**deployment.yaml:**
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: frontend-app
  labels:
    app: frontend-app
spec:
  replicas: 3
  selector:
    matchLabels:
      app: frontend-app
  template:
    metadata:
      labels:
        app: frontend-app
    spec:
      containers:
      - name: frontend
        image: frontend-app:latest
        ports:
        - containerPort: 80
        resources:
          requests:
            memory: "128Mi"
            cpu: "100m"
          limits:
            memory: "256Mi"
            cpu: "200m"
        livenessProbe:
          httpGet:
            path: /
            port: 80
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /
            port: 80
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: frontend-service
spec:
  selector:
    app: frontend-app
  ports:
  - port: 80
    targetPort: 80
  type: LoadBalancer
```

## CI/CD Pipeline

### 1. GitHub Actions

**Responsabilidade:** Automação do processo de build e deploy.

**Implementação:**
```yaml
# .github/workflows/deploy.yml
name: Deploy Frontend

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - run: npm ci
      - run: npm run lint
      - run: npm run type-check
      - run: npm run test:coverage
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - run: npm ci
      - run: npm run build:production
      
      - name: Upload build artifacts
        uses: actions/upload-artifact@v3
        with:
          name: dist
          path: dist/

  deploy-staging:
    if: github.ref == 'refs/heads/develop'
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/download-artifact@v3
        with:
          name: dist
          path: dist/
      
      - name: Deploy to staging
        run: |
          aws s3 sync dist/ s3://staging-bucket --delete
          aws cloudfront create-invalidation --distribution-id ${{ secrets.STAGING_CF_DISTRIBUTION_ID }} --paths "/*"

  deploy-production:
    if: github.ref == 'refs/heads/main'
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/download-artifact@v3
        with:
          name: dist
          path: dist/
      
      - name: Deploy to production
        run: |
          aws s3 sync dist/ s3://production-bucket --delete
          aws cloudfront create-invalidation --distribution-id ${{ secrets.PRODUCTION_CF_DISTRIBUTION_ID }} --paths "/*"
```

### 2. GitLab CI

**Responsabilidade:** Pipeline de CI/CD no GitLab.

**Implementação:**
```yaml
# .gitlab-ci.yml
stages:
  - test
  - build
  - deploy

variables:
  NODE_VERSION: "18"

test:
  stage: test
  image: node:${NODE_VERSION}-alpine
  script:
    - npm ci
    - npm run lint
    - npm run type-check
    - npm run test:coverage
  coverage: '/Lines\s*:\s*(\d+\.\d+)%/'
  artifacts:
    reports:
      coverage_report:
        coverage_format: cobertura
        path: coverage/cobertura-coverage.xml

build:
  stage: build
  image: node:${NODE_VERSION}-alpine
  script:
    - npm ci
    - npm run build:production
  artifacts:
    paths:
      - dist/
    expire_in: 1 hour

deploy-staging:
  stage: deploy
  image: alpine:latest
  before_script:
    - apk add --no-cache aws-cli
  script:
    - aws s3 sync dist/ s3://staging-bucket --delete
    - aws cloudfront create-invalidation --distribution-id $STAGING_CF_DISTRIBUTION_ID --paths "/*"
  only:
    - develop

deploy-production:
  stage: deploy
  image: alpine:latest
  before_script:
    - apk add --no-cache aws-cli
  script:
    - aws s3 sync dist/ s3://production-bucket --delete
    - aws cloudfront create-invalidation --distribution-id $PRODUCTION_CF_DISTRIBUTION_ID --paths "/*"
  only:
    - main
  when: manual
```

## Ambientes de Deploy

### 1. Desenvolvimento

**Responsabilidade:** Ambiente para desenvolvimento e testes locais.

**Configuração:**
```bash
# .env.development
VITE_API_URL=http://localhost:3000/api
VITE_DEBUG=true
VITE_ENABLE_DEVTOOLS=true
```

**Deploy:**
```bash
npm run dev
```

### 2. Staging

**Responsabilidade:** Ambiente para testes de integração e validação.

**Configuração:**
```bash
# .env.staging
VITE_API_URL=https://staging-api.example.com/api
VITE_DEBUG=false
VITE_ENABLE_DEVTOOLS=false
```

**Deploy:**
```bash
npm run build:staging
aws s3 sync dist/ s3://staging-bucket --delete
```

### 3. Produção

**Responsabilidade:** Ambiente de produção para usuários finais.

**Configuração:**
```bash
# .env.production
VITE_API_URL=https://api.example.com/api
VITE_DEBUG=false
VITE_ENABLE_DEVTOOLS=false
```

**Deploy:**
```bash
npm run build:production
aws s3 sync dist/ s3://production-bucket --delete
```

## Monitoramento e Observabilidade

### 1. Health Checks

**Responsabilidade:** Verificação da saúde da aplicação.

**Implementação:**
```typescript
// src/utils/healthCheck.ts
export const healthCheck = async (): Promise<boolean> => {
  try {
    const response = await fetch('/api/health');
    return response.ok;
  } catch (error) {
    console.error('Health check failed:', error);
    return false;
  }
};

// Uso em componentes
const App = () => {
  const [isHealthy, setIsHealthy] = useState(true);
  
  useEffect(() => {
    const checkHealth = async () => {
      const healthy = await healthCheck();
      setIsHealthy(healthy);
    };
    
    checkHealth();
    const interval = setInterval(checkHealth, 30000); // 30 segundos
    
    return () => clearInterval(interval);
  }, []);
  
  if (!isHealthy) {
    return <div>Serviço temporariamente indisponível</div>;
  }
  
  return <Router />;
};
```

### 2. Error Tracking

**Responsabilidade:** Rastreamento de erros em produção.

**Implementação:**
```typescript
// src/utils/errorTracking.ts
import * as Sentry from '@sentry/react';

export const initErrorTracking = () => {
  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    environment: import.meta.env.VITE_NODE_ENV,
    tracesSampleRate: 1.0,
  });
};

export const captureError = (error: Error, context?: any) => {
  Sentry.captureException(error, {
    extra: context,
  });
};

// Uso em componentes
const ErrorBoundary = ({ children }: { children: React.ReactNode }) => {
  return (
    <Sentry.ErrorBoundary fallback={<div>Algo deu errado</div>}>
      {children}
    </Sentry.ErrorBoundary>
  );
};
```

### 3. Performance Monitoring

**Responsabilidade:** Monitoramento de performance da aplicação.

**Implementação:**
```typescript
// src/utils/performance.ts
export const measurePerformance = (name: string, fn: () => void) => {
  const start = performance.now();
  fn();
  const end = performance.now();
  
  console.log(`${name} took ${end - start} milliseconds`);
  
  // Enviar métricas para serviço de monitoramento
  if (import.meta.env.VITE_ENABLE_ANALYTICS) {
    fetch('/api/metrics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        duration: end - start,
        timestamp: Date.now(),
      }),
    });
  }
};

// Uso em componentes
const MyComponent = () => {
  useEffect(() => {
    measurePerformance('component-render', () => {
      // Lógica do componente
    });
  }, []);
  
  return <div>Componente</div>;
};
```

## Rollback e Recovery

### 1. Estratégia de Rollback

**Responsabilidade:** Reversão para versão anterior em caso de problemas.

**Implementação:**
```bash
#!/bin/bash
# scripts/rollback.sh

set -e

echo "🔄 Starting rollback process..."

# Obter versão anterior
PREVIOUS_VERSION=$(aws s3 ls s3://production-bucket/versions/ | tail -2 | head -1 | awk '{print $2}' | sed 's/\///')

if [ -z "$PREVIOUS_VERSION" ]; then
  echo "❌ No previous version found"
  exit 1
fi

echo "📦 Rolling back to version: $PREVIOUS_VERSION"

# Restaurar versão anterior
aws s3 sync s3://production-bucket/versions/$PREVIOUS_VERSION/ s3://production-bucket/ --delete

# Invalidar cache
aws cloudfront create-invalidation --distribution-id $PRODUCTION_CF_DISTRIBUTION_ID --paths "/*"

echo "✅ Rollback completed successfully!"
```

### 2. Backup Strategy

**Responsabilidade:** Estratégia de backup para recuperação de dados.

**Implementação:**
```bash
#!/bin/bash
# scripts/backup.sh

set -e

echo "💾 Starting backup process..."

# Criar backup da versão atual
CURRENT_VERSION=$(date +%Y%m%d_%H%M%S)
aws s3 sync s3://production-bucket/ s3://production-bucket/versions/$CURRENT_VERSION/

# Manter apenas as últimas 10 versões
aws s3 ls s3://production-bucket/versions/ | awk '{print $2}' | sort -r | tail -n +11 | xargs -I {} aws s3 rm s3://production-bucket/versions/{}

echo "✅ Backup completed successfully!"
```

## Troubleshooting

### 1. Problemas Comuns

**Deploy Falha:**
- Verificar configurações de ambiente
- Verificar permissões de acesso
- Verificar logs de build

**Performance Lenta:**
- Verificar configurações de cache
- Verificar otimizações de bundle
- Verificar configurações de CDN

**Erros de Runtime:**
- Verificar logs de erro
- Verificar configurações de ambiente
- Verificar dependências

### 2. Soluções

**Debug de Deploy:**
```bash
# Verificar logs
kubectl logs -f deployment/frontend-app

# Verificar status
kubectl get pods
kubectl describe pod <pod-name>
```

**Análise de Performance:**
```bash
# Analisar bundle
npm run analyze

# Verificar métricas
curl -H "Accept: application/json" https://api.example.com/metrics
```

## Próximos Passos

### 1. Melhorias Planejadas
- Implementação de blue-green deployment
- Adição de canary releases
- Implementação de feature flags
- Otimização de performance

### 2. Novas Funcionalidades
- Deploy automático
- Monitoramento avançado
- Alertas automáticos
- Análise de performance

### 3. Integração
- Integração com sistemas de monitoramento
- Integração com serviços de CDN
- Integração com sistemas de backup
- Integração com sistemas de segurança
