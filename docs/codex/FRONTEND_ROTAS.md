# Guia de Roteamento Frontend - Sistema de Auto Vistoria Digital CBMMT

## Visão Geral

Este documento apresenta a estrutura de roteamento do frontend, incluindo rotas públicas, protegidas, guards, redirecionamentos e parâmetros. O sistema utiliza React Router v6 para gerenciamento de rotas.

## Configuração do Router

### Estrutura Principal

**Localização**: `src/main.tsx`

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import './index.css';
import './angular-material.css';

// Páginas
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import VistoriasPage from './pages/VistoriasPage';
import VistoriaPage from './pages/VistoriaPage';
import ResponsaveisPage from './pages/ResponsaveisPage';
import PscipPage from './pages/PscipPage';
import RelatoriosPage from './pages/RelatoriosPage';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Rotas públicas */}
          <Route path="/login" element={<LoginPage />} />
          
          {/* Rotas protegidas */}
          <Route path="/" element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          } />
          
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          } />
          
          <Route path="/vistorias" element={
            <ProtectedRoute>
              <VistoriasPage />
            </ProtectedRoute>
          } />
          
          <Route path="/vistoria/:id" element={
            <ProtectedRoute>
              <VistoriaPage />
            </ProtectedRoute>
          } />
          
          <Route path="/responsaveis" element={
            <ProtectedRoute requiredRole="admin">
              <ResponsaveisPage />
            </ProtectedRoute>
          } />
          
          <Route path="/pscip" element={
            <ProtectedRoute>
              <PscipPage />
            </ProtectedRoute>
          } />
          
          <Route path="/relatorios" element={
            <ProtectedRoute requiredRole="admin">
              <RelatoriosPage />
            </ProtectedRoute>
          } />
          
          {/* Rota catch-all */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
```

## Mapa de Rotas

### Rotas Públicas

| Rota | Componente | Descrição |
|------|------------|-----------|
| `/login` | `LoginPage` | Página de login |

### Rotas Protegidas (Usuários Autenticados)

| Rota | Componente | Descrição | Parâmetros |
|------|------------|-----------|------------|
| `/` | `DashboardPage` | Dashboard principal | - |
| `/dashboard` | `DashboardPage` | Dashboard principal | - |
| `/vistorias` | `VistoriasPage` | Lista de vistorias | Query params |
| `/vistoria/:id` | `VistoriaPage` | Detalhes da vistoria | `id` (string) |
| `/pscip` | `PscipPage` | Processos PSCIP | Query params |

### Rotas Administrativas (Apenas Admin)

| Rota | Componente | Descrição | Parâmetros |
|------|------------|-----------|------------|
| `/responsaveis` | `ResponsaveisPage` | Gestão de responsáveis | Query params |
| `/relatorios` | `RelatoriosPage` | Relatórios do sistema | Query params |

## Componente ProtectedRoute

### Implementação

**Localização**: `src/components/ProtectedRoute.tsx`

```tsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Loading } from './atoms/Loading';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'responsavel_tecnico';
  fallback?: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRole,
  fallback
}) => {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  // Mostrar loading enquanto verifica autenticação
  if (loading) {
    return <Loading text="Verificando autenticação..." />;
  }

  // Redirecionar para login se não autenticado
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Verificar role se especificado
  if (requiredRole && user?.role !== requiredRole) {
    return fallback || (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Acesso Negado
          </h1>
          <p className="text-gray-600 mb-4">
            Você não tem permissão para acessar esta página.
          </p>
          <button
            onClick={() => window.history.back()}
            className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
          >
            Voltar
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
```

### Uso

```tsx
// Rota protegida básica
<Route path="/dashboard" element={
  <ProtectedRoute>
    <DashboardPage />
  </ProtectedRoute>
} />

// Rota protegida com role específico
<Route path="/responsaveis" element={
  <ProtectedRoute requiredRole="admin">
    <ResponsaveisPage />
  </ProtectedRoute>
} />

// Rota protegida com fallback customizado
<Route path="/admin" element={
  <ProtectedRoute 
    requiredRole="admin"
    fallback={<CustomAccessDenied />}
  >
    <AdminPage />
  </ProtectedRoute>
} />
```

## Parâmetros de Rota

### Parâmetros de Path

```tsx
// Definição da rota
<Route path="/vistoria/:id" element={<VistoriaPage />} />

// Uso no componente
import { useParams } from 'react-router-dom';

const VistoriaPage = () => {
  const { id } = useParams<{ id: string }>();
  
  // id contém o valor do parâmetro da URL
  // Ex: /vistoria/123 -> id = "123"
  
  return <div>Vistoria ID: {id}</div>;
};
```

### Query Parameters

```tsx
// Definição da rota
<Route path="/vistorias" element={<VistoriasPage />} />

// Uso no componente
import { useSearchParams } from 'react-router-dom';

const VistoriasPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Obter parâmetros
  const status = searchParams.get('status');
  const page = searchParams.get('page');
  
  // Atualizar parâmetros
  const updateFilters = (newStatus: string) => {
    setSearchParams(prev => {
      prev.set('status', newStatus);
      return prev;
    });
  };
  
  return (
    <div>
      <select 
        value={status || ''} 
        onChange={(e) => updateFilters(e.target.value)}
      >
        <option value="">Todos</option>
        <option value="aguardando_responsavel">Aguardando Responsável</option>
        <option value="em_execucao">Em Execução</option>
      </select>
    </div>
  );
};
```

### State Parameters

```tsx
// Navegação com state
import { useNavigate, useLocation } from 'react-router-dom';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const from = location.state?.from?.pathname || '/dashboard';
  
  const handleLogin = async () => {
    await login(email, password);
    navigate(from, { replace: true });
  };
  
  return (
    <form onSubmit={handleLogin}>
      {/* Formulário de login */}
    </form>
  );
};
```

## Guards e Redirecionamentos

### AuthGuard

```tsx
// Guard de autenticação
const AuthGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) return <Loading />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  
  return <>{children}</>;
};
```

### RoleGuard

```tsx
// Guard de permissão por role
const RoleGuard: React.FC<{ 
  children: React.ReactNode;
  requiredRole: 'admin' | 'responsavel_tecnico';
}> = ({ children, requiredRole }) => {
  const { user } = useAuth();
  
  if (user?.role !== requiredRole) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return <>{children}</>;
};
```

### RedirectAfterLogin

```tsx
// Redirecionamento após login
const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const from = location.state?.from?.pathname || '/dashboard';
  
  const handleLoginSuccess = () => {
    navigate(from, { replace: true });
  };
  
  return (
    <LoginForm onSuccess={handleLoginSuccess} />
  );
};
```

## Navegação Programática

### useNavigate Hook

```tsx
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const navigate = useNavigate();
  
  const handleNavigate = () => {
    // Navegação simples
    navigate('/vistorias');
    
    // Navegação com replace (não adiciona ao histórico)
    navigate('/vistorias', { replace: true });
    
    // Navegação com state
    navigate('/vistoria/123', { 
      state: { from: 'dashboard' } 
    });
    
    // Navegação relativa
    navigate('../responsaveis');
    
    // Voltar/avançar
    navigate(-1); // Voltar
    navigate(1);  // Avançar
  };
  
  return (
    <button onClick={handleNavigate}>
      Ir para Vistorias
    </button>
  );
};
```

### Link Component

```tsx
import { Link, NavLink } from 'react-router-dom';

