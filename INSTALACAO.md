# Sistema de Vistoria Digital - CBMMT

## 🚀 Instruções de Instalação e Execução

### Pré-requisitos
- Node.js 18+ instalado
- NPM ou Yarn

### Instalação Rápida

1. **Instalar dependências de todos os projetos:**
```bash
npm run install:all
```

2. **Executar em modo desenvolvimento (frontend + backend):**
```bash
npm run dev
```

### Instalação Manual

#### Backend
```bash
cd backend
npm install
npm run dev
```

#### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Acesso
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:3001

### Credenciais de Teste

#### Administrador
- **Email:** admin@vistoria.com
- **Senha:** 123456

#### Responsável Técnico
- **Email:** rt@vistoria.com
- **Senha:** 123456

### Funcionalidades Implementadas

✅ **Autenticação**
- Login com credenciais mockadas
- Guard de rotas protegidas
- Context de autenticação

✅ **Dashboard**
- Estatísticas em tempo real
- Cards de visão geral
- Lista de vistorias recentes

✅ **Cadastro de Edificação**
- Formulário completo com validações
- Integração com geolocalização GPS
- Dados do proprietário e responsável técnico

🔄 **Em Desenvolvimento**
- Checklist dinâmico
- Captura de fotos georreferenciadas
- Emissão de protocolo

### Tecnologias Utilizadas

**Frontend:**
- React 18 + TypeScript
- Tailwind CSS
- React Router
- React Hook Form
- Lucide React (ícones)

**Backend:**
- Node.js + Express + TypeScript
- JWT para autenticação
- Arquitetura em camadas (Controllers/Services/Repositories)
- Dados mockados em memória

### Estrutura do Projeto

```
bombeiros-node/
├── frontend/                 # React + TypeScript + Tailwind
│   ├── src/
│   │   ├── components/
│   │   │   ├── atoms/        # Componentes básicos
│   │   │   ├── molecules/    # Componentes compostos
│   │   │   └── organisms/    # Componentes complexos
│   │   ├── pages/            # Páginas da aplicação
│   │   ├── hooks/            # Hooks customizados
│   │   ├── contexts/         # Contextos React
│   │   ├── services/         # Chamadas de API
│   │   └── types/            # Interfaces TypeScript
├── backend/                  # Node.js + Express + TypeScript
│   ├── src/
│   │   ├── controllers/      # Controladores HTTP
│   │   ├── services/         # Lógica de negócio
│   │   ├── repositories/     # Acesso aos dados
│   │   ├── middlewares/      # Middlewares
│   │   ├── routes/           # Definição de rotas
│   │   └── types/            # Interfaces compartilhadas
└── README.md
```

### Scripts Disponíveis

```bash
# Executar tudo em desenvolvimento
npm run dev

# Executar apenas frontend
npm run dev:frontend

# Executar apenas backend
npm run dev:backend

# Build de produção
npm run build

# Instalar todas as dependências
npm run install:all
```

### Design System

O sistema utiliza o design system baseado no padrão Gov.br:

- **Cores Primárias:** Azul institucional (#1351B4) + Laranja bombeiro (#FF6B35)
- **Componentes:** Sistema de botões, inputs, cards e badges padronizados
- **Responsividade:** Mobile-first com Tailwind CSS
- **Tipografia:** Inter font family

### Próximos Passos

1. Implementar checklist dinâmico
2. Adicionar captura de fotos com geolocalização
3. Criar página de emissão de protocolo
4. Melhorar validações e tratamento de erros
5. Adicionar testes automatizados
