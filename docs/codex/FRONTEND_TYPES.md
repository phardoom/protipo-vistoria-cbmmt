# Frontend - Types

## Visão Geral

Os tipos TypeScript definem a estrutura de dados e interfaces utilizadas no frontend. Eles garantem type safety, facilitam a manutenção e documentam a estrutura esperada dos dados, mantendo consistência com o backend.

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

// Tipos de paginação
export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
```

### 2. Types de Entidades

#### 2.1. User Types
**Responsabilidade:** Definição de tipos relacionados a usuários.

**Interfaces:**
```typescript
export interface User extends BaseEntity {
  email: string;
  name: string;
  role: 'admin' | 'user';
  isActive: boolean;
  lastLogin?: Date;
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
  user: User;
  expiresIn: number;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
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
  responsavelTecnico?: ResponsavelTecnico;
  edificacao: Edificacao;
  status: VistoriaStatus;
  observacoes?: string;
  fotos: Foto[];
  checklist: ChecklistItem[];
  latitude?: number;
  longitude?: number;
}

export type VistoriaStatus = 'pendente' | 'em_andamento' | 'concluida' | 'cancelada';

export interface Edificacao {
  nome: string;
  endereco: string;
  tipo: string;
  area: number;
  pavimentos: number;
  ocupacao: string;
  latitude?: number;
  longitude?: number;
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
  vistoriaId: string;
}

export interface ChecklistItem {
  id: string;
  descricao: string;
  categoria: string;
  status: ChecklistItemStatus;
  observacoes?: string;
  fotos?: string[];
  vistoriaId: string;
}

export type ChecklistItemStatus = 'pendente' | 'aprovado' | 'reprovado' | 'nao_aplicavel';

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
  status?: VistoriaStatus;
  observacoes?: string;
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
  responsavelTecnico?: ResponsavelTecnico;
  status: PscipStatus;
  dataInicio: Date;
  dataFim?: Date;
  observacoes?: string;
  documentos: Documento[];
}

export type PscipStatus = 'pendente' | 'em_andamento' | 'concluido' | 'cancelado';

export interface Documento {
  id: string;
  nome: string;
  tipo: string;
  url: string;
  dataUpload: Date;
  tamanho: number;
  processId: string;
}

export interface CreatePscipRequest {
  numero: string;
  edificacao: Edificacao;
  responsavelTecnicoId: string;
  dataInicio: Date;
  observacoes?: string;
}

