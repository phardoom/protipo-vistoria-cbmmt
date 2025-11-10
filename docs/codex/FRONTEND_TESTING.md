# Frontend - Testing

## Visão Geral

O sistema de testes do frontend é responsável por garantir a qualidade e confiabilidade da aplicação React. Ele implementa estratégias de teste abrangentes, incluindo testes unitários, de integração, e2e e de acessibilidade para manter a estabilidade e funcionalidade da aplicação.

## Estratégias de Teste

### 1. Testes Unitários

**Responsabilidade:** Testes de componentes e funções individuais.

**Implementação:**
```typescript
// src/testing/unitTests.ts
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../contexts/AuthContext';
import { Button } from '../components/atoms/Button';
import { Input } from '../components/atoms/Input';
import { Card } from '../components/atoms/Card';
import { FormField } from '../components/molecules/FormField';
import { Header } from '../components/organisms/Header';
import { DashboardPage } from '../pages/DashboardPage';
import { LoginPage } from '../pages/LoginPage';
import { VistoriaPage } from '../pages/VistoriaPage';
import { ResponsaveisPage } from '../pages/ResponsaveisPage';
import { RelatoriosPage } from '../pages/RelatoriosPage';
import { NotFoundPage } from '../pages/NotFoundPage';

// Testes de Componentes Atômicos
describe('Button Component', () => {
  it('should render button with text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole('button')).toBeInTheDocument();
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('should call onClick when clicked', () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Click me</Button>);
    
    fireEvent.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('should be disabled when disabled prop is true', () => {
    render(<Button disabled>Click me</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('should render with different variants', () => {
    const { rerender } = render(<Button variant="primary">Primary</Button>);
    expect(screen.getByRole('button')).toHaveClass('bg-primary-600');

    rerender(<Button variant="secondary">Secondary</Button>);
    expect(screen.getByRole('button')).toHaveClass('bg-gray-200');

    rerender(<Button variant="outline">Outline</Button>);
    expect(screen.getByRole('button')).toHaveClass('border-gray-300');
  });

  it('should render with different sizes', () => {
    const { rerender } = render(<Button size="small">Small</Button>);
    expect(screen.getByRole('button')).toHaveClass('px-3 py-1.5');

    rerender(<Button size="medium">Medium</Button>);
    expect(screen.getByRole('button')).toHaveClass('px-4 py-2');

    rerender(<Button size="large">Large</Button>);
    expect(screen.getByRole('button')).toHaveClass('px-6 py-3');
  });
});

describe('Input Component', () => {
  it('should render input with label', () => {
    render(<Input label="Email" />);
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
  });

  it('should update value when typed', () => {
    render(<Input label="Email" />);
    const input = screen.getByLabelText('Email');
    
    fireEvent.change(input, { target: { value: 'test@example.com' } });
    expect(input).toHaveValue('test@example.com');
  });

  it('should show error message when error prop is provided', () => {
    render(<Input label="Email" error="Email is required" />);
    expect(screen.getByText('Email is required')).toBeInTheDocument();
  });

  it('should be disabled when disabled prop is true', () => {
    render(<Input label="Email" disabled />);
    expect(screen.getByLabelText('Email')).toBeDisabled();
  });

  it('should render with different types', () => {
    const { rerender } = render(<Input label="Email" type="email" />);
    expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email');

    rerender(<Input label="Password" type="password" />);
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
  });
});

describe('Card Component', () => {
  it('should render card with children', () => {
    render(
      <Card>
        <h2>Card Title</h2>
        <p>Card content</p>
      </Card>
    );
    
    expect(screen.getByText('Card Title')).toBeInTheDocument();
    expect(screen.getByText('Card content')).toBeInTheDocument();
  });

  it('should render with different elevations', () => {
    const { rerender } = render(<Card elevation={1}>Content</Card>);
    expect(screen.getByText('Content').closest('div')).toHaveClass('shadow-sm');

    rerender(<Card elevation={2}>Content</Card>);
    expect(screen.getByText('Content').closest('div')).toHaveClass('shadow-md');

    rerender(<Card elevation={3}>Content</Card>);
    expect(screen.getByText('Content').closest('div')).toHaveClass('shadow-lg');
  });

  it('should render with different padding', () => {
    const { rerender } = render(<Card padding="small">Content</Card>);
    expect(screen.getByText('Content').closest('div')).toHaveClass('p-3');

    rerender(<Card padding="medium">Content</Card>);
    expect(screen.getByText('Content').closest('div')).toHaveClass('p-6');

    rerender(<Card padding="large">Content</Card>);
    expect(screen.getByText('Content').closest('div')).toHaveClass('p-8');
  });
});

// Testes de Componentes Moleculares
describe('FormField Component', () => {
  it('should render form field with label and input', () => {
    render(
      <FormField
        label="Email"
        name="email"
        type="email"
        required
      />
    );
    
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email');
    expect(screen.getByLabelText('Email')).toHaveAttribute('required');
  });

  it('should show error message when error prop is provided', () => {
    render(
      <FormField
        label="Email"
        name="email"
        error="Email is required"
      />
    );
    
    expect(screen.getByText('Email is required')).toBeInTheDocument();
  });

  it('should show help text when help prop is provided', () => {
    render(
      <FormField
        label="Email"
        name="email"
        help="Enter your email address"
      />
    );
    
    expect(screen.getByText('Enter your email address')).toBeInTheDocument();
  });
});

// Testes de Componentes Organísmicos
describe('Header Component', () => {
  const renderWithRouter = (component: React.ReactElement) => {
    return render(
      <BrowserRouter>
        <AuthProvider>
          {component}
        </AuthProvider>
      </BrowserRouter>
    );
  };

  it('should render header with logo and navigation', () => {
    renderWithRouter(<Header />);
    
    expect(screen.getByText('Sistema de Vistoria')).toBeInTheDocument();
    expect(screen.getByRole('navigation')).toBeInTheDocument();
  });

  it('should show admin navigation when user is admin', () => {
    // Mock admin user
    jest.spyOn(require('../hooks/useAuth'), 'useAuth').mockReturnValue({
      user: { role: 'admin' },
      isAuthenticated: true,
    });

    renderWithRouter(<Header />);
    
    expect(screen.getByText('Responsáveis')).toBeInTheDocument();
    expect(screen.getByText('Relatórios')).toBeInTheDocument();
  });

  it('should show user navigation when user is not admin', () => {
    // Mock regular user
    jest.spyOn(require('../hooks/useAuth'), 'useAuth').mockReturnValue({
      user: { role: 'user' },
      isAuthenticated: true,
    });

    renderWithRouter(<Header />);
    
    expect(screen.getByText('Minhas Vistorias')).toBeInTheDocument();
  });

  it('should show login button when user is not authenticated', () => {
    // Mock unauthenticated user
    jest.spyOn(require('../hooks/useAuth'), 'useAuth').mockReturnValue({
      user: null,
      isAuthenticated: false,
    });

    renderWithRouter(<Header />);
    
    expect(screen.getByText('Entrar')).toBeInTheDocument();
  });
});

// Testes de Páginas
describe('DashboardPage', () => {
  const renderWithRouter = (component: React.ReactElement) => {
    return render(
      <BrowserRouter>
        <AuthProvider>
          {component}
        </AuthProvider>
      </BrowserRouter>
    );
  };

  it('should render dashboard page', () => {
    renderWithRouter(<DashboardPage />);
    
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Ações Disponíveis')).toBeInTheDocument();
    expect(screen.getByText('Resumo do Dia')).toBeInTheDocument();
  });

  it('should show quick actions', () => {
    renderWithRouter(<DashboardPage />);
    
    expect(screen.getByText('Ver Todas as Vistorias')).toBeInTheDocument();
    expect(screen.getByText('Gerenciar Responsáveis')).toBeInTheDocument();
  });

  it('should show daily summary', () => {
    renderWithRouter(<DashboardPage />);
    
    expect(screen.getByText('Vistorias hoje:')).toBeInTheDocument();
    expect(screen.getByText('Concluídas:')).toBeInTheDocument();
    expect(screen.getByText('Pendentes:')).toBeInTheDocument();
  });
});

describe('LoginPage', () => {
  it('should render login form', () => {
    render(
      <BrowserRouter>
        <LoginPage />
      </BrowserRouter>
    );
    
    expect(screen.getByText('Entrar')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Senha')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeInTheDocument();
  });

  it('should validate form fields', async () => {
    render(
      <BrowserRouter>
        <LoginPage />
      </BrowserRouter>
    );
    
    const submitButton = screen.getByRole('button', { name: 'Entrar' });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('Email é obrigatório')).toBeInTheDocument();
      expect(screen.getByText('Senha é obrigatória')).toBeInTheDocument();
    });
  });

  it('should submit form with valid data', async () => {
    const mockLogin = jest.fn().mockResolvedValue({ success: true });
    jest.spyOn(require('../services/api'), 'login').mockImplementation(mockLogin);

    render(
      <BrowserRouter>
        <LoginPage />
      </BrowserRouter>
    );
    
    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Senha');
    const submitButton = screen.getByRole('button', { name: 'Entrar' });
    
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('test@example.com', 'password123');
    });
  });
});

describe('VistoriaPage', () => {
  const renderWithRouter = (component: React.ReactElement) => {
    return render(
      <BrowserRouter>
        <AuthProvider>
          {component}
        </AuthProvider>
      </BrowserRouter>
    );
  };

  it('should render vistoria page', () => {
    renderWithRouter(<VistoriaPage />);
    
    expect(screen.getByText('Vistoria')).toBeInTheDocument();
  });

  it('should show checklist steps', () => {
    renderWithRouter(<VistoriaPage />);
    
    expect(screen.getByText('Passo 1: Informações Básicas')).toBeInTheDocument();
    expect(screen.getByText('Passo 2: Checklist')).toBeInTheDocument();
    expect(screen.getByText('Passo 3: Fotos')).toBeInTheDocument();
    expect(screen.getByText('Passo 4: Relatório')).toBeInTheDocument();
  });

  it('should navigate between steps', () => {
    renderWithRouter(<VistoriaPage />);
    
    const nextButton = screen.getByText('Próximo');
    fireEvent.click(nextButton);
    
    expect(screen.getByText('Passo 2: Checklist')).toBeInTheDocument();
  });
});

describe('ResponsaveisPage', () => {
  const renderWithRouter = (component: React.ReactElement) => {
    return render(
      <BrowserRouter>
        <AuthProvider>
          {component}
        </AuthProvider>
      </BrowserRouter>
    );
  };

  it('should render responsaveis page', () => {
    renderWithRouter(<ResponsaveisPage />);
    
    expect(screen.getByText('Responsáveis Técnicos')).toBeInTheDocument();
  });

  it('should show responsaveis list', () => {
    renderWithRouter(<ResponsaveisPage />);
    
    expect(screen.getByText('Lista de Responsáveis')).toBeInTheDocument();
  });

  it('should show add responsavel button', () => {
    renderWithRouter(<ResponsaveisPage />);
    
    expect(screen.getByText('Adicionar Responsável')).toBeInTheDocument();
  });
});

describe('RelatoriosPage', () => {
  const renderWithRouter = (component: React.ReactElement) => {
    return render(
      <BrowserRouter>
        <AuthProvider>
          {component}
        </AuthProvider>
      </BrowserRouter>
    );
  };

  it('should render relatorios page', () => {
    renderWithRouter(<RelatoriosPage />);
    
    expect(screen.getByText('Relatórios')).toBeInTheDocument();
  });

  it('should show relatorios list', () => {
    renderWithRouter(<RelatoriosPage />);
    
    expect(screen.getByText('Lista de Relatórios')).toBeInTheDocument();
  });

  it('should show generate relatorio button', () => {
    renderWithRouter(<RelatoriosPage />);
    
    expect(screen.getByText('Gerar Relatório')).toBeInTheDocument();
  });
});

describe('NotFoundPage', () => {
  it('should render not found page', () => {
    render(<NotFoundPage />);
    
    expect(screen.getByText('404')).toBeInTheDocument();
    expect(screen.getByText('Página não encontrada')).toBeInTheDocument();
    expect(screen.getByText('Voltar ao início')).toBeInTheDocument();
  });

  it('should navigate to home when back button is clicked', () => {
    render(
      <BrowserRouter>
        <NotFoundPage />
      </BrowserRouter>
    );
    
    const backButton = screen.getByText('Voltar ao início');
    fireEvent.click(backButton);
    
    expect(window.location.pathname).toBe('/');
  });
});
```

