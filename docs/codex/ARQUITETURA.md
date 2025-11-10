# Arquitetura do Sistema de Auto Vistoria Digital - CBMMT

## Visão Geral

O Sistema de Auto Vistoria Digital do Corpo de Bombeiros Militar de Mato Grosso (CBMMT) é uma aplicação web completa que integra administradores e responsáveis técnicos em um fluxo único para acompanhar processos PSCIP aprovados, executar auto vistorias e consolidar evidências exigidas.

### Objetivos do Sistema

- **Digitalização**: Substituir processos manuais de vistoria por fluxos digitais
- **Integração**: Conectar processos PSCIP aprovados com execução de vistorias
- **Rastreabilidade**: Garantir auditoria completa de todas as ações
- **Eficiência**: Reduzir tempo e recursos necessários para vistorias
- **Conformidade**: Assegurar cumprimento de normas técnicas e regulamentações

## Arquitetura de Alto Nível

```mermaid
graph TB
    subgraph "Frontend (React SPA)"
        UI[Interface do Usuário]
        Auth[Autenticação]
        Router[Roteamento]
        State[Gerenciamento de Estado]
    end
    
    subgraph "Backend (Node.js API)"
        Controllers[Controllers]
        Services[Services]
        Repositories[Repositories]
        Middlewares[Middlewares]
    end
    
    subgraph "Persistência"
        Memory[(Dados em Memória)]
        FutureDB[(Banco de Dados Futuro)]
    end
    
    subgraph "Segurança"
        JWT[JWT Tokens]
        CORS[CORS]
        RateLimit[Rate Limiting]
        Helmet[Helmet Security]
    end
    
    UI --> Controllers
    Auth --> JWT
    Controllers --> Services
    Services --> Repositories
    Repositories --> Memory
    Middlewares --> Controllers
    
    Memory -.-> FutureDB
    
    style UI fill:#e1f5fe
    style Controllers fill:#f3e5f5
    style Memory fill:#fff3e0
    style JWT fill:#e8f5e8
```

## Stack Tecnológico

### Frontend
- **React 18**: Biblioteca para construção de interfaces
- **TypeScript**: Tipagem estática para JavaScript
- **Vite**: Build tool e dev server moderno
- **Tailwind CSS**: Framework CSS utilitário
- **React Router**: Roteamento client-side
- **React Hook Form**: Gerenciamento de formulários
- **Axios**: Cliente HTTP para comunicação com API
- **React Toastify**: Notificações e feedback visual
- **Lucide React**: Biblioteca de ícones

### Backend
- **Node.js 18**: Runtime JavaScript server-side
- **Express**: Framework web minimalista
- **TypeScript**: Tipagem estática
- **jsonwebtoken**: Geração e validação de tokens JWT
- **express-rate-limit**: Controle de taxa de requisições
- **cors**: Configuração de Cross-Origin Resource Sharing
- **helmet**: Headers de segurança HTTP

### Ferramentas de Desenvolvimento
- **ESLint**: Linter para JavaScript/TypeScript
- **Prettier**: Formatador de código
- **npm scripts**: Automação de tarefas

## Padrões Arquiteturais Aplicados

### 1. Atomic Design (Frontend)

O frontend segue rigorosamente a metodologia Atomic Design, organizando componentes em três níveis:

```mermaid
graph TD
    subgraph "Atomic Design"
        Atoms[Atoms<br/>Componentes básicos]
        Molecules[Molecules<br/>Componentes compostos]
        Organisms[Organisms<br/>Componentes complexos]
    end
    
    Atoms --> Molecules
    Molecules --> Organisms
    
    style Atoms fill:#ffebee
    style Molecules fill:#e8f5e8
    style Organisms fill:#e3f2fd
```

**Exemplos por categoria:**
- **Atoms**: Button, Input, Card, Badge, Loading, AngularCard, AngularButton, AngularChip
- **Molecules**: FormField, StatCard, StatusBadge, ChecklistItem, AngularList
- **Organisms**: Header, ResponsavelForm, PscipFilterSection, PscipProcessCard

### 2. Arquitetura em Camadas (Backend)

O backend implementa uma arquitetura em camadas bem definida:

```mermaid
graph TB
    subgraph "Camada de Apresentação"
        Routes[Routes]
        Controllers[Controllers]
    end
    
    subgraph "Camada de Negócio"
        Services[Services]
    end
    
    subgraph "Camada de Dados"
        Repositories[Repositories]
        Data[(Dados)]
    end
    
    subgraph "Camada de Infraestrutura"
        Middlewares[Middlewares]
        Security[Segurança]
    end
    
    Routes --> Controllers
    Controllers --> Services
    Services --> Repositories
    Repositories --> Data
    Middlewares --> Controllers
    Security --> Middlewares
    
    style Routes fill:#e1f5fe
    style Services fill:#f3e5f5
    style Repositories fill:#fff3e0
    style Middlewares fill:#e8f5e8
```

**Responsabilidades por camada:**
- **Controllers**: Gerenciam requisições HTTP, validação de entrada, formatação de resposta
- **Services**: Contêm lógica de negócio pura, regras de negócio, orquestração
- **Repositories**: Abstraem acesso aos dados, operações CRUD, queries específicas
- **Middlewares**: Interceptam requisições, autenticação, validação, tratamento de erros

### 3. Repository Pattern

Implementação do padrão Repository para abstrair o acesso aos dados:

```typescript
interface Repository<T> {
  findAll(): Promise<T[]>;
  findById(id: string): Promise<T | null>;
  create(data: Omit<T, 'id'>): Promise<T>;
  update(id: string, data: Partial<T>): Promise<T>;
  delete(id: string): Promise<boolean>;
}
```

## Decisões Arquiteturais e Justificativas

