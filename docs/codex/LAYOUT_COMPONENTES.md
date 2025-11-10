# Componentes de Layout - Sistema SST/BM

Este documento descreve os componentes de layout criados para manter a semelhança visual com o sistema SST/BM do Corpo de Bombeiros Militar de Mato Grosso.

## Visão Geral

O sistema de layout foi projetado para manter consistência visual com o sistema SST/BM, incluindo:

- **Header vermelho** com logo circular, navegação central e informações do usuário
- **Sidebar opcional** com navegação lateral e indicadores de progresso
- **Footer cinza escuro** com informações de versão e copyright
- **Layout responsivo** que se adapta a diferentes tamanhos de tela

## Componentes

### LayoutWrapper

Componente principal que combina Header, Sidebar (opcional) e Footer.

**Localização**: `frontend/src/components/organisms/LayoutWrapper.tsx`

**Props**:
- `children`: Conteúdo principal da página
- `showSidebar`: Boolean - Se deve exibir a sidebar (padrão: `false`)
- `sidebarItems`: Array de `SidebarItem` - Itens da sidebar
- `sidebarTitle`: String - Título da sidebar (padrão: "Navegação")
- `currentStep`: String - ID do passo atual
- `footerVersion`: String - Versão da aplicação
- `footerBuild`: String - Build da aplicação
- `footerBuildDate`: String - Data do build

**Exemplo de uso básico**:
```tsx
import { LayoutWrapper } from '../components/organisms';

const MinhaPage = () => {
  return (
    <LayoutWrapper>
      <div className="p-8">
        <h1>Conteúdo da página</h1>
      </div>
    </LayoutWrapper>
  );
};
```

**Exemplo com Sidebar**:
```tsx
import { LayoutWrapper, SidebarItem } from '../components/organisms';

const FormularioPage = () => {
  const sidebarItems: SidebarItem[] = [
    {
      id: 'ocupacao',
      label: 'Ocupação',
      completed: true
    },
    {
      id: 'questionario',
      label: 'Questionário',
      completed: true
    },
    {
      id: 'declaracao-saida',
      label: 'Declaração Saída',
      active: true,
      subItems: [
        { id: 'iluminacao', label: 'Declaração Iluminação' },
        { id: 'extintores', label: 'Declaração Extintores' },
        { id: 'sinalizacao', label: 'Declaração Sinalização' }
      ]
    },
    {
      id: 'edificacao',
      label: 'Edificação a ser Regularizada',
      subItems: [
        { id: 'responsavel', label: 'Responsável pela Edificação' },
        { id: 'endereco', label: 'Endereço' },
        { id: 'cnae', label: 'CNAE' }
      ]
    }
  ];

  return (
    <LayoutWrapper
      showSidebar={true}
      sidebarItems={sidebarItems}
      sidebarTitle="Navegação"
      currentStep="declaracao-saida"
    >
      <div className="p-8">
        <h1>Formulário de Declaração</h1>
        {/* Conteúdo do formulário */}
      </div>
    </LayoutWrapper>
  );
};
```

### Header

Header vermelho com logo, navegação e informações do usuário.

**Localização**: `frontend/src/components/organisms/Header.tsx`

**Características**:
- Fundo vermelho (`bg-error-600`)
- Logo circular branco com ícone
- Texto "SST/BM" ao lado do logo
- Links de navegação centralizados
- Informações do usuário e botão sair à direita
- Responsivo com menu mobile

**Uso**: Incluído automaticamente no `LayoutWrapper`, mas pode ser usado separadamente se necessário.

### Sidebar

Sidebar de navegação lateral com indicadores de progresso.

**Localização**: `frontend/src/components/organisms/Sidebar.tsx`

**Props**:
- `title`: String - Título da sidebar (padrão: "Navegação")
- `items`: Array de `SidebarItem` - Itens da sidebar
- `currentStep`: String - ID do passo atual (opcional)

**Interface SidebarItem**:
```typescript
interface SidebarItem {
  id: string;
  label: string;
  completed?: boolean;  // Mostra checkmark verde
  active?: boolean;      // Destaca o item
  subItems?: SidebarItem[];  // Sub-itens aninhados
}
```

