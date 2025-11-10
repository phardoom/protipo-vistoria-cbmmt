# Guia de Hooks Frontend - Sistema de Auto Vistoria Digital CBMMT

## Visão Geral

Este documento apresenta todos os hooks customizados do frontend, detalhando seus parâmetros, retornos, exemplos de uso e casos de aplicação. Os hooks seguem as melhores práticas do React e são otimizados para performance e reutilização.

## Hooks de Autenticação

### useAuth

Hook principal para gerenciamento de autenticação e estado do usuário.

**Localização**: `src/hooks/useAuth.ts`

**Interface**:
```typescript
interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
  isAuthenticated: boolean;
  error: string | null;
}
```

**Parâmetros**: Nenhum (usa contexto interno)

**Retorno**:
- `user`: Dados do usuário autenticado ou null
- `token`: Token JWT atual ou null
- `login`: Função para fazer login
- `logout`: Função para fazer logout
- `loading`: Estado de carregamento
- `isAuthenticated`: Boolean indicando se está autenticado
- `error`: Mensagem de erro atual

**Exemplo de Uso**:
```tsx
import { useAuth } from '../hooks/useAuth';

const LoginForm = () => {
  const { login, loading, error } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password);
      // Redirecionamento automático após login
    } catch (err) {
      // Erro já está disponível em error
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Senha"
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Entrando...' : 'Entrar'}
      </button>
      {error && <div className="error">{error}</div>}
    </form>
  );
};
```

**Casos de Uso**:
- Login/logout de usuários
- Verificação de autenticação
- Acesso aos dados do usuário
- Controle de estado de carregamento

---

### useAdmin

Hook para verificação de permissões administrativas.

**Localização**: `src/hooks/useAdmin.ts`

**Interface**:
```typescript
interface AdminHook {
  isAdmin: boolean;
  canManageUsers: boolean;
  canApproveVistorias: boolean;
  canViewReports: boolean;
  canManagePscip: boolean;
}
```

**Parâmetros**: Nenhum (usa contexto de autenticação)

**Retorno**:
- `isAdmin`: Boolean indicando se é administrador
- `canManageUsers`: Pode gerenciar usuários
- `canApproveVistorias`: Pode aprovar vistorias
- `canViewReports`: Pode visualizar relatórios
- `canManagePscip`: Pode gerenciar processos PSCIP

**Exemplo de Uso**:
```tsx
import { useAdmin } from '../hooks/useAdmin';

const Dashboard = () => {
  const { isAdmin, canManageUsers, canApproveVistorias } = useAdmin();

  return (
    <div>
      <h1>Dashboard</h1>
      
      {isAdmin && (
        <div className="admin-section">
          <h2>Área Administrativa</h2>
          
          {canManageUsers && (
            <button onClick={() => navigate('/responsaveis')}>
              Gerenciar Responsáveis
            </button>
          )}
          
          {canApproveVistorias && (
            <button onClick={() => navigate('/aprovacoes')}>
              Aprovar Vistorias
            </button>
          )}
        </div>
      )}
    </div>
  );
};
```

**Casos de Uso**:
- Controle de acesso a funcionalidades administrativas
- Renderização condicional de componentes
- Validação de permissões antes de ações

## Hooks de Vistoria

### useAutoVistoriaStarter

Hook para inicialização de vistorias a partir de processos PSCIP.

**Localização**: `src/hooks/useAutoVistoriaStarter.ts`

**Interface**:
```typescript
interface AutoVistoriaStarterHook {
  startVistoria: (pscipProcessId: string) => Promise<Vistoria>;
  loading: boolean;
  error: string | null;
  success: boolean;
}
```

**Parâmetros**: Nenhum

**Retorno**:
- `startVistoria`: Função para iniciar vistoria
- `loading`: Estado de carregamento
- `error`: Mensagem de erro
- `success`: Boolean indicando sucesso

**Exemplo de Uso**:
```tsx
import { useAutoVistoriaStarter } from '../hooks/useAutoVistoriaStarter';

const PscipProcessCard = ({ processo }) => {
  const { startVistoria, loading, error } = useAutoVistoriaStarter();
  const navigate = useNavigate();

  const handleStartVistoria = async () => {
    try {
      const vistoria = await startVistoria(processo.id);
      navigate(`/vistoria/${vistoria.id}`);
    } catch (err) {
      // Erro já está disponível em error
    }
  };

  return (
    <div className="pscip-card">
      <h3>{processo.numeroProcesso}</h3>
      <p>{processo.edificacao.endereco}</p>
      
      <button 
        onClick={handleStartVistoria}
        disabled={loading || !processo.autoVistoriaElegivel}
      >
        {loading ? 'Iniciando...' : 'Iniciar Vistoria'}
      </button>
      
      {error && <div className="error">{error}</div>}
    </div>
  );
};
```

