# Frontend - Deployment

## Visão Geral

O sistema de deployment do frontend é responsável por automatizar o processo de implantação da aplicação React. Ele implementa estratégias de CI/CD, ambientes de deployment e monitoramento para garantir uma entrega contínua e confiável da aplicação.

## Estratégias de Deployment

### 1. CI/CD Pipeline

**Responsabilidade:** Pipeline de integração e entrega contínua.

**Implementação:**
```yaml
# .github/workflows/deploy.yml
name: Deploy Frontend

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

env:
  NODE_VERSION: '18'
  NPM_VERSION: '9'

jobs:
  test:
    name: Test
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4
        
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Run linting
        run: npm run lint
        
      - name: Run type checking
        run: npm run type-check
        
      - name: Run unit tests
        run: npm run test:unit
        
      - name: Run integration tests
        run: npm run test:integration
        
      - name: Generate coverage report
        run: npm run test:coverage
        
      - name: Upload coverage to Codecov
        uses: codecov/codecov-action@v3
        with:
          file: ./coverage/lcov.info
          
      - name: Run E2E tests
        run: npm run test:e2e
        
      - name: Upload test results
        uses: actions/upload-artifact@v3
        if: always()
        with:
          name: test-results
          path: test-results/

  build:
    name: Build
    runs-on: ubuntu-latest
    needs: test
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4
        
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Build application
        run: npm run build
        env:
          NODE_ENV: production
          
      - name: Upload build artifacts
        uses: actions/upload-artifact@v3
        with:
          name: build-files
          path: dist/
          
      - name: Upload build info
        uses: actions/upload-artifact@v3
        with:
          name: build-info
          path: build-info.json

  security:
    name: Security Scan
    runs-on: ubuntu-latest
    needs: test
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4
        
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Run security audit
        run: npm audit --audit-level moderate
        
      - name: Run dependency check
        run: npm run security:check
        
      - name: Run SAST scan
        uses: github/super-linter@v4
        env:
          DEFAULT_BRANCH: main
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          VALIDATE_JAVASCRIPT_ES: true
          VALIDATE_TYPESCRIPT_ES: true
          VALIDATE_CSS: true
          VALIDATE_HTML: true

  performance:
    name: Performance Test
    runs-on: ubuntu-latest
    needs: build
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4
        
      - name: Download build artifacts
        uses: actions/download-artifact@v3
        with:
          name: build-files
          path: dist/
          
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Run performance tests
        run: npm run test:performance
        
      - name: Run Lighthouse CI
        run: npm run lighthouse:ci
        
      - name: Upload performance results
        uses: actions/upload-artifact@v3
        with:
          name: performance-results
          path: performance-results/

  deploy-staging:
    name: Deploy to Staging
    runs-on: ubuntu-latest
    needs: [build, security, performance]
    if: github.ref == 'refs/heads/develop'
    environment: staging
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4
        
      - name: Download build artifacts
        uses: actions/download-artifact@v3
        with:
          name: build-files
          path: dist/
          
      - name: Setup AWS CLI
        uses: aws-actions/configure-aws-credentials@v4
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: us-east-1
          
      - name: Deploy to S3
        run: |
          aws s3 sync dist/ s3://${{ secrets.STAGING_BUCKET }} --delete
          aws cloudfront create-invalidation --distribution-id ${{ secrets.STAGING_DISTRIBUTION_ID }} --paths "/*"
          
      - name: Run smoke tests
        run: npm run test:smoke -- --base-url=${{ secrets.STAGING_URL }}
        
      - name: Notify deployment
        uses: 8398a7/action-slack@v3
        with:
          status: success
          channel: '#deployments'
          text: 'Staging deployment successful!'

  deploy-production:
    name: Deploy to Production
    runs-on: ubuntu-latest
    needs: [build, security, performance]
    if: github.ref == 'refs/heads/main'
    environment: production
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4
        
      - name: Download build artifacts
        uses: actions/download-artifact@v3
        with:
          name: build-files
          path: dist/
          
      - name: Setup AWS CLI
        uses: aws-actions/configure-aws-credentials@v4
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: us-east-1
          
      - name: Deploy to S3
        run: |
          aws s3 sync dist/ s3://${{ secrets.PRODUCTION_BUCKET }} --delete
          aws cloudfront create-invalidation --distribution-id ${{ secrets.PRODUCTION_DISTRIBUTION_ID }} --paths "/*"
          
      - name: Run smoke tests
        run: npm run test:smoke -- --base-url=${{ secrets.PRODUCTION_URL }}
        
      - name: Notify deployment
        uses: 8398a7/action-slack@v3
        with:
          status: success
          channel: '#deployments'
          text: 'Production deployment successful!'
          
      - name: Create release
        uses: actions/create-release@v1
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
        with:
          tag_name: v${{ github.run_number }}
          release_name: Release v${{ github.run_number }}
          body: |
            ## Changes
            - Automated deployment from main branch
            - Build: ${{ github.sha }}
            - Commit: ${{ github.event.head_commit.message }}
          draft: false
          prerelease: false
```

