# Frontend - Tests

## Visão Geral

Os testes do frontend garantem a qualidade e confiabilidade da aplicação, cobrindo componentes, hooks, services e funcionalidades críticas. Eles seguem as melhores práticas de testing e implementam uma estratégia abrangente de cobertura de testes.

## Estrutura de Testes

### 1. Configuração de Testes

#### 1.1. Vitest Configuration (`vitest.config.ts`)
**Responsabilidade:** Configuração do framework de testes Vitest.

**Implementação:**
```typescript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'src/test/',
        '**/*.d.ts',
        '**/*.config.*',
        '**/dist/**',
      ],
      thresholds: {
        global: {
          branches: 80,
          functions: 80,
          lines: 80,
          statements: 80,
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
});
```

#### 1.2. Test Setup (`src/test/setup.ts`)
**Responsabilidade:** Configuração inicial dos testes.

**Implementação:**
```typescript
import { expect, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import * as matchers from '@testing-library/jest-dom/matchers';

// Estender expect com matchers do jest-dom
expect.extend(matchers);

// Limpar DOM após cada teste
afterEach(() => {
  cleanup();
});

// Mock de localStorage
Object.defineProperty(window, 'localStorage', {
  value: {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
    clear: vi.fn(),
  },
  writable: true,
});

// Mock de fetch
global.fetch = vi.fn();

// Mock de ResizeObserver
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));
```

### 2. Testes de Componentes

#### 2.1. Testes de Atoms
**Responsabilidade:** Testes dos componentes atômicos.

**Exemplo - Button Test:**
```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from '../Button';

describe('Button', () => {
  it('renders with correct text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole('button')).toHaveTextContent('Click me');
  });

  it('calls onClick when clicked', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click me</Button>);
    
    fireEvent.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('applies correct variant styles', () => {
    render(<Button variant="primary">Primary Button</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('bg-primary-600');
  });

  it('applies correct size styles', () => {
    render(<Button size="large">Large Button</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('px-6', 'py-3', 'text-base');
  });

  it('is disabled when disabled prop is true', () => {
    render(<Button disabled>Disabled Button</Button>);
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(button).toHaveClass('opacity-50', 'cursor-not-allowed');
  });
});
```

#### 2.2. Testes de Molecules
**Responsabilidade:** Testes dos componentes moleculares.

**Exemplo - FormField Test:**
```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { FormField } from '../FormField';

describe('FormField', () => {
  it('renders with label', () => {
    render(
      <FormField
        label="Email"
        value=""
        onChange={() => {}}
      />
    );
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
  });

  it('calls onChange when input value changes', () => {
    const handleChange = vi.fn();
    render(
      <FormField
        label="Email"
        value=""
        onChange={handleChange}
      />
    );
    
    const input = screen.getByLabelText('Email');
    fireEvent.change(input, { target: { value: 'test@example.com' } });
    expect(handleChange).toHaveBeenCalledWith('test@example.com');
  });

  it('displays error message when error prop is provided', () => {
    render(
      <FormField
        label="Email"
        value=""
        onChange={() => {}}
        error="Email is required"
      />
    );
    expect(screen.getByText('Email is required')).toBeInTheDocument();
  });

  it('applies required attribute when required prop is true', () => {
    render(
      <FormField
        label="Email"
        value=""
        onChange={() => {}}
        required
      />
    );
    const input = screen.getByLabelText('Email');
    expect(input).toBeRequired();
  });
});
```

#### 2.3. Testes de Organisms
**Responsabilidade:** Testes dos componentes organizacionais.

**Exemplo - Header Test:**
```typescript
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../../contexts/AuthContext';
import { Header } from '../Header';

const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        {ui}
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('Header', () => {
  it('renders logo and navigation', () => {
    renderWithProviders(<Header />);
    
    expect(screen.getByText('Sistema de Vistorias')).toBeInTheDocument();
    expect(screen.getByRole('navigation')).toBeInTheDocument();
  });

  it('shows login button when user is not authenticated', () => {
    renderWithProviders(<Header />);
    expect(screen.getByText('Login')).toBeInTheDocument();
  });

  it('shows user menu when user is authenticated', () => {
    // Mock authenticated user
    vi.mock('../../hooks/useAuth', () => ({
      useAuth: () => ({
        user: { id: '1', name: 'Test User', email: 'test@example.com' },
        isAuthenticated: true,
      }),
    }));

    renderWithProviders(<Header />);
    expect(screen.getByText('Test User')).toBeInTheDocument();
  });
});
```