export interface UpdatePscipRequest {
  numero?: string;
  edificacao?: Edificacao;
  responsavelTecnicoId?: string;
  status?: PscipStatus;
  dataInicio?: Date;
  dataFim?: Date;
  observacoes?: string;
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

#### 2.5. Checklist Types
**Responsabilidade:** Definição de tipos relacionados a checklists.

**Interfaces:**
```typescript
export interface Checklist extends BaseEntity {
  nome: string;
  descricao: string;
  categoria: string;
  itens: ChecklistItem[];
  isTemplate: boolean;
}

export interface CreateChecklistRequest {
  nome: string;
  descricao: string;
  categoria: string;
  itens: Omit<ChecklistItem, 'id' | 'vistoriaId'>[];
}

export interface UpdateChecklistRequest {
  nome?: string;
  descricao?: string;
  categoria?: string;
  itens?: Omit<ChecklistItem, 'id' | 'vistoriaId'>[];
}
```

### 3. Types de Componentes

#### 3.1. Component Props
**Responsabilidade:** Definição de props para componentes React.

**Interfaces:**
```typescript
export interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'text';
  size?: 'small' | 'medium' | 'large';
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  disabled?: boolean;
}

export interface InputProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  type?: 'text' | 'email' | 'password' | 'number' | 'tel';
  error?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export interface CardProps {
  children: React.ReactNode;
  className?: string;
  elevation?: 1 | 2 | 3 | 4 | 5;
  padding?: 'none' | 'small' | 'medium' | 'large';
}

export interface ChipProps {
  children: React.ReactNode;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  size?: 'small' | 'medium';
  className?: string;
  removable?: boolean;
  onRemove?: () => void;
}
```

#### 3.2. Form Types
**Responsabilidade:** Definição de tipos para formulários.

**Interfaces:**
```typescript
export interface FormFieldProps {
  label: string;
  name: string;
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'textarea' | 'select';
  value: any;
  onChange: (value: any) => void;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  options?: SelectOption[];
  placeholder?: string;
}

export interface SelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

export interface FormState<T> {
  values: T;
  errors: Partial<Record<keyof T, string>>;
  touched: Partial<Record<keyof T, boolean>>;
  isSubmitting: boolean;
  isValid: boolean;
}
```

### 4. Types de Context

#### 4.1. Auth Context
**Responsabilidade:** Definição de tipos para contexto de autenticação.

**Interfaces:**
```typescript
export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  register: (userData: RegisterRequest) => Promise<void>;
  refreshUser: () => Promise<void>;
}

export interface AuthProviderProps {
  children: React.ReactNode;
}
```

#### 4.2. Vistoria Context
**Responsabilidade:** Definição de tipos para contexto de vistoria.

**Interfaces:**
```typescript
export interface VistoriaContextType {
  vistorias: Vistoria[];
  currentVistoria: Vistoria | null;
  isLoading: boolean;
  error: string | null;
  loadVistorias: () => Promise<void>;
  loadVistoria: (id: string) => Promise<void>;
  createVistoria: (data: CreateVistoriaRequest) => Promise<void>;
  updateVistoria: (id: string, data: UpdateVistoriaRequest) => Promise<void>;
  deleteVistoria: (id: string) => Promise<void>;
  uploadPhoto: (vistoriaId: string, file: File) => Promise<string>;
  updateChecklistItem: (vistoriaId: string, itemId: string, status: ChecklistItemStatus, observacoes?: string) => Promise<void>;
}

export interface VistoriaProviderProps {
  children: React.ReactNode;
}
```

### 5. Types de Hooks

#### 5.1. Custom Hooks
**Responsabilidade:** Definição de tipos para hooks customizados.

**Interfaces:**
```typescript
export interface UseAuthReturn {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  register: (userData: RegisterRequest) => Promise<void>;
}

export interface UseApiReturn<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export interface UseFormReturn<T> {
  values: T;
  errors: Partial<Record<keyof T, string>>;
  touched: Partial<Record<keyof T, boolean>>;
  isSubmitting: boolean;
  isValid: boolean;
  setValue: (field: keyof T, value: any) => void;
  setError: (field: keyof T, error: string) => void;
  setTouched: (field: keyof T, touched: boolean) => void;
  handleSubmit: (onSubmit: (values: T) => Promise<void>) => (e: React.FormEvent) => Promise<void>;
  reset: () => void;
}
```

### 6. Types de Configuração

#### 6.1. Environment Types
**Responsabilidade:** Definição de tipos para variáveis de ambiente.

**Interfaces:**
```typescript
export interface EnvironmentConfig {
  VITE_API_URL: string;
  VITE_APP_NAME: string;
  VITE_APP_VERSION: string;
  VITE_ENVIRONMENT: 'development' | 'production' | 'test';
  VITE_GOOGLE_MAPS_API_KEY?: string;
  VITE_SENTRY_DSN?: string;
}
```

#### 6.2. App Config Types
**Responsabilidade:** Definição de tipos para configuração da aplicação.

**Interfaces:**
```typescript
export interface AppConfig {
  name: string;
  version: string;
  environment: string;
  apiUrl: string;
  features: {
    enableNotifications: boolean;
    enableOfflineMode: boolean;
    enableAnalytics: boolean;
  };
  limits: {
    maxFileSize: number;
    maxPhotosPerVistoria: number;
    maxDocumentsPerProcess: number;
  };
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
├── components.ts     # Tipos de componentes
├── forms.ts          # Tipos de formulários
├── context.ts        # Tipos de context
├── hooks.ts          # Tipos de hooks
└── config.ts         # Tipos de configuração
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