### 2. Testes de Integração

**Responsabilidade:** Testes de integração entre componentes e serviços.

**Implementação:**
```typescript
// src/testing/integrationTests.ts
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../contexts/AuthContext';
import { VistoriaProvider } from '../contexts/VistoriaContext';
import { DashboardPage } from '../pages/DashboardPage';
import { VistoriaPage } from '../pages/VistoriaPage';
import { ResponsaveisPage } from '../pages/ResponsaveisPage';
import { RelatoriosPage } from '../pages/RelatoriosPage';
import { LoginPage } from '../pages/LoginPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { App } from '../App';

// Testes de Integração de Autenticação
describe('Authentication Integration', () => {
  const renderWithProviders = (component: React.ReactElement) => {
    return render(
      <BrowserRouter>
        <AuthProvider>
          {component}
        </AuthProvider>
      </BrowserRouter>
    );
  };

  it('should login and redirect to dashboard', async () => {
    const mockLogin = jest.fn().mockResolvedValue({ 
      success: true, 
      user: { id: '1', email: 'test@example.com', role: 'admin' } 
    });
    jest.spyOn(require('../services/api'), 'login').mockImplementation(mockLogin);

    renderWithProviders(<LoginPage />);
    
    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Senha');
    const submitButton = screen.getByRole('button', { name: 'Entrar' });
    
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('test@example.com', 'password123');
    });
  });

  it('should logout and redirect to login', async () => {
    const mockLogout = jest.fn().mockResolvedValue({ success: true });
    jest.spyOn(require('../services/api'), 'logout').mockImplementation(mockLogout);

    // Mock authenticated user
    jest.spyOn(require('../hooks/useAuth'), 'useAuth').mockReturnValue({
      user: { id: '1', email: 'test@example.com', role: 'admin' },
      isAuthenticated: true,
      logout: mockLogout,
    });

    renderWithProviders(<DashboardPage />);
    
    const logoutButton = screen.getByText('Sair');
    fireEvent.click(logoutButton);
    
    await waitFor(() => {
      expect(mockLogout).toHaveBeenCalled();
    });
  });
});

// Testes de Integração de Vistoria
describe('Vistoria Integration', () => {
  const renderWithProviders = (component: React.ReactElement) => {
    return render(
      <BrowserRouter>
        <AuthProvider>
          <VistoriaProvider>
            {component}
          </VistoriaProvider>
        </AuthProvider>
      </BrowserRouter>
    );
  };

  it('should create vistoria and navigate through steps', async () => {
    const mockCreateVistoria = jest.fn().mockResolvedValue({ 
      success: true, 
      vistoria: { id: '1', status: 'em_andamento' } 
    });
    jest.spyOn(require('../services/api'), 'createVistoria').mockImplementation(mockCreateVistoria);

    renderWithProviders(<VistoriaPage />);
    
    // Fill basic information
    const nomeInput = screen.getByLabelText('Nome da Edificação');
    const enderecoInput = screen.getByLabelText('Endereço');
    
    fireEvent.change(nomeInput, { target: { value: 'Edificação Teste' } });
    fireEvent.change(enderecoInput, { target: { value: 'Rua Teste, 123' } });
    
    const nextButton = screen.getByText('Próximo');
    fireEvent.click(nextButton);
    
    await waitFor(() => {
      expect(screen.getByText('Passo 2: Checklist')).toBeInTheDocument();
    });
  });

  it('should complete checklist and move to photos', async () => {
    renderWithProviders(<VistoriaPage />);
    
    // Navigate to checklist step
    const nextButton = screen.getByText('Próximo');
    fireEvent.click(nextButton);
    
    await waitFor(() => {
      expect(screen.getByText('Passo 2: Checklist')).toBeInTheDocument();
    });
    
    // Complete checklist items
    const checklistItems = screen.getAllByRole('checkbox');
    checklistItems.forEach(item => {
      fireEvent.click(item);
    });
    
    const nextButton2 = screen.getByText('Próximo');
    fireEvent.click(nextButton2);
    
    await waitFor(() => {
      expect(screen.getByText('Passo 3: Fotos')).toBeInTheDocument();
    });
  });

  it('should upload photos and move to report', async () => {
    const mockUploadPhoto = jest.fn().mockResolvedValue({ 
      success: true, 
      photo: { id: '1', url: 'photo.jpg' } 
    });
    jest.spyOn(require('../services/api'), 'uploadPhoto').mockImplementation(mockUploadPhoto);

    renderWithProviders(<VistoriaPage />);
    
    // Navigate to photos step
    const nextButton = screen.getByText('Próximo');
    fireEvent.click(nextButton);
    fireEvent.click(screen.getByText('Próximo'));
    
    await waitFor(() => {
      expect(screen.getByText('Passo 3: Fotos')).toBeInTheDocument();
    });
    
    // Upload photo
    const fileInput = screen.getByLabelText('Selecionar Fotos');
    const file = new File(['photo'], 'photo.jpg', { type: 'image/jpeg' });
    
    fireEvent.change(fileInput, { target: { files: [file] } });
    
    await waitFor(() => {
      expect(mockUploadPhoto).toHaveBeenCalled();
    });
  });
});

// Testes de Integração de Responsáveis
describe('Responsaveis Integration', () => {
  const renderWithProviders = (component: React.ReactElement) => {
    return render(
      <BrowserRouter>
        <AuthProvider>
          {component}
        </AuthProvider>
      </BrowserRouter>
    );
  };

  it('should create responsavel and add to list', async () => {
    const mockCreateResponsavel = jest.fn().mockResolvedValue({ 
      success: true, 
      responsavel: { id: '1', nome: 'João Silva', email: 'joao@example.com' } 
    });
    jest.spyOn(require('../services/api'), 'createResponsavel').mockImplementation(mockCreateResponsavel);

    renderWithProviders(<ResponsaveisPage />);
    
    const addButton = screen.getByText('Adicionar Responsável');
    fireEvent.click(addButton);
    
    await waitFor(() => {
      expect(screen.getByText('Novo Responsável')).toBeInTheDocument();
    });
    
    const nomeInput = screen.getByLabelText('Nome');
    const emailInput = screen.getByLabelText('Email');
    const submitButton = screen.getByRole('button', { name: 'Salvar' });
    
    fireEvent.change(nomeInput, { target: { value: 'João Silva' } });
    fireEvent.change(emailInput, { target: { value: 'joao@example.com' } });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(mockCreateResponsavel).toHaveBeenCalledWith({
        nome: 'João Silva',
        email: 'joao@example.com',
      });
    });
  });

  it('should edit responsavel and update list', async () => {
    const mockUpdateResponsavel = jest.fn().mockResolvedValue({ 
      success: true, 
      responsavel: { id: '1', nome: 'João Silva Atualizado', email: 'joao@example.com' } 
    });
    jest.spyOn(require('../services/api'), 'updateResponsavel').mockImplementation(mockUpdateResponsavel);

    renderWithProviders(<ResponsaveisPage />);
    
    const editButton = screen.getByText('Editar');
    fireEvent.click(editButton);
    
    await waitFor(() => {
      expect(screen.getByText('Editar Responsável')).toBeInTheDocument();
    });
    
    const nomeInput = screen.getByLabelText('Nome');
    const submitButton = screen.getByRole('button', { name: 'Salvar' });
    
    fireEvent.change(nomeInput, { target: { value: 'João Silva Atualizado' } });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(mockUpdateResponsavel).toHaveBeenCalled();
    });
  });

  it('should delete responsavel and remove from list', async () => {
    const mockDeleteResponsavel = jest.fn().mockResolvedValue({ success: true });
    jest.spyOn(require('../services/api'), 'deleteResponsavel').mockImplementation(mockDeleteResponsavel);

    renderWithProviders(<ResponsaveisPage />);
    
    const deleteButton = screen.getByText('Excluir');
    fireEvent.click(deleteButton);
    
    await waitFor(() => {
      expect(screen.getByText('Confirmar Exclusão')).toBeInTheDocument();
    });
    
    const confirmButton = screen.getByRole('button', { name: 'Confirmar' });
    fireEvent.click(confirmButton);
    
    await waitFor(() => {
      expect(mockDeleteResponsavel).toHaveBeenCalled();
    });
  });
});

// Testes de Integração de Relatórios
describe('Relatorios Integration', () => {
  const renderWithProviders = (component: React.ReactElement) => {
    return render(
      <BrowserRouter>
        <AuthProvider>
          {component}
        </AuthProvider>
      </BrowserRouter>
    );
  };

  it('should generate relatorio and show download link', async () => {
    const mockGenerateRelatorio = jest.fn().mockResolvedValue({ 
      success: true, 
      relatorio: { id: '1', url: 'relatorio.pdf' } 
    });
    jest.spyOn(require('../services/api'), 'generateRelatorio').mockImplementation(mockGenerateRelatorio);

    renderWithProviders(<RelatoriosPage />);
    
    const generateButton = screen.getByText('Gerar Relatório');
    fireEvent.click(generateButton);
    
    await waitFor(() => {
      expect(screen.getByText('Gerar Relatório')).toBeInTheDocument();
    });
    
    const dataInicioInput = screen.getByLabelText('Data de Início');
    const dataFimInput = screen.getByLabelText('Data de Fim');
    const submitButton = screen.getByRole('button', { name: 'Gerar' });
    
    fireEvent.change(dataInicioInput, { target: { value: '2024-01-01' } });
    fireEvent.change(dataFimInput, { target: { value: '2024-01-31' } });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(mockGenerateRelatorio).toHaveBeenCalledWith({
        dataInicio: '2024-01-01',
        dataFim: '2024-01-31',
      });
    });
  });
});

// Testes de Integração de Navegação
describe('Navigation Integration', () => {
  const renderWithProviders = (component: React.ReactElement) => {
    return render(
      <BrowserRouter>
        <AuthProvider>
          {component}
        </AuthProvider>
      </BrowserRouter>
    );
  };

  it('should navigate between pages', () => {
    renderWithProviders(<App />);
    
    // Navigate to dashboard
    const dashboardLink = screen.getByText('Dashboard');
    fireEvent.click(dashboardLink);
    
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    
    // Navigate to vistorias
    const vistoriasLink = screen.getByText('Vistorias');
    fireEvent.click(vistoriasLink);
    
    expect(screen.getByText('Vistoria')).toBeInTheDocument();
    
    // Navigate to responsaveis
    const responsaveisLink = screen.getByText('Responsáveis');
    fireEvent.click(responsaveisLink);
    
    expect(screen.getByText('Responsáveis Técnicos')).toBeInTheDocument();
    
    // Navigate to relatorios
    const relatoriosLink = screen.getByText('Relatórios');
    fireEvent.click(relatoriosLink);
    
    expect(screen.getByText('Relatórios')).toBeInTheDocument();
  });

  it('should handle 404 navigation', () => {
    renderWithProviders(<App />);
    
    // Navigate to non-existent page
    window.history.pushState({}, '', '/non-existent');
    
    expect(screen.getByText('404')).toBeInTheDocument();
    expect(screen.getByText('Página não encontrada')).toBeInTheDocument();
  });
});
```