### 3. Testes de Hooks

#### 3.1. Testes de Custom Hooks
**Responsabilidade:** Testes dos hooks customizados.

**Exemplo - useAuth Test:**
```typescript
import { renderHook, act } from '@testing-library/react';
import { useAuth } from '../useAuth';
import { authService } from '../../services/authService';

// Mock do authService
vi.mock('../../services/authService');

describe('useAuth', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns initial state correctly', () => {
    const { result } = renderHook(() => useAuth());
    
    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.isLoading).toBe(false);
  });

  it('logs in user successfully', async () => {
    const mockUser = { id: '1', name: 'Test User', email: 'test@example.com' };
    const mockResponse = { token: 'mock-token', user: mockUser };
    
    vi.mocked(authService.login).mockResolvedValue(mockResponse);

    const { result } = renderHook(() => useAuth());

    await act(async () => {
      await result.current.login({ email: 'test@example.com', password: 'password' });
    });

    expect(result.current.user).toEqual(mockUser);
    expect(result.current.isAuthenticated).toBe(true);
    expect(authService.login).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password',
    });
  });

  it('handles login error', async () => {
    const mockError = new Error('Invalid credentials');
    vi.mocked(authService.login).mockRejectedValue(mockError);

    const { result } = renderHook(() => useAuth());

    await act(async () => {
      try {
        await result.current.login({ email: 'test@example.com', password: 'wrong' });
      } catch (error) {
        expect(error).toBe(mockError);
      }
    });

    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });
});
```

### 4. Testes de Services

#### 4.1. Testes de API Services
**Responsabilidade:** Testes dos services de API.

**Exemplo - AuthService Test:**
```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { authService } from '../authService';
import { apiService } from '../apiService';

// Mock do apiService
vi.mock('../apiService');

describe('AuthService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('logs in user successfully', async () => {
    const mockCredentials = { email: 'test@example.com', password: 'password' };
    const mockResponse = { token: 'mock-token', user: { id: '1', name: 'Test User' } };
    
    vi.mocked(apiService.post).mockResolvedValue(mockResponse);

    const result = await authService.login(mockCredentials);

    expect(result).toEqual(mockResponse);
    expect(apiService.post).toHaveBeenCalledWith('/auth/login', mockCredentials);
    expect(localStorage.setItem).toHaveBeenCalledWith('token', 'mock-token');
  });

  it('logs out user successfully', async () => {
    vi.mocked(apiService.post).mockResolvedValue({});

    await authService.logout();

    expect(apiService.post).toHaveBeenCalledWith('/auth/logout');
    expect(localStorage.removeItem).toHaveBeenCalledWith('token');
  });

  it('gets current user', async () => {
    const mockUser = { id: '1', name: 'Test User', email: 'test@example.com' };
    vi.mocked(apiService.get).mockResolvedValue(mockUser);

    const result = await authService.getCurrentUser();

    expect(result).toEqual(mockUser);
    expect(apiService.get).toHaveBeenCalledWith('/auth/me');
  });
});
```

### 5. Testes de Integração

#### 5.1. Testes de Fluxos Completos
**Responsabilidade:** Testes de fluxos completos da aplicação.

**Exemplo - Login Flow Test:**
```typescript
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { LoginPage } from '../../pages/LoginPage';
import { AuthProvider } from '../../contexts/AuthContext';

const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        {ui}
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('Login Flow', () => {
  it('completes login flow successfully', async () => {
    renderWithProviders(<LoginPage />);

    // Preencher formulário
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Senha'), {
      target: { value: 'password' },
    });

    // Submeter formulário
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    // Verificar redirecionamento
    await waitFor(() => {
      expect(window.location.pathname).toBe('/');
    });
  });

  it('shows error message on invalid credentials', async () => {
    renderWithProviders(<LoginPage />);

    // Preencher formulário com credenciais inválidas
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'invalid@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Senha'), {
      target: { value: 'wrongpassword' },
    });

    // Submeter formulário
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    // Verificar mensagem de erro
    await waitFor(() => {
      expect(screen.getByText('Credenciais inválidas')).toBeInTheDocument();
    });
  });
});
```

