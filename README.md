# Sistema de Auto Vistoria Digital - CBMMT

## Visao Geral

Este repositorio abriga o prototipo completo do Sistema de Auto Vistoria Digital do Corpo de Bombeiros Militar de Mato Grosso (CBMMT). A aplicacao integra administradores e responsaveis tecnicos em um fluxo unico para acompanhar processos PSCIP aprovados, executar a auto vistoria e consolidar as evidencias exigidas.

## Arquitetura de Alto Nivel

- **Frontend (React 18 + Vite)**: single page application em TypeScript. Controla roteamento, autenticacao JWT, requisicoes HTTP com Axios e feedbacks visuais via React Toastify. Context API compartilha dados de usuario e vistoria.
- **Backend (Node.js + Express)**: API REST em TypeScript dividida em controller, service e repository. Os dados desta versao estao em memoria (usuarios, vistorias, checklists e processos PSCIP).
- **Seguranca**: Helmet, CORS configuravel (`FRONTEND_URL`), limitador de taxa global e especifico para login, parse de JSON ate 10 MB e middleware JWT.
- **Persistencia**: repositorios em memoria. Para producao recomenda-se banco relacional ou NoSQL aliado a uma camada ORM.

Fluxo resumido:
1. Usuario autentica via `/api/auth/login`.
2. Frontend guarda token e monta o dashboard conforme o perfil (admin ou responsavel tecnico).
3. Responsavel tecnico inicia a auto vistoria, responde ao checklist dinamico, envia fotos e observacoes.
4. Administrador acompanha processos PSCIP com tags identificadoras e o painel de acoes do responsavel tecnico.

## Tecnologias Principais

| Camada    | Tecnologias                                                                    |
|-----------|---------------------------------------------------------------------------------|
| Frontend  | React 18, TypeScript, Vite, Tailwind CSS, React Router, React Hook Form, Axios, React Toastify |
| Backend   | Node.js 18, Express, TypeScript, jsonwebtoken, express-rate-limit, cors, helmet |
| Ferramentas | ESLint, Prettier, npm scripts unificados                                      |

## Fluxos Funcionais

### 1. Autenticacao
- `/api/auth/login` retorna token JWT e dados do usuario.
- Token e usuario sao salvos em `localStorage` (`auth_token`, `auth_user`).
- `ProtectedRoute` bloqueia rotas privadas para usuarios nao autenticados.
- Logout remove credenciais e redireciona para `/login`.

### 2. Painel do Administrador
- Resumo de estatisticas gerais das vistorias.
- Lista de responsaveis tecnicos ativos com status.
- Vistorias recentes com identificacao do RT designado.
- **Processos PSCIP** exibidos sem o botao de iniciar auto vistoria. Cada card mostra:
  - Tags de risco, status PSCIP e norma tecnica aplicavel.
  - Grade com todas as acoes esperadas do responsavel tecnico (checklist digital, registro fotografico, documentos complementares, declaracao).
  - Observacoes registradas durante a analise do processo.

### 3. Painel do Responsavel Tecnico
- Lista de vistorias vinculadas ao usuario autenticado.
- Atalho para iniciar (`/api/vistorias/:id/iniciar`) ou continuar o checklist.
- Processos PSCIP elegiveis com botao de iniciar auto vistoria imediatamente.

### 4. Processo de Auto Vistoria
1. Selecionar um processo PSCIP elegivel.
2. Backend cria uma vistoria (`POST /api/vistorias`) com dados da edificacao.
3. Checklist carregado conforme tipo de ocupacao (`GET /api/checklists/:tipo`).
4. Responsavel registra conformidades, observacoes e fotos.
5. Finalizacao via `/api/vistorias/:id/finalizar` altera status para `aguardando_aprovacao`.

### 5. Gestao de Responsaveis Tecnicos
- Administrador gerencia RTs pelas rotas `/api/responsaveis`.
- Status ativo, inativo ou pendente controla o acesso ao sistema e a exibicao no dashboard.

## API REST

### Autenticacao
| Metodo | Rota              | Protecao | Descricao                       |
|--------|-------------------|---------|---------------------------------|
| POST   | `/api/auth/login` | Publica | Autentica e retorna token + user|
| GET    | `/api/auth/me`    | JWT     | Retorna usuario autenticado     |
| POST   | `/api/auth/logout`| JWT     | Finaliza sessao (resposta 200)  |

### Vistorias
| Metodo | Rota                               | Descricao                                              |
|--------|------------------------------------|--------------------------------------------------------|
| POST   | `/api/vistorias`                   | Cria auto vistoria a partir de um processo PSCIP       |
| GET    | `/api/vistorias`                   | Lista vistorias (admin ve todas; RT apenas as proprias)|
| GET    | `/api/vistorias/:id`               | Detalha uma vistoria                                   |
| PUT    | `/api/vistorias/:id/checklist`     | Atualiza respostas do checklist                        |
| POST   | `/api/vistorias/:id/fotos`         | Anexa foto                                             |
| DELETE | `/api/vistorias/:id/fotos/:fotoId` | Remove foto                                            |
| POST   | `/api/vistorias/:id/finalizar`     | Envia vistoria para aprovacao                          |
| POST   | `/api/vistorias/:id/iniciar`       | Marca vistoria como em execucao                        |
| POST   | `/api/vistorias/:id/atribuir`      | Admin designa responsavel tecnico                      |
| POST   | `/api/vistorias/:id/concluir`      | Responsavel tecnico conclui vistoria                   |
| GET    | `/api/vistorias/stats/dashboard`   | Estatisticas gerais para o dashboard                   |