### 3. Testes E2E

**Responsabilidade:** Testes end-to-end da aplicação completa.

**Implementação:**
```typescript
// src/testing/e2eTests.ts
import { test, expect } from '@playwright/test';

// Testes E2E de Autenticação
test.describe('Authentication E2E', () => {
  test('should login and access dashboard', async ({ page }) => {
    await page.goto('/login');
    
    await page.fill('[data-testid="email-input"]', 'admin@example.com');
    await page.fill('[data-testid="password-input"]', 'password123');
    await page.click('[data-testid="login-button"]');
    
    await expect(page).toHaveURL('/dashboard');
    await expect(page.locator('[data-testid="dashboard-title"]')).toBeVisible();
  });

  test('should logout and redirect to login', async ({ page }) => {
    // Login first
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', 'admin@example.com');
    await page.fill('[data-testid="password-input"]', 'password123');
    await page.click('[data-testid="login-button"]');
    
    await expect(page).toHaveURL('/dashboard');
    
    // Logout
    await page.click('[data-testid="logout-button"]');
    
    await expect(page).toHaveURL('/login');
    await expect(page.locator('[data-testid="login-form"]')).toBeVisible();
  });

  test('should show error for invalid credentials', async ({ page }) => {
    await page.goto('/login');
    
    await page.fill('[data-testid="email-input"]', 'invalid@example.com');
    await page.fill('[data-testid="password-input"]', 'wrongpassword');
    await page.click('[data-testid="login-button"]');
    
    await expect(page.locator('[data-testid="error-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="error-message"]')).toContainText('Credenciais inválidas');
  });
});

// Testes E2E de Vistoria
test.describe('Vistoria E2E', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', 'admin@example.com');
    await page.fill('[data-testid="password-input"]', 'password123');
    await page.click('[data-testid="login-button"]');
    await expect(page).toHaveURL('/dashboard');
  });

  test('should complete vistoria flow', async ({ page }) => {
    await page.goto('/vistoria');
    
    // Step 1: Basic Information
    await page.fill('[data-testid="nome-input"]', 'Edificação Teste');
    await page.fill('[data-testid="endereco-input"]', 'Rua Teste, 123');
    await page.fill('[data-testid="responsavel-input"]', 'João Silva');
    await page.click('[data-testid="next-button"]');
    
    // Step 2: Checklist
    await expect(page.locator('[data-testid="checklist-step"]')).toBeVisible();
    
    const checklistItems = await page.locator('[data-testid="checklist-item"]').all();
    for (const item of checklistItems) {
      await item.click();
    }
    
    await page.click('[data-testid="next-button"]');
    
    // Step 3: Photos
    await expect(page.locator('[data-testid="photos-step"]')).toBeVisible();
    
    const fileInput = page.locator('[data-testid="photo-input"]');
    await fileInput.setInputFiles('test-photo.jpg');
    
    await page.click('[data-testid="next-button"]');
    
    // Step 4: Report
    await expect(page.locator('[data-testid="report-step"]')).toBeVisible();
    
    await page.fill('[data-testid="observacoes-textarea"]', 'Observações da vistoria');
    await page.click('[data-testid="finish-button"]');
    
    // Should redirect to dashboard
    await expect(page).toHaveURL('/dashboard');
    await expect(page.locator('[data-testid="success-message"]')).toBeVisible();
  });

  test('should save vistoria as draft', async ({ page }) => {
    await page.goto('/vistoria');
    
    // Fill basic information
    await page.fill('[data-testid="nome-input"]', 'Edificação Teste');
    await page.fill('[data-testid="endereco-input"]', 'Rua Teste, 123');
    
    // Save as draft
    await page.click('[data-testid="save-draft-button"]');
    
    await expect(page.locator('[data-testid="draft-saved-message"]')).toBeVisible();
  });

  test('should load existing vistoria', async ({ page }) => {
    await page.goto('/vistoria/1');
    
    await expect(page.locator('[data-testid="nome-input"]')).toHaveValue('Edificação Existente');
    await expect(page.locator('[data-testid="endereco-input"]')).toHaveValue('Rua Existente, 456');
  });
});

// Testes E2E de Responsáveis
test.describe('Responsaveis E2E', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', 'admin@example.com');
    await page.fill('[data-testid="password-input"]', 'password123');
    await page.click('[data-testid="login-button"]');
    await expect(page).toHaveURL('/dashboard');
  });

  test('should create new responsavel', async ({ page }) => {
    await page.goto('/responsaveis');
    
    await page.click('[data-testid="add-responsavel-button"]');
    
    await page.fill('[data-testid="nome-input"]', 'João Silva');
    await page.fill('[data-testid="email-input"]', 'joao@example.com');
    await page.fill('[data-testid="telefone-input"]', '(11) 99999-9999');
    await page.fill('[data-testid="crea-input"]', '123456');
    
    await page.click('[data-testid="save-button"]');
    
    await expect(page.locator('[data-testid="success-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="responsavel-list"]')).toContainText('João Silva');
  });

  test('should edit existing responsavel', async ({ page }) => {
    await page.goto('/responsaveis');
    
    await page.click('[data-testid="edit-responsavel-button"]');
    
    await page.fill('[data-testid="nome-input"]', 'João Silva Atualizado');
    
    await page.click('[data-testid="save-button"]');
    
    await expect(page.locator('[data-testid="success-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="responsavel-list"]')).toContainText('João Silva Atualizado');
  });

  test('should delete responsavel', async ({ page }) => {
    await page.goto('/responsaveis');
    
    await page.click('[data-testid="delete-responsavel-button"]');
    
    await page.click('[data-testid="confirm-delete-button"]');
    
    await expect(page.locator('[data-testid="success-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="responsavel-list"]')).not.toContainText('João Silva');
  });

  test('should search responsaveis', async ({ page }) => {
    await page.goto('/responsaveis');
    
    await page.fill('[data-testid="search-input"]', 'João');
    
    await expect(page.locator('[data-testid="responsavel-list"]')).toContainText('João Silva');
    await expect(page.locator('[data-testid="responsavel-list"]')).not.toContainText('Maria Santos');
  });
});

// Testes E2E de Relatórios
test.describe('Relatorios E2E', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', 'admin@example.com');
    await page.fill('[data-testid="password-input"]', 'password123');
    await page.click('[data-testid="login-button"]');
    await expect(page).toHaveURL('/dashboard');
  });

  test('should generate relatorio', async ({ page }) => {
    await page.goto('/relatorios');
    
    await page.click('[data-testid="generate-relatorio-button"]');
    
    await page.fill('[data-testid="data-inicio-input"]', '2024-01-01');
    await page.fill('[data-testid="data-fim-input"]', '2024-01-31');
    await page.selectOption('[data-testid="tipo-select"]', 'completo');
    
    await page.click('[data-testid="generate-button"]');
    
    await expect(page.locator('[data-testid="generating-message"]')).toBeVisible();
    
    // Wait for generation to complete
    await expect(page.locator('[data-testid="download-link"]')).toBeVisible();
  });

  test('should download relatorio', async ({ page }) => {
    await page.goto('/relatorios');
    
    await page.click('[data-testid="download-relatorio-button"]');
    
    // Check if download started
    const downloadPromise = page.waitForEvent('download');
    await page.click('[data-testid="download-link"]');
    const download = await downloadPromise;
    
    expect(download.suggestedFilename()).toContain('relatorio');
  });

  test('should filter relatorios by date range', async ({ page }) => {
    await page.goto('/relatorios');
    
    await page.fill('[data-testid="filter-data-inicio"]', '2024-01-01');
    await page.fill('[data-testid="filter-data-fim"]', '2024-01-31');
    await page.click('[data-testid="filter-button"]');
    
    await expect(page.locator('[data-testid="relatorio-list"]')).toContainText('Janeiro 2024');
    await expect(page.locator('[data-testid="relatorio-list"]')).not.toContainText('Fevereiro 2024');
  });
});

// Testes E2E de Navegação
test.describe('Navigation E2E', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', 'admin@example.com');
    await page.fill('[data-testid="password-input"]', 'password123');
    await page.click('[data-testid="login-button"]');
    await expect(page).toHaveURL('/dashboard');
  });

  test('should navigate between pages', async ({ page }) => {
    // Dashboard
    await expect(page.locator('[data-testid="dashboard-title"]')).toBeVisible();
    
    // Vistorias
    await page.click('[data-testid="vistorias-link"]');
    await expect(page).toHaveURL('/vistorias');
    await expect(page.locator('[data-testid="vistorias-title"]')).toBeVisible();
    
    // Responsáveis
    await page.click('[data-testid="responsaveis-link"]');
    await expect(page).toHaveURL('/responsaveis');
    await expect(page.locator('[data-testid="responsaveis-title"]')).toBeVisible();
    
    // Relatórios
    await page.click('[data-testid="relatorios-link"]');
    await expect(page).toHaveURL('/relatorios');
    await expect(page.locator('[data-testid="relatorios-title"]')).toBeVisible();
    
    // Back to Dashboard
    await page.click('[data-testid="dashboard-link"]');
    await expect(page).toHaveURL('/dashboard');
    await expect(page.locator('[data-testid="dashboard-title"]')).toBeVisible();
  });

  test('should handle 404 pages', async ({ page }) => {
    await page.goto('/non-existent-page');
    
    await expect(page.locator('[data-testid="404-title"]')).toBeVisible();
    await expect(page.locator('[data-testid="404-message"]')).toBeVisible();
    
    await page.click('[data-testid="back-to-home-button"]');
    await expect(page).toHaveURL('/dashboard');
  });

  test('should maintain authentication state across navigation', async ({ page }) => {
    // Navigate to different pages
    await page.goto('/vistorias');
    await expect(page.locator('[data-testid="user-menu"]')).toBeVisible();
    
    await page.goto('/responsaveis');
    await expect(page.locator('[data-testid="user-menu"]')).toBeVisible();
    
    await page.goto('/relatorios');
    await expect(page.locator('[data-testid="user-menu"]')).toBeVisible();
  });
});

// Testes E2E de Responsividade
test.describe('Responsiveness E2E', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', 'admin@example.com');
    await page.fill('[data-testid="password-input"]', 'password123');
    await page.click('[data-testid="login-button"]');
    await expect(page).toHaveURL('/dashboard');
  });

  test('should work on mobile devices', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    
    await expect(page.locator('[data-testid="mobile-menu-button"]')).toBeVisible();
    
    await page.click('[data-testid="mobile-menu-button"]');
    await expect(page.locator('[data-testid="mobile-menu"]')).toBeVisible();
    
    await page.click('[data-testid="mobile-vistorias-link"]');
    await expect(page).toHaveURL('/vistorias');
  });

  test('should work on tablet devices', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    
    await expect(page.locator('[data-testid="tablet-navigation"]')).toBeVisible();
    
    await page.click('[data-testid="tablet-responsaveis-link"]');
    await expect(page).toHaveURL('/responsaveis');
  });

  test('should work on desktop devices', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    
    await expect(page.locator('[data-testid="desktop-navigation"]')).toBeVisible();
    
    await page.click('[data-testid="desktop-relatorios-link"]');
    await expect(page).toHaveURL('/relatorios');
  });
});
```