### 2. Ambientes de Deployment

**Responsabilidade:** Configuração de diferentes ambientes.

**Implementação:**
```typescript
// src/config/environments.ts
export interface EnvironmentConfig {
  name: string;
  apiUrl: string;
  cdnUrl: string;
  analyticsId: string;
  sentryDsn: string;
  features: {
    enableAnalytics: boolean;
    enableSentry: boolean;
    enablePWA: boolean;
    enableOffline: boolean;
  };
  performance: {
    enableServiceWorker: boolean;
    enablePreloading: boolean;
    enableCompression: boolean;
  };
  security: {
    enableCSP: boolean;
    enableHSTS: boolean;
    enableXSSProtection: boolean;
  };
}

export const environments: Record<string, EnvironmentConfig> = {
  development: {
    name: 'Development',
    apiUrl: 'http://localhost:3001',
    cdnUrl: 'http://localhost:3000',
    analyticsId: '',
    sentryDsn: '',
    features: {
      enableAnalytics: false,
      enableSentry: false,
      enablePWA: false,
      enableOffline: false,
    },
    performance: {
      enableServiceWorker: false,
      enablePreloading: false,
      enableCompression: false,
    },
    security: {
      enableCSP: false,
      enableHSTS: false,
      enableXSSProtection: false,
    },
  },
  
  staging: {
    name: 'Staging',
    apiUrl: 'https://api-staging.example.com',
    cdnUrl: 'https://staging.example.com',
    analyticsId: 'GA-STAGING-ID',
    sentryDsn: 'https://staging@sentry.io/project',
    features: {
      enableAnalytics: true,
      enableSentry: true,
      enablePWA: true,
      enableOffline: true,
    },
    performance: {
      enableServiceWorker: true,
      enablePreloading: true,
      enableCompression: true,
    },
    security: {
      enableCSP: true,
      enableHSTS: true,
      enableXSSProtection: true,
    },
  },
  
  production: {
    name: 'Production',
    apiUrl: 'https://api.example.com',
    cdnUrl: 'https://example.com',
    analyticsId: 'GA-PRODUCTION-ID',
    sentryDsn: 'https://production@sentry.io/project',
    features: {
      enableAnalytics: true,
      enableSentry: true,
      enablePWA: true,
      enableOffline: true,
    },
    performance: {
      enableServiceWorker: true,
      enablePreloading: true,
      enableCompression: true,
    },
    security: {
      enableCSP: true,
      enableHSTS: true,
      enableXSSProtection: true,
    },
  },
};

export const getCurrentEnvironment = (): EnvironmentConfig => {
  const env = process.env.NODE_ENV || 'development';
  return environments[env] || environments.development;
};

export const isDevelopment = (): boolean => {
  return process.env.NODE_ENV === 'development';
};

export const isStaging = (): boolean => {
  return process.env.NODE_ENV === 'staging';
};

export const isProduction = (): boolean => {
  return process.env.NODE_ENV === 'production';
};
```