### Checklists
| Metodo | Rota                      | Descricao                         |
|--------|---------------------------|-----------------------------------|
| GET    | `/api/checklists`         | Lista tipos de ocupacao suportados|
| GET    | `/api/checklists/:tipo`   | Itens do checklist por ocupacao   |
| POST   | `/api/checklists/validate`| Valida respostas                  |
| POST   | `/api/checklists/progress`| Calcula progresso                 |
| POST   | `/api/checklists/summary` | Gera resumo quantitativo          |

### Processos PSCIP
| Metodo | Rota                    | Descricao                                    |
|--------|-------------------------|----------------------------------------------|
| GET    | `/api/pscips`           | Lista completa dos processos aprovados       |
| GET    | `/api/pscips/elegiveis` | Filtra processos prontos para auto vistoria  |
| GET    | `/api/pscips/:id`       | Detalhes de um processo especifico           |

### Responsaveis Tecnicos
| Metodo | Rota                            | Descricao        |
|--------|---------------------------------|------------------|
| GET    | `/api/responsaveis`             | Lista todos os RTs|
| GET    | `/api/responsaveis/:id`         | Retorna RT       |
| POST   | `/api/responsaveis`             | Cria RT          |
| PUT    | `/api/responsaveis/:id`         | Atualiza RT      |
| DELETE | `/api/responsaveis/:id`         | Remove RT        |
| GET    | `/api/responsaveis/ativos/list` | Lista RTs ativos |

## Modelos de Dados (Resumo)

```ts
type UserRole = 'admin' | 'responsavel_tecnico';

interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  crea?: string;
  telefone?: string;
  status?: 'ativo' | 'inativo' | 'pendente';
  createdAt: Date;
}

interface PscipProcess {
  id: string;
  numeroProcesso: string;
  edificacao: Edificacao;
  responsavelTecnico: {
    nome: string;
    crea: string;
    telefone: string;
    email: string;
  };
  status: 'aprovado' | 'pendente' | 'reprovado';
  dataAprovacao: string | Date;
  normaTecnica: string;
  risco: 'baixo' | 'medio' | 'alto';
  autoVistoriaElegivel: boolean;
  observacoes?: string;
}

interface Vistoria {
  id: string;
  edificacao: Edificacao;
  checklist: ChecklistResponse[];
  fotos: Foto[];
  status:
    | 'em_andamento'
    | 'concluida'
    | 'aprovada'
    | 'reprovada'
    | 'aguardando_responsavel'
    | 'em_execucao'
    | 'aguardando_aprovacao';
  protocolo?: string;
  dataInicio: Date;
  responsavelTecnicoId?: string;
}
```

## Configuracao e Execucao

### Requisitos
- Node.js 18 ou superior
- npm 9 ou superior (ou pnpm/yarn equivalente)
- Porta 3001 livre para o backend
- Porta 5173 (ou configurada pelo Vite) livre para o frontend

### Passos
```bash
# instalar dependencias (backend + frontend)
npm run install:all

# iniciar ambiente completo (API + SPA)
npm run dev

# executar somente o backend
npm run backend:dev

# executar somente o frontend
npm run frontend:dev
```

### Variaveis de Ambiente
- `PORT`: porta do backend (padrao 3001).
- `FRONTEND_URL`: origem autorizada no CORS (padrao http://localhost:5173).
- `JWT_SECRET`: segredo usado no JWT (obrigatorio em producao).

### Testes Manuais
1. Execute `npm run dev`.
2. Acesse `http://localhost:5173`.
3. Autentique com as credenciais de teste.
4. Percorra os fluxos de administrador e responsavel tecnico confirmando atualizacoes nos cards e checklists.

## Estrutura de Pastas

```
.
|-- backend
|   |-- src
|   |   |-- controllers
|   |   |-- middlewares
|   |   |-- repositories
|   |   |-- routes
|   |   |-- services
|   |   `-- types
|   |-- package.json
|   `-- tsconfig.json
|-- frontend
|   |-- src
|   |   |-- components
|   |   |   |-- atoms
|   |   |   |-- molecules
|   |   |   `-- organisms
|   |   |-- contexts
|   |   |-- hooks
|   |   |-- pages
|   |   |-- services
|   |   `-- types
|   |-- index.html
|   `-- vite.config.ts
|-- package.json
`-- README.md
```

## Convencoes de Codigo e UI
- Componentes seguem o padrao Atomic Design (atoms, molecules, organisms).
- Estilos utilitarios com Tailwind; classes globais em `frontend/src/index.css`.
- Hooks encapsulam integracoes com a API (`useAutoVistoriaStarter`, `useAdmin`, `useVistoriaContext`).
- Backend separa responsabilidades em camadas (Controller -> Service -> Repository).

## Credenciais de Teste

| Perfil              | Email               | Senha   |
|---------------------|---------------------|---------|
| Administrador       | `admin@vistoria.com`| `123456`|
| Responsavel Tecnico | `rt@vistoria.com`   | `123456`|

## Roadmap Sugerido
- Persistir dados em banco relacional com migrations.
- Implementar aprovacao com auditoria completa (comentarios, anexos versionados).
- Integrar com Gov.br e assinatura digital ICP-Brasil.
- Exportar relatorios em PDF e enviar notificacoes por email ou SMS.
- Instrumentar health check autenticado e dashboards de monitoramento.

---

Para duvidas ou contribuicoes utilize as issues do repositorio ou contate a equipe de TI do CBMMT.