**Casos de Uso**:
- Inicialização de vistorias
- Validação de elegibilidade
- Redirecionamento após criação

---

### useVistoriaProgress

Hook para acompanhamento do progresso da vistoria.

**Localização**: `src/hooks/useVistoriaProgress.ts`

**Interface**:
```typescript
interface VistoriaProgressHook {
  progresso: number;
  totalItens: number;
  itensRespondidos: number;
  itensObrigatorios: number;
  itensObrigatoriosRespondidos: number;
  updateProgress: () => void;
  loading: boolean;
}
```

**Parâmetros**:
- `vistoriaId`: string - ID da vistoria

**Retorno**:
- `progresso`: Porcentagem de progresso (0-100)
- `totalItens`: Total de itens do checklist
- `itensRespondidos`: Itens já respondidos
- `itensObrigatorios`: Itens obrigatórios
- `itensObrigatoriosRespondidos`: Itens obrigatórios respondidos
- `updateProgress`: Função para atualizar progresso
- `loading`: Estado de carregamento

**Exemplo de Uso**:
```tsx
import { useVistoriaProgress } from '../hooks/useVistoriaProgress';

const ChecklistProgress = ({ vistoriaId }) => {
  const { 
    progresso, 
    totalItens, 
    itensRespondidos, 
    updateProgress 
  } = useVistoriaProgress(vistoriaId);

  useEffect(() => {
    updateProgress();
  }, []);

  return (
    <div className="progress-container">
      <div className="progress-bar">
        <div 
          className="progress-fill" 
          style={{ width: `${progresso}%` }}
        />
      </div>
      <span className="progress-text">
        {itensRespondidos}/{totalItens} itens respondidos ({progresso}%)
      </span>
    </div>
  );
};
```

**Casos de Uso**:
- Exibição de progresso visual
- Validação de completude
- Atualização em tempo real

## Hooks de Mídia

### useCamera

Hook para captura de fotos com câmera do dispositivo.

**Localização**: `src/hooks/useCamera.ts`

**Interface**:
```typescript
interface CameraHook {
  capturePhoto: () => Promise<PhotoData>;
  hasPermission: boolean;
  requestPermission: () => Promise<boolean>;
  error: string | null;
  loading: boolean;
}
```

**Parâmetros**: Nenhum

**Retorno**:
- `capturePhoto`: Função para capturar foto
- `hasPermission`: Boolean indicando permissão
- `requestPermission`: Função para solicitar permissão
- `error`: Mensagem de erro
- `loading`: Estado de carregamento

**Exemplo de Uso**:
```tsx
import { useCamera } from '../hooks/useCamera';

const PhotoCapture = ({ onPhotoCaptured }) => {
  const { 
    capturePhoto, 
    hasPermission, 
    requestPermission, 
    error, 
    loading 
  } = useCamera();

  const handleCapture = async () => {
    if (!hasPermission) {
      const granted = await requestPermission();
      if (!granted) return;
    }

    try {
      const photoData = await capturePhoto();
      onPhotoCaptured(photoData);
    } catch (err) {
      // Erro já está disponível em error
    }
  };

  return (
    <div className="photo-capture">
      <button 
        onClick={handleCapture}
        disabled={loading}
      >
        {loading ? 'Capturando...' : 'Capturar Foto'}
      </button>
      
      {!hasPermission && (
        <p className="permission-warning">
          Permissão de câmera necessária
        </p>
      )}
      
      {error && <div className="error">{error}</div>}
    </div>
  );
};
```

**Casos de Uso**:
- Captura de fotos durante vistoria
- Validação de permissões
- Upload de evidências fotográficas

---

### useGeolocation

Hook para obtenção de coordenadas GPS.

**Localização**: `src/hooks/useGeolocation.ts`

**Interface**:
```typescript
interface GeolocationHook {
  getCurrentPosition: () => Promise<Coordinates>;
  hasPermission: boolean;
  requestPermission: () => Promise<boolean>;
  error: string | null;
  loading: boolean;
  accuracy: number | null;
}
```

