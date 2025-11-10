# Backend - Types

## Visão Geral

Os tipos TypeScript definem a estrutura de dados e interfaces utilizadas no backend. Eles garantem type safety, facilitam a manutenção e documentam a estrutura esperada dos dados.

## Estrutura de Types

### 1. Types Base (`src/types/index.ts`)

**Responsabilidade:** Definição de tipos fundamentais e interfaces comuns.

**Funcionalidades:**
- Tipos base para entidades
- Interfaces comuns
- Tipos de resposta da API
- Tipos de erro
- Tipos de configuração

**Implementação:**
```typescript
// Tipos base
export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

// Tipos de resposta da API
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Tipos de erro
export interface ApiError {
  code: string;
  message: string;
  details?: any;
}
```

### 2. Types de Entidades

#### 2.1. User Types
**Responsabilidade:** Definição de tipos relacionados a usuários.

**Interfaces:**
```typescript
export interface User extends BaseEntity {
  email: string;
  password: string;
  role: 'admin' | 'user';
  name: string;
  isActive: boolean;
}

export interface CreateUserRequest {
  email: string;
  password: string;
  name: string;
  role?: 'admin' | 'user';
}

export interface UpdateUserRequest {
  email?: string;
  name?: string;
  role?: 'admin' | 'user';
  isActive?: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: Omit<User, 'password'>;
}
```

#### 2.2. Vistoria Types
**Responsabilidade:** Definição de tipos relacionados a vistorias.

**Interfaces:**
```typescript
export interface Vistoria extends BaseEntity {
  numero: string;
  data: Date;
  responsavelTecnicoId: string;
  edificacao: Edificacao;
  status: 'pendente' | 'em_andamento' | 'concluida' | 'cancelada';
  observacoes?: string;
  fotos: Foto[];
  checklist: ChecklistItem[];
}

export interface Edificacao {
  nome: string;
  endereco: string;
  tipo: string;
  area: number;
  pavimentos: number;
  ocupacao: string;
}

export interface Foto {
  id: string;
  url: string;
  descricao: string;
  data: Date;
  localizacao?: {
    latitude: number;
    longitude: number;
  };
}

export interface ChecklistItem {
  id: string;
  descricao: string;
  categoria: string;
  status: 'pendente' | 'aprovado' | 'reprovado' | 'nao_aplicavel';
  observacoes?: string;
  fotos?: string[];
}
```

#### 2.3. PSCIP Types
**Responsabilidade:** Definição de tipos relacionados a processos PSCIP.

**Interfaces:**
```typescript
export interface PscipProcess extends BaseEntity {
  numero: string;
  edificacao: Edificacao;
  responsavelTecnicoId: string;
  status: 'pendente' | 'em_andamento' | 'concluido' | 'cancelado';
  dataInicio: Date;
  dataFim?: Date;
  observacoes?: string;
  documentos: Documento[];
}

export interface Documento {
  id: string;
  nome: string;
  tipo: string;
  url: string;
  dataUpload: Date;
  tamanho: number;
}
```

#### 2.4. ResponsavelTecnico Types
**Responsabilidade:** Definição de tipos relacionados a responsáveis técnicos.

**Interfaces:**
```typescript
export interface ResponsavelTecnico extends BaseEntity {
  nome: string;
  crea: string;
  email: string;
  telefone: string;
  especialidade: string;
  isActive: boolean;
}

export interface CreateResponsavelRequest {
  nome: string;
  crea: string;
  email: string;
  telefone: string;
  especialidade: string;
}

export interface UpdateResponsavelRequest {
  nome?: string;
  email?: string;
  telefone?: string;
  especialidade?: string;
  isActive?: boolean;
}
```

### 3. Types de Request/Response

#### 3.1. Request Types
**Responsabilidade:** Definição de tipos para dados de entrada.

**Interfaces:**
```typescript
export interface CreateVistoriaRequest {
  numero: string;
  data: Date;
  responsavelTecnicoId: string;
  edificacao: Edificacao;
  observacoes?: string;
}

export interface UpdateVistoriaRequest {
  numero?: string;
  data?: Date;
  responsavelTecnicoId?: string;
  edificacao?: Edificacao;
  status?: 'pendente' | 'em_andamento' | 'concluida' | 'cancelada';
  observacoes?: string;
}

export interface CreatePscipRequest {
  numero: string;
  edificacao: Edificacao;
  responsavelTecnicoId: string;
  dataInicio: Date;
  observacoes?: string;
}
```

