# Guia de Contextos Frontend - Sistema de Auto Vistoria Digital CBMMT

## Visão Geral

Este documento apresenta os contextos React utilizados no sistema, detalhando sua implementação, uso e benefícios. Os contextos são fundamentais para o gerenciamento de estado global e compartilhamento de dados entre componentes.

## Contextos Implementados

### AuthContext

Contexto principal para gerenciamento de autenticação e estado do usuário.

**Localização**: `src/contexts/AuthContext.tsx`

**Interface**:
```typescript
interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'responsavel_tecnico';
  crea?: string;
  telefone?: string;
  status: 'ativo' | 'inativo' | 'pendente';
  createdAt: Date;
}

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

**Implementação**:
```tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiService } from '../services/api';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Verificar token ao inicializar
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      setToken(storedToken);
      validateToken(storedToken);
    } else {
      setLoading(false);
    }
  }, []);

  const validateToken = async (token: string) => {
    try {
      const userData = await apiService.getCurrentUser(token);
      setUser(userData);
    } catch (err) {
      // Token inválido
      localStorage.removeItem('token');
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await apiService.login(email, password);
      const { token: newToken, user: userData } = response;

      setToken(newToken);
      setUser(userData);
      localStorage.setItem('token', newToken);
    } catch (err: any) {
      setError(err.message || 'Erro ao fazer login');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
  };

  const value: AuthContextType = {
    user,
    token,
    login,
    logout,
    loading,
    isAuthenticated: !!user && !!token,
    error
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
```

**Uso**:
```tsx
// Provider na raiz da aplicação
import { AuthProvider } from './contexts/AuthContext';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Rotas da aplicação */}
        </Routes>
      </Router>
    </AuthProvider>
  );
}

// Hook em componentes
import { useAuth } from '../contexts/AuthContext';

const Dashboard = () => {
  const { user, logout, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  return (
    <div>
      <h1>Bem-vindo, {user?.name}</h1>
      <button onClick={logout}>Sair</button>
    </div>
  );
};
```

**Benefícios**:
- Estado de autenticação centralizado
- Persistência automática do token
- Validação automática ao inicializar
- Tratamento de erros consistente

---

### VistoriaContext

Contexto para gerenciamento do estado da vistoria em execução.

**Localização**: `src/contexts/VistoriaContext.tsx`

**Interface**:
```typescript
interface VistoriaContextType {
  vistoria: Vistoria | null;
  checklist: ChecklistItem[];
  responses: ChecklistResponse[];
  fotos: Foto[];
  progresso: number;
  loading: boolean;
  error: string | null;
  
  // Ações
  updateVistoria: (data: Partial<Vistoria>) => void;
  updateResponse: (itemId: string, resposta: string, observacao?: string) => void;
  addFoto: (foto: Omit<Foto, 'id'>) => Promise<void>;
  removeFoto: (fotoId: string) => void;
  finalizarVistoria: (observacoes: string) => Promise<void>;
  refreshData: () => Promise<void>;
}
```

**Implementação**:
```tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiService } from '../services/api';

const VistoriaContext = createContext<VistoriaContextType | undefined>(undefined);

interface VistoriaProviderProps {
  children: ReactNode;
  vistoriaId: string;
}