## Configuração de Testes

### 1. Configuração Jest

**Responsabilidade:** Configuração do Jest para testes unitários.

**Implementação:**
```javascript
// jest.config.js
module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/testing/setupTests.ts'],
  moduleNameMapping: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
  },
  transform: {
    '^.+\\.(ts|tsx)$': 'ts-jest',
  },
  testMatch: [
    '<rootDir>/src/**/__tests__/**/*.(ts|tsx)',
    '<rootDir>/src/**/*.(test|spec).(ts|tsx)',
  ],
  collectCoverageFrom: [
    'src/**/*.(ts|tsx)',
    '!src/**/*.d.ts',
    '!src/testing/**',
    '!src/**/__tests__/**',
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
};
```

### 2. Configuração Playwright

**Responsabilidade:** Configuração do Playwright para testes E2E.

**Implementação:**
```typescript
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './src/testing/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
});
```

## Troubleshooting

### 1. Problemas Comuns

**Testes falham:**
- Verificar configuração
- Verificar mocks
- Verificar dados de teste

**Testes lentos:**
- Verificar otimizações
- Verificar paralelização
- Verificar recursos

**Cobertura baixa:**
- Verificar arquivos incluídos
- Verificar testes
- Verificar configuração

### 2. Soluções

**Debug de Testes:**
```typescript
// Debug de testes
const debugTests = () => {
  console.log('Test environment:', process.env.NODE_ENV);
  console.log('Test configuration:', jest.getConfig());
  console.log('Test coverage:', jest.getCoverage());
};
```

## Próximos Passos

### 1. Melhorias Planejadas
- Implementação de testes de performance
- Adição de testes de acessibilidade
- Implementação de testes de segurança
- Otimização de testes

### 2. Novas Funcionalidades
- Testes para PWA
- Testes para mobile
- Testes para desktop
- Análise de testes

### 3. Integração
- Integração com ferramentas de teste
- Integração com sistemas de CI/CD
- Integração com sistemas de monitoramento
- Integração com sistemas de relatórios