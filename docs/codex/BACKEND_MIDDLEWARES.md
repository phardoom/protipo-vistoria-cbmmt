# Backend - Middlewares

## Visão Geral

Os middlewares do sistema são responsáveis por interceptar e processar requisições HTTP antes que cheguem aos controllers. Eles implementam funcionalidades transversais como autenticação, validação e tratamento de erros.

## Estrutura de Middlewares

### 1. Auth Middleware (`src/middlewares/auth.ts`)

**Responsabilidade:** Validação de tokens JWT e controle de acesso.

**Funcionalidades:**
- Verificação de token JWT no header Authorization
- Validação da estrutura do token
- Verificação de expiração
- Extração de informações do usuário do token
- Controle de acesso baseado em roles (admin/user)

**Implementação:**
```typescript
export const authMiddleware = (requiredRole?: 'admin' | 'user') => {
  return (req: Request, res: Response, next: NextFunction) => {
    // Lógica de autenticação
  };
};
```

**Uso:**
- Rotas protegidas que requerem autenticação
- Rotas administrativas que requerem role de admin
- Validação de sessão de usuário

### 2. Validation Middleware (`src/middlewares/validation.ts`)

**Responsabilidade:** Validação de dados de entrada das requisições.

**Funcionalidades:**
- Validação de schemas de dados
- Verificação de tipos e formatos
- Validação de campos obrigatórios
- Sanitização de dados de entrada
- Tratamento de erros de validação

**Implementação:**
```typescript
export const validateRequest = (schema: any) => {
  return (req: Request, res: Response, next: NextFunction) => {
    // Lógica de validação
  };
};
```

**Uso:**
- Validação de dados de login
- Validação de dados de vistoria
- Validação de dados de responsável técnico
- Validação de dados de checklist

## Fluxo de Execução

### 1. Requisição HTTP
```
Cliente → Servidor → Middleware Stack → Controller → Service → Repository
```

### 2. Ordem de Execução
1. **Validation Middleware** - Valida dados de entrada
2. **Auth Middleware** - Verifica autenticação e autorização
3. **Controller** - Processa a requisição
4. **Service** - Executa lógica de negócio
5. **Repository** - Acessa dados

### 3. Tratamento de Erros
- Middlewares capturam erros de validação
- Middlewares capturam erros de autenticação
- Middlewares capturam erros de autorização
- Retorno de respostas HTTP apropriadas

## Configuração e Uso

### 1. Aplicação de Middlewares
```typescript
// Rota protegida com autenticação
router.get('/protected', authMiddleware(), controller.method);

// Rota administrativa
router.get('/admin', authMiddleware('admin'), controller.method);

// Rota com validação
router.post('/data', validateRequest(schema), controller.method);
```

### 2. Middlewares Globais
- Aplicados a todas as rotas
- Configurados no arquivo principal (`src/index.ts`)
- Incluem tratamento de CORS, parsing de JSON, etc.

### 3. Middlewares Específicos
- Aplicados a rotas específicas
- Configurados nos arquivos de rota
- Incluem autenticação, validação, etc.

## Segurança

### 1. Autenticação JWT
- Tokens seguros com expiração
- Verificação de assinatura
- Validação de estrutura

### 2. Autorização
- Controle de acesso baseado em roles
- Verificação de permissões
- Proteção de rotas sensíveis

### 3. Validação de Dados
- Sanitização de entrada
- Validação de tipos
- Prevenção de ataques de injeção

## Monitoramento e Logs

### 1. Logs de Middleware
- Registro de tentativas de autenticação
- Registro de erros de validação
- Registro de acessos não autorizados

### 2. Métricas
- Contagem de requisições autenticadas
- Contagem de erros de validação
- Contagem de acessos negados

## Extensibilidade

### 1. Novos Middlewares
- Estrutura modular para adição de novos middlewares
- Interface padrão para implementação
- Reutilização de funcionalidades comuns

### 2. Middlewares Customizados
- Implementação de funcionalidades específicas
- Integração com sistemas externos
- Personalização de comportamento

## Considerações de Performance

### 1. Otimização
- Middlewares leves e eficientes
- Cache de validações quando possível
- Minimização de operações síncronas

### 2. Escalabilidade
- Middlewares stateless
- Suporte a múltiplas instâncias
- Balanceamento de carga

## Troubleshooting

### 1. Problemas Comuns
- Tokens JWT inválidos ou expirados
- Erros de validação de dados
- Problemas de autorização

### 2. Soluções
- Verificação de configuração de JWT
- Revisão de schemas de validação
- Verificação de roles e permissões

## Próximos Passos

### 1. Melhorias Planejadas
- Implementação de rate limiting
- Adição de logs estruturados
- Implementação de cache de validações

### 2. Novos Middlewares
- Middleware de compressão
- Middleware de cache
- Middleware de monitoramento

### 3. Integração
- Integração com sistemas de monitoramento
- Integração com sistemas de logs
- Integração com sistemas de segurança