**Parâmetros**: Nenhum

**Retorno**:
- `getCurrentPosition`: Função para obter coordenadas
- `hasPermission`: Boolean indicando permissão
- `requestPermission`: Função para solicitar permissão
- `error`: Mensagem de erro
- `loading`: Estado de carregamento
- `accuracy`: Precisão da localização em metros

**Exemplo de Uso**:
```tsx
import { useGeolocation } from '../hooks/useGeolocation';

const LocationCapture = ({ onLocationCaptured }) => {
  const { 
    getCurrentPosition, 
    hasPermission, 
    requestPermission, 
    error, 
    loading,
    accuracy 
  } = useGeolocation();

  const handleGetLocation = async () => {
    if (!hasPermission) {
      const granted = await requestPermission();
      if (!granted) return;
    }

    try {
      const coords = await getCurrentPosition();
      onLocationCaptured(coords);
    } catch (err) {
      // Erro já está disponível em error
    }
  };

  return (
    <div className="location-capture">
      <button 
        onClick={handleGetLocation}
        disabled={loading}
      >
        {loading ? 'Obtendo localização...' : 'Obter Localização'}
      </button>
      
      {accuracy && (
        <p className="accuracy-info">
          Precisão: {accuracy}m
        </p>
      )}
      
      {!hasPermission && (
        <p className="permission-warning">
          Permissão de localização necessária
        </p>
      )}
      
      {error && <div className="error">{error}</div>}
    </div>
  );
};
```

**Casos de Uso**:
- Georreferenciamento de fotos
- Validação de localização
- Rastreamento de vistorias

## Hooks de Filtros e Busca

### usePscipFilters

Hook para filtros de processos PSCIP.

**Localização**: `src/hooks/usePscipFilters.ts`

**Interface**:
```typescript
interface PscipFilters {
  status?: 'aprovado' | 'pendente' | 'reprovado';
  risco?: 'baixo' | 'medio' | 'alto';
  cidade?: string;
  dataAprovacaoInicio?: Date;
  dataAprovacaoFim?: Date;
}

interface PscipFiltersHook {
  filters: PscipFilters;
  setFilters: (filters: PscipFilters) => void;
  clearFilters: () => void;
  filteredProcesses: PscipProcess[];
  loading: boolean;
}
```

**Parâmetros**: Nenhum

**Retorno**:
- `filters`: Filtros atuais
- `setFilters`: Função para atualizar filtros
- `clearFilters`: Função para limpar filtros
- `filteredProcesses`: Processos filtrados
- `loading`: Estado de carregamento

**Exemplo de Uso**:
```tsx
import { usePscipFilters } from '../hooks/usePscipFilters';

const PscipList = () => {
  const { 
    filters, 
    setFilters, 
    clearFilters, 
    filteredProcesses, 
    loading 
  } = usePscipFilters();

  const handleStatusChange = (status: string) => {
    setFilters({ ...filters, status });
  };

  const handleCityChange = (cidade: string) => {
    setFilters({ ...filters, cidade });
  };

  return (
    <div className="pscip-list">
      <div className="filters">
        <select 
          value={filters.status || ''} 
          onChange={(e) => handleStatusChange(e.target.value)}
        >
          <option value="">Todos os status</option>
          <option value="aprovado">Aprovado</option>
          <option value="pendente">Pendente</option>
          <option value="reprovado">Reprovado</option>
        </select>
        
        <input
          type="text"
          placeholder="Cidade"
          value={filters.cidade || ''}
          onChange={(e) => handleCityChange(e.target.value)}
        />
        
        <button onClick={clearFilters}>
          Limpar Filtros
        </button>
      </div>
      
      {loading ? (
        <div>Carregando...</div>
      ) : (
        <div className="processes">
          {filteredProcesses.map(processo => (
            <PscipProcessCard key={processo.id} processo={processo} />
          ))}
        </div>
      )}
    </div>
  );
};
```

**Casos de Uso**:
- Filtros dinâmicos de processos
- Busca por critérios específicos
- Limpeza de filtros

---

### useVistoriaFilters

Hook para filtros de vistorias.

**Localização**: `src/hooks/useVistoriaFilters.ts`