### 3. Monitoramento de Deployment

**Responsabilidade:** Monitoramento do processo de deployment.

**Implementação:**
```typescript
// src/deployment/monitoring.ts
export interface DeploymentInfo {
  version: string;
  buildNumber: string;
  commitHash: string;
  branch: string;
  timestamp: number;
  environment: string;
  status: 'success' | 'failed' | 'in_progress';
  duration: number;
  errors: string[];
  warnings: string[];
}

export interface DeploymentMetrics {
  totalDeployments: number;
  successfulDeployments: number;
  failedDeployments: number;
  averageDeploymentTime: number;
  lastDeployment: DeploymentInfo | null;
  deploymentHistory: DeploymentInfo[];
}

export class DeploymentMonitoring {
  private static instance: DeploymentMonitoring;
  private deployments: DeploymentInfo[];
  private metrics: DeploymentMetrics;
  
  static getInstance(): DeploymentMonitoring {
    if (!DeploymentMonitoring.instance) {
      DeploymentMonitoring.instance = new DeploymentMonitoring();
    }
    return DeploymentMonitoring.instance;
  }
  
  constructor() {
    this.deployments = [];
    this.metrics = {
      totalDeployments: 0,
      successfulDeployments: 0,
      failedDeployments: 0,
      averageDeploymentTime: 0,
      lastDeployment: null,
      deploymentHistory: [],
    };
  }
  
  // Registrar deployment
  registerDeployment(info: DeploymentInfo) {
    this.deployments.push(info);
    this.updateMetrics();
    
    // Enviar para sistema de monitoramento
    this.sendDeploymentInfo(info);
  }
  
  // Atualizar métricas
  private updateMetrics() {
    const totalDeployments = this.deployments.length;
    const successfulDeployments = this.deployments.filter(d => d.status === 'success').length;
    const failedDeployments = this.deployments.filter(d => d.status === 'failed').length;
    const averageDeploymentTime = this.deployments.reduce((sum, d) => sum + d.duration, 0) / totalDeployments;
    const lastDeployment = this.deployments[this.deployments.length - 1] || null;
    
    this.metrics = {
      totalDeployments,
      successfulDeployments,
      failedDeployments,
      averageDeploymentTime,
      lastDeployment,
      deploymentHistory: [...this.deployments],
    };
  }
  
  // Enviar informações de deployment
  private async sendDeploymentInfo(info: DeploymentInfo) {
    try {
      const response = await fetch('/api/deployments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(info),
      });
      
      if (!response.ok) {
        throw new Error('Failed to send deployment info');
      }
    } catch (error) {
      console.error('Failed to send deployment info:', error);
    }
  }
  
  // Obter métricas
  getMetrics(): DeploymentMetrics {
    return { ...this.metrics };
  }
  
  // Obter histórico de deployments
  getDeploymentHistory(): DeploymentInfo[] {
    return [...this.deployments];
  }
  
  // Obter último deployment
  getLastDeployment(): DeploymentInfo | null {
    return this.deployments[this.deployments.length - 1] || null;
  }
  
  // Obter estatísticas por ambiente
  getStatsByEnvironment(): Record<string, {
    total: number;
    successful: number;
    failed: number;
    averageTime: number;
  }> {
    const stats: Record<string, {
      total: number;
      successful: number;
      failed: number;
      averageTime: number;
    }> = {};
    
    this.deployments.forEach(deployment => {
      if (!stats[deployment.environment]) {
        stats[deployment.environment] = {
          total: 0,
          successful: 0,
          failed: 0,
          averageTime: 0,
        };
      }
      
      stats[deployment.environment].total++;
      if (deployment.status === 'success') {
        stats[deployment.environment].successful++;
      } else if (deployment.status === 'failed') {
        stats[deployment.environment].failed++;
      }
      stats[deployment.environment].averageTime += deployment.duration;
    });
    
    // Calcular média
    Object.keys(stats).forEach(env => {
      if (stats[env].total > 0) {
        stats[env].averageTime = stats[env].averageTime / stats[env].total;
      }
    });
    
    return stats;
  }
  
  // Obter estatísticas por período
  getStatsByPeriod(period: 'day' | 'week' | 'month'): {
    total: number;
    successful: number;
    failed: number;
    averageTime: number;
  } {
    const now = Date.now();
    const periodMs = {
      day: 24 * 60 * 60 * 1000,
      week: 7 * 24 * 60 * 60 * 1000,
      month: 30 * 24 * 60 * 60 * 1000,
    };
    
    const periodStart = now - periodMs[period];
    const periodDeployments = this.deployments.filter(d => d.timestamp >= periodStart);
    
    const total = periodDeployments.length;
    const successful = periodDeployments.filter(d => d.status === 'success').length;
    const failed = periodDeployments.filter(d => d.status === 'failed').length;
    const averageTime = periodDeployments.reduce((sum, d) => sum + d.duration, 0) / total;
    
    return {
      total,
      successful,
      failed,
      averageTime: averageTime || 0,
    };
  }
  
  // Obter recomendações
  getRecommendations(): string[] {
    const recommendations: string[] = [];
    
    // Verificar taxa de sucesso
    const successRate = this.metrics.successfulDeployments / this.metrics.totalDeployments;
    if (successRate < 0.9) {
      recommendations.push('Taxa de sucesso de deployment baixa. Verificar processos de CI/CD.');
    }
    
    // Verificar tempo médio de deployment
    if (this.metrics.averageDeploymentTime > 10 * 60 * 1000) { // 10 minutos
      recommendations.push('Tempo médio de deployment alto. Otimizar pipeline de CI/CD.');
    }
    
    // Verificar frequência de deployments
    const recentDeployments = this.getStatsByPeriod('day');
    if (recentDeployments.total < 1) {
      recommendations.push('Baixa frequência de deployments. Considerar entrega contínua.');
    }
    
    return recommendations;
  }
}
```

