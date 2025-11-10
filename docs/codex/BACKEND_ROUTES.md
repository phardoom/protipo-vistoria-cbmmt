# Backend - Routes

## Visão Geral

As rotas definem os endpoints da API REST, mapeando URLs para controllers e aplicando middlewares apropriados. Elas seguem o padrão RESTful e implementam uma arquitetura modular e escalável.

## Estrutura de Rotas

### 1. Rota Principal (`src/index.ts`)

**Responsabilidade:** Configuração principal do servidor e registro de rotas.

**Configurações:**
- Middlewares globais (CORS, JSON parsing, etc.)
- Registro de rotas principais
- Configuração de porta
- Tratamento de erros global

**Implementação:**
```typescript
import express from 'express';
import cors from 'cors';
import { authRoutes } from './routes/auth';
import { vistoriaRoutes } from './routes/vistoria';
import { pscipRoutes } from './routes/pscip';
import { responsaveisRoutes } from './routes/responsaveis';
import { checklistRoutes } from './routes/checklist';

const app = express();

// Middlewares globais
app.use(cors());
app.use(express.json());

// Registro de rotas
app.use('/api/auth', authRoutes);
app.use('/api/vistorias', vistoriaRoutes);
app.use('/api/pscip', pscipRoutes);
app.use('/api/responsaveis', responsaveisRoutes);
app.use('/api/checklist', checklistRoutes);

app.listen(3000, () => {
  console.log('Server running on port 3000');
});
```

### 2. Rotas de Autenticação (`src/routes/auth.ts`)

**Responsabilidade:** Gerenciar endpoints de autenticação.

**Endpoints:**
- `POST /api/auth/login` - Login de usuário
- `POST /api/auth/register` - Registro de usuário
- `POST /api/auth/logout` - Logout de usuário
- `GET /api/auth/me` - Obter dados do usuário logado

**Middlewares:**
- Validação de dados de entrada
- Autenticação JWT
- Controle de acesso

**Implementação:**
```typescript
import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { authMiddleware } from '../middlewares/auth';
import { validateRequest } from '../middlewares/validation';

const router = Router();
const authController = new AuthController();

router.post('/login', validateRequest(loginSchema), authController.login);
router.post('/register', validateRequest(registerSchema), authController.register);
router.post('/logout', authMiddleware(), authController.logout);
router.get('/me', authMiddleware(), authController.getMe);

export { router as authRoutes };
```

### 3. Rotas de Vistoria (`src/routes/vistoria.ts`)

**Responsabilidade:** Gerenciar endpoints de vistorias.

**Endpoints:**
- `GET /api/vistorias` - Listar vistorias
- `GET /api/vistorias/:id` - Obter vistoria específica
- `POST /api/vistorias` - Criar nova vistoria
- `PUT /api/vistorias/:id` - Atualizar vistoria
- `DELETE /api/vistorias/:id` - Excluir vistoria

**Middlewares:**
- Autenticação obrigatória
- Validação de dados
- Controle de acesso baseado em roles

**Implementação:**
```typescript
import { Router } from 'express';
import { VistoriaController } from '../controllers/VistoriaController';
import { authMiddleware } from '../middlewares/auth';
import { validateRequest } from '../middlewares/validation';

const router = Router();
const vistoriaController = new VistoriaController();

router.get('/', authMiddleware(), vistoriaController.findAll);
router.get('/:id', authMiddleware(), vistoriaController.findById);
router.post('/', authMiddleware(), validateRequest(vistoriaSchema), vistoriaController.create);
router.put('/:id', authMiddleware(), validateRequest(vistoriaSchema), vistoriaController.update);
router.delete('/:id', authMiddleware('admin'), vistoriaController.delete);

export { router as vistoriaRoutes };
```

### 4. Rotas PSCIP (`src/routes/pscip.ts`)

**Responsabilidade:** Gerenciar endpoints de processos PSCIP.

**Endpoints:**
- `GET /api/pscip` - Listar processos PSCIP
- `GET /api/pscip/:id` - Obter processo específico
- `POST /api/pscip` - Criar novo processo
- `PUT /api/pscip/:id` - Atualizar processo
- `DELETE /api/pscip/:id` - Excluir processo

**Middlewares:**
- Autenticação obrigatória
- Acesso administrativo
- Validação de dados específicos

### 5. Rotas de Responsáveis (`src/routes/responsaveis.ts`)

**Responsabilidade:** Gerenciar endpoints de responsáveis técnicos.

**Endpoints:**
- `GET /api/responsaveis` - Listar responsáveis
- `GET /api/responsaveis/:id` - Obter responsável específico
- `POST /api/responsaveis` - Criar novo responsável
- `PUT /api/responsaveis/:id` - Atualizar responsável
- `DELETE /api/responsaveis/:id` - Excluir responsável