**Interface**:
```typescript
interface VistoriaFilters {
  status?: string;
  responsavelTecnicoId?: string;
  cidade?: string;
  dataInicioInicio?: Date;
  dataInicioFim?: Date;
  tipoOcupacao?: string;
}

interface VistoriaFiltersHook {
  filters: VistoriaFilters;
  setFilters: (filters: VistoriaFilters) => void;
  clearFilters: () => void;
  filteredVistorias: Vistoria[];
  loading: boolean;
}
```

**Exemplo de Uso**:
```tsx
import { useVistoriaFilters } from '../hooks/useVistoriaFilters';

const VistoriaList = () => {
  const { filters, setFilters, filteredVistorias } = useVistoriaFilters();

  return (
    <div>
      <select 
        value={filters.status || ''}
        onChange={(e) => setFilters({ ...filters, status: e.target.value })}
      >
        <option value="">Todos os status</option>
        <option value="aguardando_responsavel">Aguardando Responsável</option>
        <option value="em_execucao">Em Execução</option>
        <option value="aguardando_aprovacao">Aguardando Aprovação</option>
      </select>
      
      {filteredVistorias.map(vistoria => (
        <VistoriaCard key={vistoria.id} vistoria={vistoria} />
      ))}
    </div>
  );
};
```

## Hooks de Formulários

### useFormValidation

Hook para validação de formulários.

**Localização**: `src/hooks/useFormValidation.ts`

**Interface**:
```typescript
interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: any) => string | null;
}

interface FormValidationHook {
  errors: Record<string, string>;
  validateField: (field: string, value: any) => string | null;
  validateForm: (data: Record<string, any>) => boolean;
  clearErrors: () => void;
  setError: (field: string, message: string) => void;
}
```

**Parâmetros**:
- `rules`: Record<string, ValidationRule> - Regras de validação

**Exemplo de Uso**:
```tsx
import { useFormValidation } from '../hooks/useFormValidation';

const ResponsavelForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    crea: '',
    telefone: ''
  });

  const { errors, validateField, validateForm, clearErrors } = useFormValidation({
    name: { required: true, minLength: 2 },
    email: { 
      required: true, 
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ 
    },
    crea: { 
      required: true, 
      pattern: /^\d{6}$/ 
    },
    telefone: { 
      pattern: /^\(\d{2}\)\s?\d{4,5}-?\d{4}$/ 
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    clearErrors();
    
    if (validateForm(formData)) {
      // Enviar formulário
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={formData.name}
        onChange={(e) => {
          setFormData({ ...formData, name: e.target.value });
          validateField('name', e.target.value);
        }}
        placeholder="Nome"
      />
      {errors.name && <span className="error">{errors.name}</span>}
      
      <input
        type="email"
        value={formData.email}
        onChange={(e) => {
          setFormData({ ...formData, email: e.target.value });
          validateField('email', e.target.value);
        }}
        placeholder="Email"
      />
      {errors.email && <span className="error">{errors.email}</span>}
      
      <button type="submit">Salvar</button>
    </form>
  );
};
```

## Hooks de API

### useApi

Hook genérico para chamadas de API.

**Localização**: `src/hooks/useApi.ts`

**Interface**:
```typescript
interface ApiHook<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  execute: (...args: any[]) => Promise<T>;
  reset: () => void;
}
```

**Parâmetros**:
- `apiFunction`: Função da API a ser executada

**Exemplo de Uso**:
```tsx
import { useApi } from '../hooks/useApi';
import { apiService } from '../services/api';

const VistoriaDetails = ({ vistoriaId }) => {
  const { data: vistoria, loading, error, execute } = useApi(
    () => apiService.getVistoria(vistoriaId)
  );

  useEffect(() => {
    execute();
  }, [vistoriaId]);

  if (loading) return <div>Carregando...</div>;
  if (error) return <div>Erro: {error}</div>;
  if (!vistoria) return <div>Vistoria não encontrada</div>;

  return (
    <div>
      <h1>Vistoria {vistoria.protocolo}</h1>
      <p>Status: {vistoria.status}</p>
    </div>
  );
};
```

---

### useApiMutation

Hook para operações de mutação (POST, PUT, DELETE).

**Localização**: `src/hooks/useApiMutation.ts`

**Interface**:
```typescript
interface ApiMutationHook<T, P> {
  mutate: (params: P) => Promise<T>;
  loading: boolean;
  error: string | null;
  success: boolean;
  reset: () => void;
}
```