const Navigation = () => {
  return (
    <nav>
      {/* Link simples */}
      <Link to="/dashboard">Dashboard</Link>
      
      {/* Link com classe ativa */}
      <NavLink 
        to="/vistorias"
        className={({ isActive }) => 
          isActive ? 'nav-link active' : 'nav-link'
        }
      >
        Vistorias
      </NavLink>
      
      {/* Link com parâmetros */}
      <Link to="/vistoria/123">Vistoria 123</Link>
      
      {/* Link com query params */}
      <Link to="/vistorias?status=em_execucao">
        Vistorias em Execução
      </Link>
    </nav>
  );
};
```

## Rotas Dinâmicas

### Rotas Baseadas em Permissões

```tsx
// Rotas condicionais baseadas no role do usuário
const AppRoutes = () => {
  const { user } = useAuth();
  
  return (
    <Routes>
      {/* Rotas comuns */}
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/vistorias" element={<VistoriasPage />} />
      
      {/* Rotas apenas para admin */}
      {user?.role === 'admin' && (
        <>
          <Route path="/responsaveis" element={<ResponsaveisPage />} />
          <Route path="/relatorios" element={<RelatoriosPage />} />
        </>
      )}
      
      {/* Rotas apenas para RT */}
      {user?.role === 'responsavel_tecnico' && (
        <Route path="/minhas-vistorias" element={<MinhasVistoriasPage />} />
      )}
    </Routes>
  );
};
```

### Rotas Lazy Loading

```tsx
import { lazy, Suspense } from 'react';

