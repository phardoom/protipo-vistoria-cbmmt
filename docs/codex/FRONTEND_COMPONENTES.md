# Guia de Componentes Frontend - Sistema de Auto Vistoria Digital CBMMT

## Visão Geral

Este documento apresenta o catálogo completo de componentes do frontend, organizados segundo a metodologia Atomic Design. Cada componente é documentado com suas props, variantes, exemplos de uso e responsabilidades.

## Estrutura Atomic Design

O sistema segue rigorosamente a metodologia Atomic Design, organizando componentes em três níveis:

```mermaid
graph TD
    subgraph "Atomic Design Structure"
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

## Atoms (Componentes Básicos)

### Button

Componente básico de botão com diferentes variantes e tamanhos.

**Localização**: `src/components/atoms/Button.tsx`

**Props**:
```typescript
interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'text';
  size?: 'small' | 'medium' | 'large';
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  disabled?: boolean;
}
```

**Variantes**:
- `primary`: Botão principal (azul)
- `secondary`: Botão secundário (cinza)
- `outline`: Botão com borda
- `text`: Botão apenas texto

**Tamanhos**:
- `small`: Pequeno (px-3 py-1.5)
- `medium`: Médio (px-4 py-2)
- `large`: Grande (px-6 py-3)

**Exemplo de Uso**:
```tsx
<Button 
  variant="primary" 
  size="medium" 
  onClick={() => console.log('Clicked')}
>
  Salvar Vistoria
</Button>
```

---

### AngularButton

Componente de botão no estilo Angular Material Design.

**Localização**: `src/components/atoms/AngularButton.tsx`

**Props**:
```typescript
interface AngularButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'text';
  size?: 'small' | 'medium' | 'large';
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  disabled?: boolean;
}
```

**Características**:
- Classes CSS `mat-button` e `mat-ripple`
- Efeito ripple ao clicar
- Transições suaves
- Foco acessível

**Exemplo de Uso**:
```tsx
<AngularButton 
  variant="primary" 
  size="large"
  onClick={() => navigate('/vistorias')}
>
  <FileText className="h-5 w-5 mr-3" />
  Ver Todas as Vistorias
</AngularButton>
```

---

### Input

Componente de campo de entrada de texto.

**Localização**: `src/components/atoms/Input.tsx`

**Props**:
```typescript
interface InputProps {
  type?: 'text' | 'email' | 'password' | 'number' | 'tel';
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  label?: string;
}
```

**Exemplo de Uso**:
```tsx
<Input
  type="email"
  label="Email"
  placeholder="Digite seu email"
  value={email}
  onChange={setEmail}
  required
  error={emailError}
/>
```

---

### Card

Componente de cartão básico.

**Localização**: `src/components/atoms/Card.tsx`

**Props**:
```typescript
interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'small' | 'medium' | 'large';
  shadow?: 'none' | 'small' | 'medium' | 'large';
}
```

**Exemplo de Uso**:
```tsx
<Card padding="medium" shadow="medium">
  <h3>Título do Card</h3>
  <p>Conteúdo do card</p>
</Card>
```

---

### AngularCard

Componente de cartão no estilo Angular Material Design.

**Localização**: `src/components/atoms/AngularCard.tsx`

**Props**:
```typescript
interface AngularCardProps {
  children: React.ReactNode;
  className?: string;
  elevation?: 1 | 2 | 3 | 4 | 5;
  padding?: 'none' | 'small' | 'medium' | 'large';
}
```

**Características**:
- Classes CSS `mat-card` e `mat-elevation-*`
- Elevação configurável (1-5)
- Transições suaves de sombra
- Padding configurável

**Exemplo de Uso**:
```tsx
<AngularCard elevation={3} padding="medium">
  <h2 className="mat-title">Ações Disponíveis</h2>
  <p className="mat-body-2">Gerencie vistorias e responsáveis técnicos</p>
</AngularCard>
```

---

### Badge

Componente de badge/etiqueta.

**Localização**: `src/components/atoms/Badge.tsx`

**Props**:
```typescript
interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
  size?: 'small' | 'medium';
  className?: string;
}
```

**Exemplo de Uso**:
```tsx
<Badge variant="success" size="small">
  Aprovada