**Exemplo de Uso**:
```tsx
import { useApiMutation } from '../hooks/useApiMutation';
import { apiService } from '../services/api';

const CreateResponsavel = () => {
  const { mutate, loading, error, success, reset } = useApiMutation(
    apiService.createResponsavel
  );

  const handleSubmit = async (formData) => {
    try {
      await mutate(formData);
      // Sucesso - redirecionar ou mostrar mensagem
    } catch (err) {
      // Erro já está disponível em error
    }
  };

  if (success) {
    return <div>Responsável criado com sucesso!</div>;
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* Campos do formulário */}
      <button type="submit" disabled={loading}>
        {loading ? 'Criando...' : 'Criar'}
      </button>
      {error && <div className="error">{error}</div>}
    </form>
  );
};
```

## Hooks de Utilitários

### useDebounce

Hook para debounce de valores.

**Localização**: `src/hooks/useDebounce.ts`

**Interface**:
```typescript
function useDebounce<T>(value: T, delay: number): T;
```

**Exemplo de Uso**:
```tsx
import { useDebounce } from '../hooks/useDebounce';

const SearchInput = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  useEffect(() => {
    if (debouncedSearchTerm) {
      // Executar busca
      performSearch(debouncedSearchTerm);
    }
  }, [debouncedSearchTerm]);

  return (
    <input
      type="text"
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
      placeholder="Buscar..."
    />
  );
};
```

---

### useLocalStorage

Hook para persistência em localStorage.

**Localização**: `src/hooks/useLocalStorage.ts`

**Interface**:
```typescript
function useLocalStorage<T>(
  key: string, 
  initialValue: T
): [T, (value: T) => void];
```

**Exemplo de Uso**:
```tsx
import { useLocalStorage } from '../hooks/useLocalStorage';

const Settings = () => {
  const [theme, setTheme] = useLocalStorage('theme', 'light');
  const [language, setLanguage] = useLocalStorage('language', 'pt-BR');

  return (
    <div>
      <select value={theme} onChange={(e) => setTheme(e.target.value)}>
        <option value="light">Claro</option>
        <option value="dark">Escuro</option>
      </select>
      
      <select value={language} onChange={(e) => setLanguage(e.target.value)}>
        <option value="pt-BR">Português</option>
        <option value="en-US">English</option>
      </select>
    </div>
  );
};
```

## Padrões de Implementação

### 1. Estrutura Padrão de Hook

```tsx
// Estrutura recomendada para hooks customizados
export const useCustomHook = (param?: any) => {
  // Estados locais
  const [state, setState] = useState(initialValue);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Funções principais
  const mainFunction = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await someAsyncOperation();
      setState(result);
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [dependencies]);

  // Efeitos
  useEffect(() => {
    // Efeitos secundários
  }, [dependencies]);

  // Retorno
  return {
    state,
    loading,
    error,
    mainFunction,
    // Outros valores/funções
  };
};
```

### 2. Tratamento de Erros

```tsx
// Padrão de tratamento de erros em hooks
const useApiHook = () => {
  const [error, setError] = useState<string | null>(null);

  const handleError = useCallback((err: any) => {
    const message = err.response?.data?.error || err.message || 'Erro desconhecido';
    setError(message);
    console.error('API Error:', err);
  }, []);

  const execute = useCallback(async () => {
    try {
      setError(null);
      return await apiCall();
    } catch (err) {
      handleError(err);
      throw err;
    }
  }, []);

  return { error, execute };
};
```

### 3. Otimização de Performance

```tsx
// Uso de useCallback e useMemo para otimização
const useOptimizedHook = (data: any[]) => {
  const processedData = useMemo(() => {
    return data.map(item => processItem(item));
  }, [data]);

  const handleClick = useCallback((id: string) => {
    // Lógica do clique
  }, []);

  return { processedData, handleClick };
};
```

## Conclusão

Os hooks customizados do sistema fornecem:

- **Reutilização**: Lógica compartilhada entre componentes
- **Separação de Responsabilidades**: Lógica de negócio separada da UI
- **Performance**: Otimizações com useCallback e useMemo
- **Consistência**: Padrões uniformes de tratamento de estado
- **Manutenibilidade**: Código organizado e testável
- **TypeScript**: Tipagem forte para melhor DX

Esta estrutura de hooks garante um desenvolvimento eficiente e uma experiência de usuário consistente em todo o sistema.