// Componentes lazy
const VistoriasPage = lazy(() => import('./pages/VistoriasPage'));
const ResponsaveisPage = lazy(() => import('./pages/ResponsaveisPage'));

// Rotas com lazy loading
<Route path="/vistorias" element={
  <Suspense fallback={<Loading />}>
    <VistoriasPage />
  </Suspense>
} />
```

## Estrutura de URLs

### Padrões de URL

```
# Dashboard
/dashboard

# Vistorias
/vistorias                    # Lista de vistorias
/vistorias?status=ativo      # Lista filtrada
/vistoria/123               # Detalhes da vistoria

# Processos PSCIP
/pscip                      # Lista de processos
/pscip?risco=medio          # Lista filtrada

# Administração (apenas admin)
/responsaveis               # Gestão de responsáveis
/responsaveis?status=ativo  # Lista filtrada
/relatorios                 # Relatórios

# Autenticação
/login                      # Login
```

### URL Amigáveis

```tsx
// URLs amigáveis com slugs
<Route path="/vistoria/:id/:slug" element={<VistoriaPage />} />

// Geração de URLs amigáveis
const generateVistoriaUrl = (vistoria: Vistoria) => {
  const slug = vistoria.protocolo.toLowerCase().replace(/\s+/g, '-');
  return `/vistoria/${vistoria.id}/${slug}`;
};
```

## Tratamento de Erros

### Error Boundary para Rotas

```tsx
import { ErrorBoundary } from 'react-error-boundary';

const ErrorFallback = ({ error, resetErrorBoundary }) => (
  <div className="error-page">
    <h1>Algo deu errado</h1>
    <p>{error.message}</p>
    <button onClick={resetErrorBoundary}>Tentar novamente</button>
  </div>
);

// Aplicar Error Boundary
<ErrorBoundary FallbackComponent={ErrorFallback}>
  <Routes>
    {/* Rotas da aplicação */}
  </Routes>
</ErrorBoundary>
```

### Página 404

```tsx
const NotFoundPage = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-center">
      <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
      <p className="text-xl text-gray-600 mb-8">Página não encontrada</p>
      <Link 
        to="/dashboard" 
        className="px-6 py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700"
      >
        Voltar ao Dashboard
      </Link>
    </div>
  </div>
);

// Rota catch-all
<Route path="*" element={<NotFoundPage />} />
```

## Performance e Otimização

### Code Splitting

```tsx
import { lazy, Suspense } from 'react';

// Lazy loading de páginas
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const VistoriasPage = lazy(() => import('./pages/VistoriasPage'));
const ResponsaveisPage = lazy(() => import('./pages/ResponsaveisPage'));

// Wrapper para Suspense
const LazyRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Suspense fallback={<Loading />}>
    {children}
  </Suspense>
);

// Uso nas rotas
<Route path="/dashboard" element={
  <LazyRoute>
    <DashboardPage />
  </LazyRoute>
} />
```

### Preloading

```tsx
// Preload de rotas importantes
const preloadRoute = (route: string) => {
  const component = lazy(() => import(`./pages/${route}Page`));
  // Preload será feito automaticamente pelo React
};

// Preload ao hover
<Link 
  to="/vistorias"
  onMouseEnter={() => preloadRoute('Vistorias')}
>
  Vistorias
</Link>
```

## Testes de Rotas

### Testes com React Router Testing

```tsx
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../contexts/AuthContext';
import App from '../App';

const renderWithRouter = (component: React.ReactElement) => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        {component}
      </AuthProvider>
    </BrowserRouter>
  );
};

test('navigates to dashboard after login', () => {
  renderWithRouter(<App />);
  
  // Teste de navegação
  expect(screen.getByText('Dashboard')).toBeInTheDocument();
});
```

## Conclusão

O sistema de roteamento implementado fornece:

- **Segurança**: Rotas protegidas com autenticação e autorização
- **Flexibilidade**: Suporte a parâmetros e query strings
- **Performance**: Lazy loading e code splitting
- **UX**: Navegação intuitiva e redirecionamentos inteligentes
- **Manutenibilidade**: Estrutura clara e bem organizada
- **Testabilidade**: Componentes testáveis e isolados

Esta estrutura de roteamento garante uma navegação segura, eficiente e intuitiva em todo o sistema.