</Badge>
```

---

### AngularChip

Componente de chip no estilo Angular Material Design.

**Localização**: `src/components/atoms/AngularChip.tsx`

**Props**:
```typescript
interface AngularChipProps {
  children: React.ReactNode;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  size?: 'small' | 'medium';
  className?: string;
  removable?: boolean;
  onRemove?: () => void;
}
```

**Características**:
- Classe CSS `mat-chip`
- Variantes de cor configuráveis
- Opção de remoção com botão X
- Tamanhos pequeno e médio

**Exemplo de Uso**:
```tsx
<AngularChip variant="primary" size="small">
  0
</AngularChip>
```

---

### Loading

Componente de loading/spinner.

**Localização**: `src/components/atoms/Loading.tsx`

**Props**:
```typescript
interface LoadingProps {
  size?: 'small' | 'medium' | 'large';
  text?: string;
  className?: string;
}
```

**Exemplo de Uso**:
```tsx
<Loading size="medium" text="Carregando vistorias..." />
```

## Molecules (Componentes Compostos)

### FormField

Componente de campo de formulário com label e validação.

**Localização**: `src/components/molecules/FormField.tsx`

**Props**:
```typescript
interface FormFieldProps {
  label: string;
  children: React.ReactNode;
  error?: string;
  required?: boolean;
  className?: string;
}
```

**Exemplo de Uso**:
```tsx
<FormField label="Email" required error={emailError}>
  <Input
    type="email"
    value={email}
    onChange={setEmail}
  />
</FormField>
```

---

### StatCard

Componente de cartão de estatística.

**Localização**: `src/components/molecules/StatCard.tsx`

**Props**:
```typescript
interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  className?: string;
}
```

**Exemplo de Uso**:
```tsx
<StatCard
  title="Vistorias Hoje"
  value="5"
  subtitle="+2 em relação a ontem"
  icon={<FileText className="h-6 w-6" />}
  trend="up"
/>
```

---

### StatusBadge

Componente de badge de status com cores específicas.

**Localização**: `src/components/molecules/StatusBadge.tsx`

**Props**:
```typescript
interface StatusBadgeProps {
  status: 'aguardando_responsavel' | 'em_execucao' | 'aguardando_aprovacao' | 'aprovada' | 'reprovada';
  className?: string;
}
```

**Mapeamento de Status**:
- `aguardando_responsavel`: Cinza
- `em_execucao`: Azul
- `aguardando_aprovacao`: Amarelo
- `aprovada`: Verde
- `reprovada`: Vermelho

**Exemplo de Uso**:
```tsx
<StatusBadge status="em_execucao" />
```

---

### ChecklistItem

Componente de item do checklist.

**Localização**: `src/components/molecules/ChecklistItem.tsx`

**Props**:
```typescript
interface ChecklistItemProps {
  item: {
    id: string;
    categoria: string;
    descricao: string;
    obrigatorio: boolean;
    tipoResposta: 'sim_nao' | 'texto' | 'multipla_escolha';
    opcoes?: string[];
  };
  resposta?: string;
  observacao?: string;
  onChange: (resposta: string, observacao?: string) => void;
  disabled?: boolean;
}
```

**Exemplo de Uso**:
```tsx
<ChecklistItem
  item={checklistItem}
  resposta={resposta}
  observacao={observacao}
  onChange={(resposta, obs) => handleResponseChange(item.id, resposta, obs)}
/>
```

---

### PhotoCard

Componente de cartão de foto com metadados.

**Localização**: `src/components/molecules/PhotoCard.tsx`

**Props**:
```typescript
interface PhotoCardProps {
  foto: {
    id: string;
    url: string;
    latitude: number;
    longitude: number;
    timestamp: Date;
    descricao?: string;
  };
  onRemove?: () => void;
  onEdit?: () => void;
  showActions?: boolean;
}
```

**Exemplo de Uso**:
```tsx
<PhotoCard
  foto={foto}
  onRemove={() => removePhoto(foto.id)}
  onEdit={() => editPhoto(foto.id)}
  showActions={true}
/>
```

---

### PhotoEvidence

Componente de evidência fotográfica com captura.

**Localização**: `src/components/molecules/PhotoEvidence.tsx`

**Props**:
```typescript
interface PhotoEvidenceProps {
  fotos: Foto[];
  onAddPhoto: (foto: Omit<Foto, 'id'>) => void;
  onRemovePhoto: (id: string) => void;
  maxPhotos?: number;
  disabled?: boolean;
}
```

**Exemplo de Uso**:
```tsx
<PhotoEvidence
  fotos={fotos}
  onAddPhoto={addPhoto}
  onRemovePhoto={removePhoto}
  maxPhotos={10}