**Middlewares:**
- Autenticação obrigatória
- Acesso administrativo
- Validação de dados profissionais

### 6. Rotas de Checklist (`src/routes/checklist.ts`)

**Responsabilidade:** Gerenciar endpoints de checklists.

**Endpoints:**
- `GET /api/checklist` - Listar checklists
- `GET /api/checklist/:id` - Obter checklist específico
- `POST /api/checklist` - Criar novo checklist
- `PUT /api/checklist/:id` - Atualizar checklist
- `DELETE /api/checklist/:id` - Excluir checklist

**Middlewares:**
- Autenticação obrigatória
- Validação de dados
- Controle de acesso baseado em roles

## Padrões de Implementação

### 1. Estrutura Padrão
```typescript
import { Router } from 'express';
import { Controller } from '../controllers/Controller';
import { authMiddleware } from '../middlewares/auth';
import { validateRequest } from '../middlewares/validation';

const router = Router();
const controller = new Controller();

// Rotas públicas
router.get('/public', controller.publicMethod);

// Rotas protegidas
router.get('/protected', authMiddleware(), controller.protectedMethod);

// Rotas administrativas
router.get('/admin', authMiddleware('admin'), controller.adminMethod);

// Rotas com validação
router.post('/data', authMiddleware(), validateRequest(schema), controller.createMethod);

export { router as routesName };
```

### 2. Convenções RESTful
- `GET` - Recuperar dados
- `POST` - Criar novos recursos
- `PUT` - Atualizar recursos existentes
- `DELETE` - Excluir recursos
- `PATCH` - Atualização parcial

### 3. Estrutura de URLs
- `/api/resource` - Recurso principal
- `/api/resource/:id` - Recurso específico
- `/api/resource/:id/subresource` - Sub-recurso
- `/api/resource/search` - Busca

## Middlewares Aplicados

### 1. Middlewares Globais
- **CORS** - Controle de acesso cross-origin
- **JSON Parsing** - Parsing de dados JSON
- **URL Encoding** - Parsing de dados de formulário
- **Error Handling** - Tratamento global de erros

### 2. Middlewares Específicos
- **Authentication** - Verificação de tokens JWT
- **Authorization** - Controle de acesso baseado em roles
- **Validation** - Validação de dados de entrada
- **Rate Limiting** - Controle de taxa de requisições

### 3. Ordem de Aplicação
1. Middlewares globais
2. Middlewares de rota
3. Middlewares de endpoint
4. Controller
5. Response

## Segurança

### 1. Autenticação
- Tokens JWT obrigatórios
- Verificação de expiração
- Validação de assinatura
- Controle de sessão

### 2. Autorização
- Controle de acesso baseado em roles
- Verificação de permissões
- Proteção de endpoints sensíveis
- Auditoria de acesso

### 3. Validação
- Sanitização de dados
- Validação de tipos
- Prevenção de ataques
- Controle de entrada

## Performance

### 1. Otimização
- Middlewares eficientes
- Cache de validações
- Compressão de respostas
- Otimização de consultas

### 2. Escalabilidade
- Rotas stateless
- Suporte a múltiplas instâncias
- Balanceamento de carga
- Distribuição de requisições

## Monitoramento

### 1. Logs
- Logging de requisições
- Logging de erros
- Logging de performance
- Métricas de uso

### 2. Métricas
- Contagem de requisições
- Tempo de resposta
- Taxa de erro
- Uso de recursos

## Extensibilidade

### 1. Novas Rotas
- Estrutura modular
- Fácil adição de endpoints
- Reutilização de middlewares
- Padrões consistentes

### 2. Funcionalidades Customizadas
- Implementação de endpoints específicos
- Integração com sistemas externos
- Personalização de comportamento
- Extensão de funcionalidades

## Troubleshooting

### 1. Problemas Comuns
- Erros de roteamento
- Problemas de middleware
- Erros de validação
- Problemas de autenticação

### 2. Soluções
- Verificação de configuração
- Revisão de middlewares
- Verificação de validações
- Análise de logs

## Próximos Passos

### 1. Melhorias Planejadas
- Implementação de rate limiting
- Adição de logs estruturados
- Implementação de cache
- Otimização de performance

### 2. Novas Rotas
- Rotas de relatórios
- Rotas de notificações
- Rotas de auditoria
- Rotas de configuração

### 3. Integração
- Integração com sistemas externos
- Integração com serviços de terceiros
- Integração com sistemas de monitoramento
- Integração com sistemas de segurança