#### 3.2. Response Types
**Responsabilidade:** Definição de tipos para dados de saída.

**Interfaces:**
```typescript
export interface VistoriaResponse {
  id: string;
  numero: string;
  data: Date;
  responsavelTecnico: ResponsavelTecnico;
  edificacao: Edificacao;
  status: string;
  observacoes?: string;
  fotos: Foto[];
  checklist: ChecklistItem[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PscipResponse {
  id: string;
  numero: string;
  edificacao: Edificacao;
  responsavelTecnico: ResponsavelTecnico;
  status: string;
  dataInicio: Date;
  dataFim?: Date;
  observacoes?: string;
  documentos: Documento[];
  createdAt: Date;
  updatedAt: Date;
}
```

### 4. Types de Configuração

#### 4.1. Environment Types
**Responsabilidade:** Definição de tipos para variáveis de ambiente.

**Interfaces:**
```typescript
export interface EnvironmentConfig {
  NODE_ENV: 'development' | 'production' | 'test';
  PORT: number;
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;
  CORS_ORIGIN: string;
  LOG_LEVEL: 'error' | 'warn' | 'info' | 'debug';
}
```

#### 4.2. Database Types
**Responsabilidade:** Definição de tipos para configuração de banco de dados.

**Interfaces:**
```typescript
export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
  ssl: boolean;
  pool: {
    min: number;
    max: number;
    idle: number;
  };
}
```

### 5. Types de Middleware

#### 5.1. Auth Types
**Responsabilidade:** Definição de tipos para middleware de autenticação.

**Interfaces:**
```typescript
export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: 'admin' | 'user';
  };
}

export interface JwtPayload {
  id: string;
  email: string;
  role: 'admin' | 'user';
  iat: number;
  exp: number;
}
```

#### 5.2. Validation Types
**Responsabilidade:** Definição de tipos para middleware de validação.

**Interfaces:**
```typescript
export interface ValidationError {
  field: string;
  message: string;
  value?: any;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}
```

## Padrões de Implementação

### 1. Naming Conventions
- **Interfaces:** PascalCase (ex: `User`, `Vistoria`)
- **Types:** PascalCase (ex: `UserRole`, `VistoriaStatus`)
- **Enums:** PascalCase (ex: `UserRole`, `VistoriaStatus`)
- **Constants:** UPPER_SNAKE_CASE (ex: `MAX_FILE_SIZE`)

### 2. Estrutura de Arquivos
```
src/types/
├── index.ts          # Exports principais
├── entities.ts       # Tipos de entidades
├── requests.ts       # Tipos de request
├── responses.ts      # Tipos de response
├── config.ts         # Tipos de configuração
└── middleware.ts     # Tipos de middleware
```

### 3. Documentação
- Comentários JSDoc para interfaces complexas
- Exemplos de uso quando apropriado
- Descrição de campos obrigatórios
- Validações e constraints

## Validação e Constraints

### 1. Validações de Tipo
- Verificação de tipos em runtime
- Validação de campos obrigatórios
- Verificação de formatos (email, telefone, etc.)
- Validação de ranges e limites

### 2. Constraints de Negócio
- Validação de regras específicas
- Verificação de dependências
- Validação de estados
- Controle de integridade

## Extensibilidade

### 1. Novos Types
- Estrutura modular para adição de novos tipos
- Reutilização de tipos base
- Extensão de interfaces existentes
- Criação de tipos específicos

### 2. Versionamento
- Controle de versão de tipos
- Compatibilidade com versões anteriores
- Migração de tipos
- Depreciação de tipos antigos

## Troubleshooting

### 1. Problemas Comuns
- Erros de tipo em runtime
- Incompatibilidade de interfaces
- Problemas de validação
- Erros de serialização

### 2. Soluções
- Verificação de tipos
- Revisão de interfaces
- Testes de validação
- Debugging de serialização

## Próximos Passos

### 1. Melhorias Planejadas
- Implementação de validação automática
- Adição de tipos para novos recursos
- Implementação de versionamento
- Otimização de performance

### 2. Novos Types
- Types para relatórios
- Types para notificações
- Types para auditoria
- Types para configurações

### 3. Integração
- Integração com sistemas externos
- Integração com serviços de terceiros
- Integração com sistemas de validação
- Integração com sistemas de monitoramento