/>
```

---

### PhotoGallery

Componente de galeria de fotos.

**Localização**: `src/components/molecules/PhotoGallery.tsx`

**Props**:
```typescript
interface PhotoGalleryProps {
  fotos: Foto[];
  onRemove?: (id: string) => void;
  onEdit?: (id: string) => void;
  showActions?: boolean;
  columns?: number;
}
```

**Exemplo de Uso**:
```tsx
<PhotoGallery
  fotos={fotos}
  onRemove={removePhoto}
  onEdit={editPhoto}
  showActions={true}
  columns={3}
/>
```

---

### StepsNavigation

Componente de navegação por etapas.

**Localização**: `src/components/molecules/StepsNavigation.tsx`

**Props**:
```typescript
interface StepsNavigationProps {
  steps: {
    id: string;
    title: string;
    description?: string;
    completed?: boolean;
    current?: boolean;
  }[];
  onStepClick?: (stepId: string) => void;
  className?: string;
}
```

**Exemplo de Uso**:
```tsx
<StepsNavigation
  steps={[
    { id: 'checklist', title: 'Checklist', completed: true },
    { id: 'fotos', title: 'Fotos', current: true },
    { id: 'finalizar', title: 'Finalizar', completed: false }
  ]}
  onStepClick={handleStepClick}
/>
```

---

### ChecklistStep

Componente de etapa do checklist.

**Localização**: `src/components/molecules/ChecklistStep.tsx`

**Props**:
```typescript
interface ChecklistStepProps {
  checklist: ChecklistItem[];
  responses: ChecklistResponse[];
  onResponseChange: (itemId: string, resposta: string, observacao?: string) => void;
  progresso: number;
  disabled?: boolean;
}
```

**Exemplo de Uso**:
```tsx
<ChecklistStep
  checklist={checklist}
  responses={responses}
  onResponseChange={handleResponseChange}
  progresso={75}
/>
```

---

### AngularList

Componente de lista no estilo Angular Material Design.

**Localização**: `src/components/molecules/AngularList.tsx`

**Props**:
```typescript
interface AngularListProps {
  children: React.ReactNode;
  className?: string;
}
```

**Características**:
- Classe CSS `mat-elevation-1`
- Fundo branco com bordas arredondadas
- Overflow hidden para bordas limpas

**Exemplo de Uso**:
```tsx
<AngularList>
  <AngularListItem onClick={() => navigate('/vistorias')}>
    <FileText className="h-5 w-5 mr-3" />
    Ver Todas as Vistorias
  </AngularListItem>
  <AngularListItem onClick={() => navigate('/responsaveis')}>
    <Users className="h-5 w-5 mr-3" />
    Gerenciar Responsáveis
  </AngularListItem>
</AngularList>
```

---

### AngularListItem

Componente de item de lista no estilo Angular Material Design.

**Localização**: `src/components/molecules/AngularList.tsx`

**Props**:
```typescript
interface AngularListItemProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
}
```

**Características**:
- Classe CSS `mat-list-item`
- Altura mínima de 48px (padrão Material Design)
- Hover effect
- Suporte a clique e estado desabilitado

**Exemplo de Uso**:
```tsx
<AngularListItem onClick={() => handleAction()}>
  <Icon className="h-5 w-5 mr-3" />
  Texto do item
</AngularListItem>
```

## Organisms (Componentes Complexos)

### Header

Componente de cabeçalho da aplicação.

**Localização**: `src/components/organisms/Header.tsx`

**Props**:
```typescript
interface HeaderProps {
  user?: User;
  onLogout: () => void;
}
```

**Funcionalidades**:
- Logo da aplicação
- Navegação baseada no perfil do usuário
- Menu de usuário com logout
- Responsivo para mobile

**Exemplo de Uso**:
```tsx
<Header
  user={user}
  onLogout={handleLogout}
/>
```

---

### ResponsavelForm

Formulário completo para criação/edição de responsáveis técnicos.

**Localização**: `src/components/organisms/ResponsavelForm.tsx`

**Props**:
```typescript
interface ResponsavelFormProps {
  responsavel?: ResponsavelTecnico;
  onSubmit: (data: ResponsavelTecnicoFormData) => void;
  onCancel: () => void;
  loading?: boolean;
  errors?: Record<string, string>;
}
```

**Campos**:
- Nome completo
- Email (único)
- CREA (único)
- Telefone
- Status

**Exemplo de Uso**:
```tsx
<ResponsavelForm
  responsavel={editingResponsavel}
  onSubmit={handleSubmit}
  onCancel={handleCancel}
  loading={isSubmitting}
  errors={formErrors}