### 6. Testes de Utilitários

#### 6.1. Testes de Funções Utilitárias
**Responsabilidade:** Testes das funções utilitárias.

**Exemplo - Formatters Test:**
```typescript
import { describe, it, expect } from 'vitest';
import { formatDate, formatPhone, formatNumber } from '../formatters';

describe('Formatters', () => {
  describe('formatDate', () => {
    it('formats date correctly', () => {
      const date = new Date('2023-12-25');
      expect(formatDate(date)).toBe('25/12/2023');
    });

    it('handles string date', () => {
      expect(formatDate('2023-12-25')).toBe('25/12/2023');
    });
  });

  describe('formatPhone', () => {
    it('formats 11-digit phone number', () => {
      expect(formatPhone('11987654321')).toBe('(11) 98765-4321');
    });

    it('formats 10-digit phone number', () => {
      expect(formatPhone('1133334444')).toBe('(11) 3333-4444');
    });

    it('returns original string for invalid format', () => {
      expect(formatPhone('123')).toBe('123');
    });
  });

  describe('formatNumber', () => {
    it('formats number with separators', () => {
      expect(formatNumber(1234567)).toBe('1.234.567');
    });

    it('formats decimal number', () => {
      expect(formatNumber(1234.56)).toBe('1.234,56');
    });
  });
});
```

## Padrões de Implementação

### 1. Estrutura de Arquivos
```
src/
├── test/
│   ├── setup.ts
│   ├── mocks/
│   └── utils/
├── components/
│   ├── atoms/
│   │   └── Button.test.tsx
│   ├── molecules/
│   │   └── FormField.test.tsx
│   └── organisms/
│       └── Header.test.tsx
├── hooks/
│   └── useAuth.test.ts
├── services/
│   └── authService.test.ts
└── utils/
    └── formatters.test.ts
```

### 2. Convenções de Naming
- Arquivos de teste: `*.test.ts` ou `*.test.tsx`
- Suites de teste: `describe('ComponentName', () => {})`
- Casos de teste: `it('should do something', () => {})`
- Mocks: `vi.mock('module-name')`

### 3. Estrutura de Testes
```typescript
describe('ComponentName', () => {
  beforeEach(() => {
    // Setup antes de cada teste
  });

  afterEach(() => {
    // Cleanup após cada teste
  });

  it('should render correctly', () => {
    // Teste de renderização
  });

  it('should handle user interaction', () => {
    // Teste de interação
  });

  it('should handle edge cases', () => {
    // Teste de casos extremos
  });
});
```

## Cobertura de Testes

### 1. Métricas de Cobertura
- **Statements:** 80%
- **Branches:** 80%
- **Functions:** 80%
- **Lines:** 80%

### 2. Tipos de Cobertura
- **Unit Tests:** Componentes individuais
- **Integration Tests:** Fluxos completos
- **E2E Tests:** Cenários end-to-end
- **Visual Tests:** Comparação visual

### 3. Relatórios de Cobertura
- Relatório HTML gerado em `coverage/`
- Relatório JSON para CI/CD
- Relatório de texto no terminal

## CI/CD e Testes

### 1. Pipeline de Testes
```yaml
# .github/workflows/test.yml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run test:coverage
      - uses: codecov/codecov-action@v3
```

### 2. Scripts de Teste
```json
{
  "scripts": {
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest --coverage",
    "test:watch": "vitest --watch",
    "test:run": "vitest run"
  }
}
```

## Troubleshooting

### 1. Problemas Comuns
- Mocks não funcionando
- Componentes não renderizando
- Hooks não funcionando
- Timeouts em testes

### 2. Soluções
- Verificação de mocks
- Debugging de componentes
- Verificação de setup
- Ajuste de timeouts

## Próximos Passos

### 1. Melhorias Planejadas
- Implementação de testes E2E
- Adição de testes visuais
- Implementação de testes de performance
- Otimização de cobertura

### 2. Novos Testes
- Testes de acessibilidade
- Testes de responsividade
- Testes de internacionalização
- Testes de segurança

### 3. Integração
- Integração com sistemas de CI/CD
- Integração com ferramentas de monitoramento
- Integração com sistemas de qualidade
- Integração com sistemas de analytics