**Características**:
- Fundo cinza claro (`bg-gray-100`)
- Header vermelho com título
- Itens completados mostram checkmark verde
- Itens ativos são destacados
- Sub-itens são indentados e em cinza mais claro

### Footer

Footer cinza escuro com informações de copyright e versão.

**Localização**: `frontend/src/components/organisms/Footer.tsx`

**Props**:
- `version`: String - Versão da aplicação (padrão: "1.0.0")
- `build`: String - Build da aplicação (padrão: "1.0.0")
- `buildDate`: String - Data do build (padrão: data atual)

**Características**:
- Fundo cinza escuro (`bg-gray-800`)
- Texto cinza claro
- Formato: `©{ano} Corpo de Bombeiros Militar do Estado de Mato Grosso • F{versão} {build} {data}`

## Cores e Estilos

### Cores Principais

- **Vermelho Header/Sidebar**: `error-600` (#dc2626)
- **Fundo Sidebar**: `gray-100`
- **Fundo Footer**: `gray-800`
- **Texto Footer**: `gray-300`
- **Checkmark Verde**: `green-600`

### Tipografia

- Fonte: Inter (sans-serif)
- Tamanhos padrão do Tailwind
- Pesos: normal, medium, semibold, bold

## Exemplo Completo

```tsx
import React from 'react';
import { LayoutWrapper, SidebarItem } from '../components/organisms';

const CadastroEdificacaoPage: React.FC = () => {
  const sidebarItems: SidebarItem[] = [
    {
      id: 'ocupacao',
      label: 'Ocupação',
      completed: true
    },
    {
      id: 'questionario',
      label: 'Questionário',
      completed: true
    },
    {
      id: 'declaracao-saida',
      label: 'Declaração Saída',
      completed: true,
      subItems: [
        { id: 'iluminacao', label: 'Declaração Iluminação', completed: true },
        { id: 'extintores', label: 'Declaração Extintores', completed: true },
        { id: 'sinalizacao', label: 'Declaração Sinalização', completed: true }
      ]
    },
    {
      id: 'edificacao',
      label: 'Edificação a ser Regularizada',
      active: true,
      subItems: [
        { id: 'responsavel', label: 'Responsável pela Edificação', active: true },
        { id: 'endereco', label: 'Endereço' },
        { id: 'cnae', label: 'CNAE' },
        { id: 'documentos', label: 'Documentos Complementares' },
        { id: 'confirmacao', label: 'Confirmação' },
        { id: 'taxa', label: 'Taxa' }
      ]
    }
  ];

  return (
    <LayoutWrapper
      showSidebar={true}
      sidebarItems={sidebarItems}
      sidebarTitle="Navegação"
      currentStep="responsavel"
    >
      <div className="p-8 bg-white">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          Cadastro da Edificação a ser Regularizada
        </h1>
        
        {/* Formulário */}
        <form className="space-y-6">
          {/* Campos do formulário */}
        </form>
      </div>
    </LayoutWrapper>
  );
};

export default CadastroEdificacaoPage;
```

## Integração com Rotas

O `LayoutWrapper` já está integrado no `AppLayout` em `main.tsx`. Para páginas que precisam de sidebar, basta passar as props necessárias:

```tsx
// Em main.tsx ou em uma página específica
<Route
  path="/cadastro"
  element={
    <ProtectedRoute>
      <AppLayout showSidebar={true} sidebarItems={items}>
        <CadastroPage />
      </AppLayout>
    </ProtectedRoute>
  }
/>
```

## Responsividade

- **Mobile**: Header com menu hambúrguer, sidebar oculta por padrão
- **Tablet**: Layout adaptativo, sidebar pode ser colapsável
- **Desktop**: Layout completo com sidebar visível (quando habilitada)

## Próximos Passos

1. Adicionar animações de transição entre passos
2. Implementar navegação programática entre itens da sidebar
3. Adicionar indicadores de validação nos itens
4. Criar tema escuro (opcional)