/>
```

---

### PscipFilterSection

Seção de filtros para processos PSCIP.

**Localização**: `src/components/organisms/PscipFilterSection.tsx`

**Props**:
```typescript
interface PscipFilterSectionProps {
  filters: PscipFilters;
  onFiltersChange: (filters: PscipFilters) => void;
  onClearFilters: () => void;
}
```

**Filtros Disponíveis**:
- Status (aprovado, pendente, reprovado)
- Risco (baixo, médio, alto)
- Cidade
- Data de aprovação

**Exemplo de Uso**:
```tsx
<PscipFilterSection
  filters={filters}
  onFiltersChange={setFilters}
  onClearFilters={clearFilters}
/>
```

---

### PscipProcessCard

Cartão de processo PSCIP com ações.

**Localização**: `src/components/organisms/PscipProcessCard.tsx`

**Props**:
```typescript
interface PscipProcessCardProps {
  processo: PscipProcess;
  onIniciarVistoria: (processoId: string) => void;
  onVerDetalhes: (processoId: string) => void;
  disabled?: boolean;
}
```

**Informações Exibidas**:
- Número do processo
- Dados da edificação
- Status e risco
- RT responsável
- Data de aprovação

**Exemplo de Uso**:
```tsx
<PscipProcessCard
  processo={processo}
  onIniciarVistoria={handleIniciarVistoria}
  onVerDetalhes={handleVerDetalhes}
/>
```

---

### VistoriaForm

Formulário completo de vistoria.

**Localização**: `src/components/organisms/VistoriaForm.tsx`

**Props**:
```typescript
interface VistoriaFormProps {
  vistoria?: Vistoria;
  checklist: ChecklistItem[];
  fotos: Foto[];
  onChecklistChange: (responses: ChecklistResponse[]) => void;
  onPhotoAdd: (foto: Omit<Foto, 'id'>) => void;
  onPhotoRemove: (id: string) => void;
  onFinalizar: (observacoes: string) => void;
  loading?: boolean;
  disabled?: boolean;
}
```

**Funcionalidades**:
- Checklist interativo
- Captura de fotos com GPS
- Validação em tempo real
- Progresso visual
- Finalização com observações

**Exemplo de Uso**:
```tsx
<VistoriaForm
  vistoria={vistoria}
  checklist={checklist}
  fotos={fotos}
  onChecklistChange={handleChecklistChange}
  onPhotoAdd={handlePhotoAdd}
  onPhotoRemove={handlePhotoRemove}
  onFinalizar={handleFinalizar}
  loading={isSubmitting}
/>
```

## Componentes de Layout

### ProtectedRoute

Componente de rota protegida.

**Localização**: `src/components/ProtectedRoute.tsx`

**Props**:
```typescript
interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'responsavel_tecnico';
  fallback?: React.ReactNode;
}
```

**Funcionalidades**:
- Verificação de autenticação
- Verificação de permissões por role
- Redirecionamento para login
- Fallback customizável

**Exemplo de Uso**:
```tsx
<ProtectedRoute requiredRole="admin">
  <AdminDashboard />