export const VistoriaProvider: React.FC<VistoriaProviderProps> = ({ 
  children, 
  vistoriaId 
}) => {
  const [vistoria, setVistoria] = useState<Vistoria | null>(null);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [responses, setResponses] = useState<ChecklistResponse[]>([]);
  const [fotos, setFotos] = useState<Foto[]>([]);
  const [progresso, setProgresso] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Carregar dados da vistoria
  useEffect(() => {
    if (vistoriaId) {
      loadVistoriaData();
    }
  }, [vistoriaId]);

  const loadVistoriaData = async () => {
    setLoading(true);
    setError(null);

    try {
      const [vistoriaData, checklistData] = await Promise.all([
        apiService.getVistoria(vistoriaId),
        apiService.getChecklistByTipo(vistoriaData.edificacao.tipoOcupacao)
      ]);

      setVistoria(vistoriaData);
      setChecklist(checklistData);
      setResponses(vistoriaData.checklist || []);
      setFotos(vistoriaData.fotos || []);
      
      calculateProgress();
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar vistoria');
    } finally {
      setLoading(false);
    }
  };

  const calculateProgress = () => {
    if (checklist.length === 0) return;

    const itensObrigatorios = checklist.filter(item => item.obrigatorio);
    const itensRespondidos = responses.filter(response => 
      itensObrigatorios.some(item => item.id === response.checklistItemId)
    );

    const progressoCalculado = itensObrigatorios.length > 0 
      ? Math.round((itensRespondidos.length / itensObrigatorios.length) * 100)
      : 0;

    setProgresso(progressoCalculado);
  };

  const updateVistoria = (data: Partial<Vistoria>) => {
    setVistoria(prev => prev ? { ...prev, ...data } : null);
  };

  const updateResponse = async (itemId: string, resposta: string, observacao?: string) => {
    try {
      await apiService.updateChecklistResponse(vistoriaId, {
        checklistItemId: itemId,
        resposta,
        observacao
      });

      setResponses(prev => {
        const existing = prev.find(r => r.checklistItemId === itemId);
        if (existing) {
          return prev.map(r => 
            r.checklistItemId === itemId 
              ? { ...r, resposta, observacao }
              : r
          );
        } else {
          return [...prev, { 
            id: generateId(), 
            checklistItemId: itemId, 
            resposta, 
            observacao,
            dataResposta: new Date()
          }];
        }
      });

      calculateProgress();
    } catch (err: any) {
      setError(err.message || 'Erro ao atualizar resposta');
    }
  };

  const addFoto = async (fotoData: Omit<Foto, 'id'>) => {
    try {
      const foto = await apiService.addFoto(vistoriaId, fotoData);
      setFotos(prev => [...prev, foto]);
    } catch (err: any) {
      setError(err.message || 'Erro ao adicionar foto');
      throw err;
    }
  };

  const removeFoto = async (fotoId: string) => {
    try {
      await apiService.removeFoto(vistoriaId, fotoId);
      setFotos(prev => prev.filter(f => f.id !== fotoId));
    } catch (err: any) {
      setError(err.message || 'Erro ao remover foto');
    }
  };

  const finalizarVistoria = async (observacoes: string) => {
    try {
      await apiService.finalizarVistoria(vistoriaId, observacoes);
      updateVistoria({ 
        status: 'aguardando_aprovacao',
        observacoesGerais: observacoes,
        dataConclusao: new Date()
      });
    } catch (err: any) {
      setError(err.message || 'Erro ao finalizar vistoria');
      throw err;
    }
  };

  const refreshData = async () => {
    await loadVistoriaData();
  };

  const value: VistoriaContextType = {
    vistoria,
    checklist,
    responses,
    fotos,
    progresso,
    loading,
    error,
    updateVistoria,
    updateResponse,
    addFoto,
    removeFoto,
    finalizarVistoria,
    refreshData
  };

  return (
    <VistoriaContext.Provider value={value}>
      {children}
    </VistoriaContext.Provider>
  );
};

export const useVistoria = (): VistoriaContextType => {
  const context = useContext(VistoriaContext);
  if (context === undefined) {
    throw new Error('useVistoria must be used within a VistoriaProvider');
  }
  return context;
};
```

**Uso**:
```tsx
// Provider em página de vistoria
import { VistoriaProvider } from '../contexts/VistoriaContext';

const VistoriaPage = ({ vistoriaId }) => {
  return (
    <VistoriaProvider vistoriaId={vistoriaId}>
      <VistoriaForm />
    </VistoriaProvider>
  );
};

// Hook em componentes filhos
import { useVistoria } from '../contexts/VistoriaContext';

const ChecklistStep = () => {
  const { 
    checklist, 
    responses, 
    progresso, 
    updateResponse, 
    loading 
  } = useVistoria();

  if (loading) return <div>Carregando...</div>;

  return (
    <div>
      <div className="progress">
        Progresso: {progresso}%
      </div>
      
      {checklist.map(item => (
        <ChecklistItem
          key={item.id}
          item={item}
          resposta={responses.find(r => r.checklistItemId === item.id)?.resposta}
          onChange={(resposta, observacao) => 
            updateResponse(item.id, resposta, observacao)
          }
        />
      ))}
    </div>
  );
};
```

**Benefícios**:
- Estado da vistoria centralizado
- Sincronização automática com API
- Cálculo automático de progresso
- Gerenciamento de fotos integrado

## Padrões de Implementação

### 1. Estrutura Padrão de Context

```tsx
// Estrutura recomendada para contextos
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// 1. Definir interface do contexto
interface CustomContextType {
  // Estados
  data: any;
  loading: boolean;
  error: string | null;
  
  // Ações
  action1: () => void;
  action2: (param: any) => Promise<void>;
}

// 2. Criar contexto
const CustomContext = createContext<CustomContextType | undefined>(undefined);

// 3. Definir props do provider
interface CustomProviderProps {
  children: ReactNode;
  // Props específicas se necessário
}

// 4. Implementar provider
export const CustomProvider: React.FC<CustomProviderProps> = ({ children }) => {
  // Estados locais
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Efeitos
  useEffect(() => {
    // Lógica de inicialização
  }, []);

  // Funções
  const action1 = () => {
    // Implementação
  };

  const action2 = async (param: any) => {
    // Implementação assíncrona
  };

  // Valor do contexto
  const value: CustomContextType = {
    data,
    loading,
    error,
    action1,
    action2
  };

  return (
    <CustomContext.Provider value={value}>
      {children}
    </CustomContext.Provider>
  );
};