### 1. Single Page Application (SPA)

**Decisão**: Frontend como SPA React
**Justificativa**: 
- Experiência de usuário fluida e responsiva
- Redução de carregamentos de página
- Facilita desenvolvimento de interfaces complexas
- Reutilização de componentes

### 2. API REST

**Decisão**: Backend como API REST
**Justificativa**:
- Padrão amplamente adotado e compreendido
- Facilita integração com outros sistemas
- Separação clara entre frontend e backend
- Escalabilidade horizontal

### 3. Dados em Memória (Fase Atual)

**Decisão**: Persistência em memória para protótipo
**Justificativa**:
- Desenvolvimento rápido e iterativo
- Foco na lógica de negócio
- Facilita testes e demonstrações
- Migração futura para banco de dados planejada

### 4. TypeScript em Todo o Stack

**Decisão**: TypeScript tanto no frontend quanto backend
**Justificativa**:
- Tipagem estática reduz bugs em tempo de desenvolvimento
- Melhor IntelliSense e autocomplete
- Refatoração mais segura
- Documentação implícita através de tipos

### 5. JWT para Autenticação

**Decisão**: Tokens JWT para autenticação
**Justificativa**:
- Stateless, escalável
- Padrão da indústria
- Facilita integração com outros serviços
- Suporte nativo em frameworks modernos

## Segurança e Autenticação

### Estratégia de Segurança Implementada

```mermaid
graph TB
    subgraph "Camadas de Segurança"
        HTTPS[HTTPS/TLS]
        CORS[CORS Configurado]
        Helmet[Helmet Headers]
        RateLimit[Rate Limiting]
        JWT[JWT Authentication]
        Validation[Input Validation]
    end
    
    HTTPS --> CORS
    CORS --> Helmet
    Helmet --> RateLimit
    RateLimit --> JWT
    JWT --> Validation
    
    style HTTPS fill:#e8f5e8
    style JWT fill:#fff3e0
    style Validation fill:#ffebee
```

### 1. Autenticação JWT

- **Geração**: Tokens assinados com secret configurável
- **Validação**: Middleware verifica token em rotas protegidas
- **Expiração**: Tokens com tempo de vida limitado
- **Refresh**: Estratégia de renovação implementada

### 2. Rate Limiting

- **Global**: Limite geral de requisições por IP
- **Login**: Limite específico para tentativas de login
- **Configuração**: Janelas de tempo e limites configuráveis

### 3. CORS Configurado

- **Origem**: Apenas frontend autorizado pode fazer requisições
- **Métodos**: Apenas métodos HTTP necessários permitidos
- **Headers**: Headers específicos autorizados

### 4. Helmet Security Headers

- **XSS Protection**: Proteção contra ataques XSS
- **Content Security Policy**: Política de segurança de conteúdo
- **HSTS**: HTTP Strict Transport Security
- **No Sniff**: Prevenção de MIME type sniffing

### 5. Validação de Input

- **Sanitização**: Limpeza de dados de entrada
- **Validação**: Verificação de tipos e formatos
- **Middleware**: Validação centralizada em middleware

## Fluxo de Requisição Completo

```mermaid
sequenceDiagram
    participant Client as Cliente (Frontend)
    participant Middleware as Middleware
    participant Controller as Controller
    participant Service as Service
    participant Repository as Repository
    participant Data as Dados
    
    Client->>Middleware: Requisição HTTP
    Middleware->>Middleware: Rate Limiting
    Middleware->>Middleware: CORS Check
    Middleware->>Middleware: JWT Validation
    Middleware->>Controller: Requisição Validada
    
    Controller->>Controller: Input Validation
    Controller->>Service: Chamada de Negócio
    Service->>Service: Regras de Negócio
    Service->>Repository: Operação de Dados
    Repository->>Data: Query/Update
    Data-->>Repository: Resultado
    Repository-->>Service: Dados Processados
    Service-->>Controller: Resultado do Negócio
    Controller-->>Middleware: Response Formatada
    Middleware-->>Client: Resposta HTTP
```

## Considerações de Escalabilidade

### Horizontal Scaling
- **Stateless Backend**: Facilita distribuição de carga
- **API REST**: Permite múltiplas instâncias
- **JWT**: Não requer sessões server-side

### Vertical Scaling
- **Node.js**: Bom desempenho para I/O intensivo
- **React**: Renderização eficiente
- **TypeScript**: Otimizações de compilação

### Futuras Melhorias
- **Banco de Dados**: Migração para PostgreSQL/MySQL
- **Cache**: Implementação de Redis para cache
- **CDN**: Distribuição de assets estáticos
- **Load Balancer**: Distribuição de carga
- **Microserviços**: Separação por domínio de negócio

## Monitoramento e Observabilidade

### Logs Implementados
- **Request Logging**: Log de todas as requisições HTTP
- **Error Logging**: Captura e log de erros
- **Performance**: Tempo de resposta das requisições

### Métricas Sugeridas
- **Health Check**: Endpoint `/api/health` para monitoramento
- **Uptime**: Tempo de disponibilidade do serviço
- **Response Time**: Tempo médio de resposta
- **Error Rate**: Taxa de erros por endpoint

## Conclusão

A arquitetura do Sistema de Auto Vistoria Digital CBMMT foi projetada seguindo princípios de software moderno, com foco em:

- **Manutenibilidade**: Código bem estruturado e documentado
- **Escalabilidade**: Preparado para crescimento futuro
- **Segurança**: Múltiplas camadas de proteção
- **Performance**: Otimizado para responsividade
- **Flexibilidade**: Fácil adaptação a novos requisitos

A arquitetura atual serve como base sólida para o desenvolvimento contínuo e futuras expansões do sistema.