</ProtectedRoute>
```

## Hooks Customizados

### useAuth

Hook para gerenciamento de autenticação.

**Localização**: `src/hooks/useAuth.ts`

**Retorno**:
```typescript
interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
  isAuthenticated: boolean;
}
```

**Exemplo de Uso**:
```tsx
const { user, login, logout, isAuthenticated } = useAuth();
```

### useAdmin

Hook para verificação de permissões administrativas.

**Localização**: `src/hooks/useAdmin.ts`

**Retorno**:
```typescript
interface AdminHook {
  isAdmin: boolean;
  canManageUsers: boolean;
  canApproveVistorias: boolean;
  canViewReports: boolean;
}
```

**Exemplo de Uso**:
```tsx
const { isAdmin, canManageUsers } = useAdmin();
```

### useAutoVistoriaStarter

Hook para inicialização de vistorias.

**Localização**: `src/hooks/useAutoVistoriaStarter.ts`

**Retorno**:
```typescript
interface AutoVistoriaStarterHook {
  startVistoria: (pscipProcessId: string) => Promise<Vistoria>;
  loading: boolean;
  error: string | null;
}
```

**Exemplo de Uso**:
```tsx
const { startVistoria, loading } = useAutoVistoriaStarter();
```

### useCamera

Hook para captura de fotos.

**Localização**: `src/hooks/useCamera.ts`

**Retorno**:
```typescript
interface CameraHook {
  capturePhoto: () => Promise<PhotoData>;
  hasPermission: boolean;
  requestPermission: () => Promise<boolean>;
  error: string | null;
}
```

**Exemplo de Uso**:
```tsx
const { capturePhoto, hasPermission, requestPermission } = useCamera();
```

### useGeolocation

Hook para obtenção de coordenadas GPS.

**Localização**: `src/hooks/useGeolocation.ts`

**Retorno**:
```typescript
interface GeolocationHook {
  getCurrentPosition: () => Promise<Coordinates>;
  hasPermission: boolean;
  requestPermission: () => Promise<boolean>;
  error: string | null;
}
```

**Exemplo de Uso**:
```tsx
const { getCurrentPosition, hasPermission } = useGeolocation();
```

### usePscipFilters

Hook para filtros de processos PSCIP.

**Localização**: `src/hooks/usePscipFilters.ts`

**Retorno**:
```typescript
interface PscipFiltersHook {
  filters: PscipFilters;
  setFilters: (filters: PscipFilters) => void;
  clearFilters: () => void;
  filteredProcesses: PscipProcess[];
}
```

**Exemplo de Uso**:
```tsx
const { filters, setFilters, clearFilters, filteredProcesses } = usePscipFilters();
```

## Contextos

### AuthContext

Contexto de autenticação global.

**Localização**: `src/contexts/AuthContext.tsx`

**Provider**:
```tsx
<AuthProvider>
  <App />
</AuthProvider>
```

**Uso**:
```tsx
const { user, login, logout } = useAuth();
```

### VistoriaContext

Contexto de estado da vistoria em execução.

**Localização**: `src/contexts/VistoriaContext.tsx`

**Provider**:
```tsx
<VistoriaProvider vistoria={vistoria}>
  <VistoriaForm />
</VistoriaProvider>
```

**Uso**:
```tsx
const { vistoria, updateVistoria, fotos, addFoto } = useVistoria();
```

## Estilos e Temas

### Angular Material CSS

Arquivo de estilos que simula Angular Material Design.

**Localização**: `src/angular-material.css`

**Características**:
- Elevações (mat-elevation-1 a mat-elevation-5)
- Tipografia (mat-headline, mat-title, mat-body-1, mat-body-2)
- Efeitos ripple (mat-ripple)
- Animações suaves
- Cores e espaçamentos consistentes

### Tailwind CSS

Framework CSS utilitário para estilos customizados.

**Configuração**: `tailwind.config.js`

**Cores Personalizadas**:
- Primary: Azul principal do sistema
- Success: Verde para sucesso
- Warning: Amarelo para avisos
- Error: Vermelho para erros

## Padrões de Uso

### 1. Composição de Componentes

```tsx
// Composição de atoms em molecules
const FormField = ({ label, children, error }) => (
  <div className="form-field">
    <label className="form-label">{label}</label>
    {children}
    {error && <span className="form-error">{error}</span>}
  </div>
);

// Composição de molecules em organisms
const VistoriaForm = () => (
  <div className="vistoria-form">
    <StepsNavigation steps={steps} />
    <ChecklistStep checklist={checklist} />
    <PhotoEvidence fotos={fotos} />
  </div>
);
```

### 2. Props Drilling vs Context

```tsx
// Use Context para dados globais
const { user } = useAuth();

// Use props para dados específicos do componente
<ChecklistItem item={item} onChange={handleChange} />
```

### 3. Responsividade

```tsx
// Use classes Tailwind responsivas
<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
  <Card className="lg:col-span-2">Conteúdo principal</Card>
  <Card>Sidebar</Card>
</div>
```

### 4. Acessibilidade

```tsx
// Sempre inclua labels e ARIA attributes
<button
  aria-label="Remover foto"
  onClick={handleRemove}
>
  <X className="h-4 w-4" />
</button>
```

## Conclusão

O sistema de componentes frontend segue rigorosamente os princípios do Atomic Design, proporcionando:

- **Reutilização**: Componentes bem definidos e reutilizáveis
- **Consistência**: Design system unificado
- **Manutenibilidade**: Separação clara de responsabilidades
- **Escalabilidade**: Fácil adição de novos componentes
- **Acessibilidade**: Componentes acessíveis por padrão
- **Performance**: Componentes otimizados e leves

Esta estrutura garante um desenvolvimento eficiente e uma experiência de usuário consistente em todo o sistema.