// 5. Hook personalizado
export const useCustom = (): CustomContextType => {
  const context = useContext(CustomContext);
  if (context === undefined) {
    throw new Error('useCustom must be used within a CustomProvider');
  }
  return context;
};
```

### 2. Tratamento de Erros

```tsx
// Padrão de tratamento de erros em contextos
const CustomProvider = ({ children }) => {
  const [error, setError] = useState<string | null>(null);

  const handleError = (err: any, defaultMessage: string) => {
    const message = err.response?.data?.error || err.message || defaultMessage;
    setError(message);
    console.error('Context Error:', err);
  };

  const clearError = () => {
    setError(null);
  };

  const executeWithErrorHandling = async (operation: () => Promise<void>) => {
    try {
      setError(null);
      await operation();
    } catch (err) {
      handleError(err, 'Erro na operação');
    }
  };

  return (
    <CustomContext.Provider value={{ error, clearError, executeWithErrorHandling }}>
      {children}
    </CustomContext.Provider>
  );
};
```

### 3. Otimização de Performance

```tsx
// Uso de useMemo e useCallback para otimização
const CustomProvider = ({ children }) => {
  const [data, setData] = useState([]);

  // Memoizar dados processados
  const processedData = useMemo(() => {
    return data.map(item => ({
      ...item,
      processed: processItem(item)
    }));
  }, [data]);

  // Memoizar funções
  const handleAction = useCallback((id: string) => {
    // Lógica da ação
  }, []);

  // Memoizar valor do contexto
  const value = useMemo(() => ({
    data: processedData,
    handleAction
  }), [processedData, handleAction]);

  return (
    <CustomContext.Provider value={value}>
      {children}
    </CustomContext.Provider>
  );
};
```

## Contextos Futuros

### NotificationContext

Contexto para gerenciamento de notificações.

**Interface Proposta**:
```typescript
interface NotificationContextType {
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id'>) => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
}
```

**Uso Proposto**:
```tsx
const { addNotification } = useNotification();

// Adicionar notificação
addNotification({
  type: 'success',
  title: 'Vistoria Finalizada',
  message: 'A vistoria foi enviada para aprovação',
  duration: 5000
});
```

### ThemeContext

Contexto para gerenciamento de tema.

**Interface Proposta**:
```typescript
interface ThemeContextType {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
}
```

### FilterContext

Contexto para filtros globais.

**Interface Proposta**:
```typescript
interface FilterContextType {
  filters: Record<string, any>;
  setFilter: (key: string, value: any) => void;
  clearFilter: (key: string) => void;
  clearAllFilters: () => void;
}
```

## Boas Práticas

### 1. Separação de Responsabilidades

```tsx
// ✅ Bom: Contexto focado em uma responsabilidade
const AuthContext = createContext<AuthContextType>();

// ❌ Ruim: Contexto com múltiplas responsabilidades
const AppContext = createContext<{
  auth: AuthState;
  vistoria: VistoriaState;
  notifications: NotificationState;
  theme: ThemeState;
}>();
```

### 2. Validação de Hook

```tsx
// ✅ Sempre validar se o hook está sendo usado dentro do provider
export const useCustom = (): CustomContextType => {
  const context = useContext(CustomContext);
  if (context === undefined) {
    throw new Error('useCustom must be used within a CustomProvider');
  }
  return context;
};
```

### 3. Tipagem Forte

```tsx
// ✅ Usar interfaces TypeScript bem definidas
interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

// ❌ Evitar tipos genéricos
const AuthContext = createContext<any>();
```

### 4. Estrutura de Arquivos

```
src/
├── contexts/
│   ├── AuthContext.tsx
│   ├── VistoriaContext.tsx
│   ├── NotificationContext.tsx
│   └── index.ts
```

### 5. Exports Centralizados

```tsx
// contexts/index.ts
export { AuthProvider, useAuth } from './AuthContext';
export { VistoriaProvider, useVistoria } from './VistoriaContext';
export { NotificationProvider, useNotification } from './NotificationContext';
```

## Conclusão

Os contextos React implementados no sistema fornecem:

- **Estado Global**: Gerenciamento centralizado de estado
- **Reutilização**: Lógica compartilhada entre componentes
- **Performance**: Otimizações com memoização
- **TypeScript**: Tipagem forte para melhor DX
- **Manutenibilidade**: Código organizado e testável
- **Escalabilidade**: Fácil adição de novos contextos

Esta estrutura de contextos garante um gerenciamento eficiente de estado e uma experiência de desenvolvimento consistente em todo o sistema.
