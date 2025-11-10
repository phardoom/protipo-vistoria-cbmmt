# Backend - Controllers

## Visão Geral

Os controllers são responsáveis por gerenciar o fluxo HTTP, recebendo requisições, validando dados, chamando services e retornando respostas. Eles seguem o padrão de arquitetura em camadas, mantendo-se focados apenas na lógica de apresentação e roteamento.

## Estrutura de Controllers

### 1. AuthController (`src/controllers/AuthController.ts`)

**Responsabilidade:** Gerenciar autenticação e autorização de usuários.

**Endpoints:**
- `POST /auth/login` - Login de usuário
- `POST /auth/register` - Registro de usuário
- `POST /auth/logout` - Logout de usuário
- `GET /auth/me` - Obter dados do usuário logado

**Funcionalidades:**
- Validação de credenciais
- Geração de tokens JWT
- Verificação de permissões
- Gerenciamento de sessões

**Implementação:**
```typescript
export class AuthController {
  async login(req: Request, res: Response): Promise<void> {
    // Lógica de login
  }

  async register(req: Request, res: Response): Promise<void> {
    // Lógica de registro
  }

  async logout(req: Request, res: Response): Promise<void> {
    // Lógica de logout
  }

  async getMe(req: Request, res: Response): Promise<void> {
    // Obter dados do usuário
  }
}
```

### 2. VistoriaController (`src/controllers/VistoriaController.ts`)

**Responsabilidade:** Gerenciar operações relacionadas a vistorias.

**Endpoints:**
- `GET /vistorias` - Listar vistorias
- `GET /vistorias/:id` - Obter vistoria específica
- `POST /vistorias` - Criar nova vistoria
- `PUT /vistorias/:id` - Atualizar vistoria
- `DELETE /vistorias/:id` - Excluir vistoria

**Funcionalidades:**
- CRUD de vistorias
- Validação de dados de entrada
- Controle de acesso baseado em roles
- Tratamento de erros

### 3. PscipController (`src/controllers/PscipController.ts`)

**Responsabilidade:** Gerenciar processos PSCIP (Plano de Segurança Contra Incêndio e Pânico).

**Endpoints:**
- `GET /pscip` - Listar processos PSCIP
- `GET /pscip/:id` - Obter processo específico
- `POST /pscip` - Criar novo processo
- `PUT /pscip/:id` - Atualizar processo
- `DELETE /pscip/:id` - Excluir processo

**Funcionalidades:**
- Gerenciamento de processos PSCIP
- Validação de dados específicos
- Controle de acesso administrativo
- Integração com vistorias

### 4. ResponsavelTecnicoController (`src/controllers/ResponsavelTecnicoController.ts`)

**Responsabilidade:** Gerenciar responsáveis técnicos.

**Endpoints:**
- `GET /responsaveis` - Listar responsáveis
- `GET /responsaveis/:id` - Obter responsável específico
- `POST /responsaveis` - Criar novo responsável
- `PUT /responsaveis/:id` - Atualizar responsável
- `DELETE /responsaveis/:id` - Excluir responsável

**Funcionalidades:**
- CRUD de responsáveis técnicos
- Validação de dados profissionais
- Controle de acesso administrativo
- Associação com vistorias

### 5. ChecklistController (`src/controllers/ChecklistController.ts`)

**Responsabilidade:** Gerenciar checklists de vistoria.

**Endpoints:**
- `GET /checklist` - Listar checklists
- `GET /checklist/:id` - Obter checklist específico
- `POST /checklist` - Criar novo checklist
- `PUT /checklist/:id` - Atualizar checklist
- `DELETE /checklist/:id` - Excluir checklist

**Funcionalidades:**
- Gerenciamento de checklists
- Validação de itens obrigatórios
- Controle de acesso baseado em roles
- Integração com vistorias

## Padrões de Implementação

### 1. Estrutura Padrão
```typescript
export class ControllerName {
  constructor(private service: ServiceName) {}

  async methodName(req: Request, res: Response): Promise<void> {
    try {
      // Validação de dados
      // Chamada do service
      // Retorno da resposta
    } catch (error) {
      // Tratamento de erro
    }
  }
}
```

### 2. Tratamento de Erros
- Captura de exceções
- Logging de erros
- Retorno de respostas HTTP apropriadas
- Códigos de status corretos

### 3. Validação de Dados
- Verificação de campos obrigatórios
- Validação de tipos
- Sanitização de entrada
- Uso de middlewares de validação

## Fluxo de Requisição

### 1. Recebimento
```
Cliente → Controller → Validação → Service → Repository → Resposta
```

### 2. Processamento
1. **Recebimento** - Controller recebe a requisição
2. **Validação** - Validação de dados de entrada
3. **Autorização** - Verificação de permissões
4. **Service** - Chamada do service apropriado
5. **Resposta** - Retorno da resposta HTTP

### 3. Tratamento de Erros
- Captura de exceções do service
- Logging de erros
- Retorno de mensagens de erro apropriadas
- Códigos de status HTTP corretos

## Segurança

### 1. Autenticação
- Verificação de tokens JWT
- Validação de sessões
- Controle de acesso

### 2. Autorização
- Verificação de roles
- Controle de permissões
- Proteção de endpoints sensíveis

### 3. Validação
- Sanitização de dados
- Validação de tipos
- Prevenção de ataques

## Performance

### 1. Otimização
- Controllers leves
- Minimização de lógica de negócio
- Uso eficiente de services

### 2. Cache
- Cache de respostas quando apropriado
- Cache de validações
- Otimização de consultas

## Monitoramento

### 1. Logs
- Logging de requisições
- Logging de erros
- Logging de performance

### 2. Métricas
- Contagem de requisições
- Tempo de resposta
- Taxa de erro

## Extensibilidade

### 1. Novos Controllers
- Estrutura modular
- Interface padrão
- Reutilização de funcionalidades

### 2. Funcionalidades Customizadas
- Implementação de endpoints específicos
- Integração com sistemas externos
- Personalização de comportamento

## Troubleshooting

### 1. Problemas Comuns
- Erros de validação
- Problemas de autenticação
- Erros de autorização

### 2. Soluções
- Verificação de middlewares
- Revisão de validações
- Verificação de permissões

## Próximos Passos

### 1. Melhorias Planejadas
- Implementação de cache
- Adição de logs estruturados
- Implementação de rate limiting

### 2. Novos Controllers
- Controller de relatórios
- Controller de notificações
- Controller de auditoria

### 3. Integração
- Integração com sistemas externos
- Integração com serviços de terceiros
- Integração com sistemas de monitoramento
