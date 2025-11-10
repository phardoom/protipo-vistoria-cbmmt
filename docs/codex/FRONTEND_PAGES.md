# Frontend - Pages

## Visão Geral

As páginas são os componentes de nível mais alto da aplicação, representando rotas específicas e organizando a estrutura da interface do usuário. Elas seguem o padrão de Atomic Design e implementam a lógica de apresentação para cada rota.

## Estrutura de Pages

### 1. DashboardPage (`src/pages/DashboardPage.tsx`)

**Responsabilidade:** Página principal do dashboard com visão geral do sistema.

**Funcionalidades:**
- Resumo de atividades do dia
- Ações rápidas disponíveis
- Estatísticas de vistorias
- Navegação para outras seções
- Interface estilo Angular Material

**Componentes Utilizados:**
- `AngularCard` - Cards com elevação
- `AngularButton` - Botões estilo Material
- `AngularChip` - Chips para status
- `AngularList` - Listas estilo Material
- `AngularListItem` - Itens de lista

**Implementação:**
```typescript
export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mat-headline">
            Dashboard
          </h1>
          <p className="text-gray-600 mat-body-1">
            Bem-vindo, {user?.name}! Gerencie suas vistorias e processos.
          </p>
        </div>

        {/* Ações Disponíveis */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <AngularCard className="lg:col-span-2" elevation={3}>
            <div className="mb-4">
              <h2 className="text-xl font-semibold text-gray-900 mb-2 mat-title">
                Ações Disponíveis
              </h2>
              <p className="text-gray-600 text-sm mat-body-2">
                Gerencie vistorias e responsáveis técnicos
              </p>
            </div>
            <div className="space-y-3">
              <AngularButton
                variant="outline"
                onClick={() => navigate('/vistorias')}
                className="w-full justify-start"
                size="large"
              >
                <FileText className="h-5 w-5 mr-3" />
                Ver Todas as Vistorias
              </AngularButton>
              <AngularButton
                variant="outline"
                onClick={() => navigate('/responsaveis')}
                className="w-full justify-start"
                size="large"
              >
                <Users className="h-5 w-5 mr-3" />
                Gerenciar Responsáveis
              </AngularButton>
            </div>
          </AngularCard>

          <AngularCard elevation={3}>
            <div className="mb-4">
              <h2 className="text-xl font-semibold text-gray-900 mb-2 mat-title">
                Resumo do Dia
              </h2>
              <p className="text-gray-600 text-sm mat-body-2">
                Atividades de hoje
              </p>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Vistorias hoje:</span>
                <AngularChip variant="primary" size="small">0</AngularChip>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Concluídas:</span>
                <AngularChip variant="success" size="small">0</AngularChip>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Pendentes:</span>
                <AngularChip variant="warning" size="small">0</AngularChip>
              </div>
            </div>
          </AngularCard>
        </div>
      </div>
    </div>
  );
};
```

### 2. LoginPage (`src/pages/LoginPage.tsx`)

**Responsabilidade:** Página de login e autenticação de usuários.

**Funcionalidades:**
- Formulário de login
- Validação de credenciais
- Redirecionamento após login
- Tratamento de erros
- Interface responsiva

**Componentes Utilizados:**
- `FormField` - Campos de formulário
- `Button` - Botão de submit
- `Loading` - Indicador de carregamento

### 3. VistoriasPage (`src/pages/VistoriasPage.tsx`)

**Responsabilidade:** Listagem e gerenciamento de vistorias.

**Funcionalidades:**
- Lista de vistorias
- Filtros e busca
- Paginação
- Ações de vistoria
- Status de vistorias

**Componentes Utilizados:**
- `AngularList` - Lista de vistorias
- `AngularListItem` - Item de vistoria
- `AngularChip` - Status da vistoria
- `AngularButton` - Ações

### 4. VistoriaDetailPage (`src/pages/VistoriaDetailPage.tsx`)

**Responsabilidade:** Visualização detalhada de uma vistoria específica.

**Funcionalidades:**
- Detalhes da vistoria
- Galeria de fotos
- Checklist de itens
- Informações da edificação
- Dados do responsável técnico

**Componentes Utilizados:**
- `AngularCard` - Cards de informação
- `PhotoGallery` - Galeria de fotos
- `ChecklistStep` - Itens do checklist
- `StatusBadge` - Status da vistoria

### 5. ResponsaveisPage (`src/pages/ResponsaveisPage.tsx`)