## Componentes de Deployment

### 1. Componente de Deployment

**Responsabilidade:** Componente principal de deployment.

**Implementação:**
```typescript
// src/components/deployment/DeploymentProvider.tsx
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { DeploymentMonitoring } from '../../deployment/monitoring';
import { getCurrentEnvironment } from '../../config/environments';

interface DeploymentContextType {
  deploymentMonitoring: DeploymentMonitoring;
  currentEnvironment: string;
  deploymentInfo: DeploymentInfo | null;
  isDeployed: boolean;
  checkDeployment: () => void;
}

const DeploymentContext = createContext<DeploymentContextType | null>(null);

interface DeploymentProviderProps {
  children: ReactNode;
}

export const DeploymentProvider: React.FC<DeploymentProviderProps> = ({ children }) => {
  const [deploymentInfo, setDeploymentInfo] = useState<DeploymentInfo | null>(null);
  const [isDeployed, setIsDeployed] = useState(false);
  
  const deploymentMonitoring = DeploymentMonitoring.getInstance();
  const currentEnvironment = getCurrentEnvironment().name;
  
  useEffect(() => {
    checkDeployment();
  }, []);
  
  const checkDeployment = () => {
    const info = deploymentMonitoring.getLastDeployment();
    setDeploymentInfo(info);
    setIsDeployed(!!info && info.status === 'success');
  };
  
  return (
    <DeploymentContext.Provider value={{
      deploymentMonitoring,
      currentEnvironment,
      deploymentInfo,
      isDeployed,
      checkDeployment,
    }}>
      {children}
    </DeploymentContext.Provider>
  );
};

export const useDeployment = () => {
  const context = useContext(DeploymentContext);
  if (!context) {
    throw new Error('useDeployment must be used within DeploymentProvider');
  }
  return context;
};
```

### 2. Hook de Deployment

**Responsabilidade:** Hook para gerenciar deployment.