**Responsabilidade:** Gerenciamento de responsáveis técnicos.

**Funcionalidades:**
- Lista de responsáveis
- Criação de novos responsáveis
- Edição de responsáveis existentes
- Exclusão de responsáveis
- Filtros e busca

**Componentes Utilizados:**
- `AngularList` - Lista de responsáveis
- `AngularListItem` - Item de responsável
- `AngularButton` - Ações
- `FormField` - Campos de formulário

### 6. RelatoriosPage (`src/pages/RelatoriosPage.tsx`)

**Responsabilidade:** Geração e visualização de relatórios.

**Funcionalidades:**
- Relatórios de vistorias
- Relatórios de processos PSCIP
- Filtros por período
- Exportação de dados
- Gráficos e estatísticas

**Componentes Utilizados:**
- `AngularCard` - Cards de relatório
- `AngularButton` - Ações de exportação
- `StatCard` - Estatísticas
- `FormField` - Filtros

## Padrões de Implementação

### 1. Estrutura Padrão
```typescript
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { AngularCard, AngularButton } from '../components/atoms';

export const PageName: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Conteúdo da página */}
      </div>
    </div>
  );
};
```

### 2. Hooks Utilizados
- `useAuth` - Autenticação e dados do usuário
- `useNavigate` - Navegação entre páginas
- `useState` - Estado local da página
- `useEffect` - Efeitos colaterais
- `useContext` - Contextos da aplicação

### 3. Responsividade
- Layout responsivo com Tailwind CSS
- Breakpoints para diferentes tamanhos de tela
- Adaptação de componentes para mobile
- Otimização para diferentes dispositivos

## Navegação e Roteamento

### 1. Rotas Definidas
```typescript
const routes = [
  { path: '/', element: <DashboardPage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/vistorias', element: <VistoriasPage /> },
  { path: '/vistorias/:id', element: <VistoriaDetailPage /> },
  { path: '/responsaveis', element: <ResponsaveisPage /> },
  { path: '/relatorios', element: <RelatoriosPage /> },
];
```

### 2. Proteção de Rotas
- Rotas protegidas por autenticação
- Redirecionamento para login quando necessário
- Controle de acesso baseado em roles
- Verificação de permissões

### 3. Navegação Programática
- Uso do hook `useNavigate`
- Navegação baseada em ações do usuário
- Redirecionamento após operações
- Navegação condicional

## Estado e Dados

### 1. Gerenciamento de Estado
- Estado local com `useState`
- Estado global com Context API
- Persistência de dados
- Sincronização com backend

### 2. Carregamento de Dados
- Hooks customizados para API
- Tratamento de loading states
- Tratamento de erros
- Cache de dados

### 3. Atualização de Dados
- Refetch automático
- Invalidação de cache
- Sincronização em tempo real
- Otimistic updates

## Estilo e Design

### 1. Angular Material Design
- Componentes estilo Angular Material
- Elevações e sombras
- Tipografia Material Design
- Animações e transições

### 2. Tailwind CSS
- Classes utilitárias
- Responsividade
- Temas e cores
- Espaçamento consistente

### 3. Acessibilidade
- Navegação por teclado
- Contraste adequado
- Labels descritivos
- Suporte a screen readers

## Performance

### 1. Otimização
- Lazy loading de componentes
- Memoização quando apropriado
- Otimização de re-renders
- Code splitting

### 2. Carregamento
- Loading states
- Skeleton screens
- Progressive loading
- Error boundaries

## Extensibilidade

### 1. Novas Páginas
- Estrutura modular
- Padrões consistentes
- Reutilização de componentes
- Fácil adição de funcionalidades

### 2. Funcionalidades Customizadas
- Implementação de páginas específicas
- Integração com sistemas externos
- Personalização de comportamento
- Extensão de funcionalidades

## Troubleshooting

### 1. Problemas Comuns
- Erros de roteamento
- Problemas de estado
- Erros de carregamento
- Problemas de responsividade

### 2. Soluções
- Verificação de rotas
- Debugging de estado
- Verificação de hooks
- Testes de responsividade

## Próximos Passos

### 1. Melhorias Planejadas
- Implementação de PWA
- Adição de offline support
- Implementação de cache
- Otimização de performance

### 2. Novas Páginas
- Página de configurações
- Página de perfil
- Página de notificações
- Página de ajuda

### 3. Integração
- Integração com sistemas externos
- Integração com serviços de terceiros
- Integração com sistemas de monitoramento
- Integração com sistemas de analytics