**Implementação:**
```typescript
// src/hooks/useDeployment.ts
import { useCallback } from 'react';
import { useDeployment } from '../components/deployment/DeploymentProvider';

export const useDeployment = () => {
  const { 
    deploymentMonitoring, 
    currentEnvironment, 
    deploymentInfo, 
    isDeployed, 
    checkDeployment 
  } = useDeployment();
  
  // Obter métricas de deployment
  const getDeploymentMetrics = useCallback(() => {
    return deploymentMonitoring.getMetrics();
  }, [deploymentMonitoring]);
  
  // Obter histórico de deployments
  const getDeploymentHistory = useCallback(() => {
    return deploymentMonitoring.getDeploymentHistory();
  }, [deploymentMonitoring]);
  
  // Obter estatísticas por ambiente
  const getStatsByEnvironment = useCallback(() => {
    return deploymentMonitoring.getStatsByEnvironment();
  }, [deploymentMonitoring]);
  
  // Obter estatísticas por período
  const getStatsByPeriod = useCallback((period: 'day' | 'week' | 'month') => {
    return deploymentMonitoring.getStatsByPeriod(period);
  }, [deploymentMonitoring]);
  
  // Obter recomendações
  const getRecommendations = useCallback(() => {
    return deploymentMonitoring.getRecommendations();
  }, [deploymentMonitoring]);
  
  return {
    currentEnvironment,
    deploymentInfo,
    isDeployed,
    checkDeployment,
    getDeploymentMetrics,
    getDeploymentHistory,
    getStatsByEnvironment,
    getStatsByPeriod,
    getRecommendations,
  };
};
```

## Configuração de Deployment

### 1. Configuração Inicial

**Responsabilidade:** Configuração inicial do sistema de deployment.

**Implementação:**
```typescript
// src/deployment/index.ts
import { DeploymentMonitoring } from './monitoring';
import { getCurrentEnvironment } from '../config/environments';

export const initDeployment = () => {
  const deploymentMonitoring = DeploymentMonitoring.getInstance();
  const environment = getCurrentEnvironment();
  
  // Registrar deployment inicial
  deploymentMonitoring.registerDeployment({
    version: process.env.REACT_APP_VERSION || '1.0.0',
    buildNumber: process.env.REACT_APP_BUILD_NUMBER || '1',
    commitHash: process.env.REACT_APP_COMMIT_HASH || 'unknown',
    branch: process.env.REACT_APP_BRANCH || 'main',
    timestamp: Date.now(),
    environment: environment.name,
    status: 'success',
    duration: 0,
    errors: [],
    warnings: [],
  });
  
  return {
    deploymentMonitoring,
    environment,
  };
};

export { DeploymentMonitoring };
```

## Troubleshooting

### 1. Problemas Comuns

**Deployment falha:**
- Verificar configuração
- Verificar permissões
- Verificar recursos

**Pipeline lento:**
- Verificar otimizações
- Verificar paralelização
- Verificar recursos

**Monitoramento não funciona:**
- Verificar configuração
- Verificar conectividade
- Verificar logs

### 2. Soluções

**Debug de Deployment:**
```typescript
// Debug de deployment
const debugDeployment = () => {
  const deploymentMonitoring = DeploymentMonitoring.getInstance();
  const environment = getCurrentEnvironment();
  
  console.log('Environment:', environment);
  console.log('Deployment Metrics:', deploymentMonitoring.getMetrics());
  console.log('Deployment History:', deploymentMonitoring.getDeploymentHistory());
  console.log('Stats by Environment:', deploymentMonitoring.getStatsByEnvironment());
  console.log('Recommendations:', deploymentMonitoring.getRecommendations());
};
```

## Próximos Passos

### 1. Melhorias Planejadas
- Implementação de rollback automático
- Adição de testes de smoke
- Implementação de monitoramento avançado
- Otimização de pipeline

### 2. Novas Funcionalidades
- Deployment para PWA
- Deployment para mobile
- Deployment para desktop
- Análise de deployment

### 3. Integração
- Integração com ferramentas de deployment
- Integração com sistemas de monitoramento
- Integração com sistemas de alertas
- Integração com sistemas de relatórios