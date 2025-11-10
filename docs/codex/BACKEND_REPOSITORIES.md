# Backend - Repositories

## Visão Geral

Os repositories são responsáveis por abstrair o acesso aos dados, fornecendo uma interface limpa para operações de persistência. Eles implementam o padrão Repository, isolando a lógica de acesso a dados da lógica de negócio.

## Estrutura de Repositories

### 1. Repository Base (`src/repositories/index.ts`)

**Responsabilidade:** Interface base para todos os repositories.

**Funcionalidades:**
- Definição de métodos padrão (CRUD)
- Interface comum para operações de dados
- Abstração de implementações específicas
- Contratos para operações de persistência

**Implementação:**
```typescript
export interface BaseRepository<T> {
  findAll(): Promise<T[]>;
  findById(id: string): Promise<T | null>;
  create(data: Partial<T>): Promise<T>;
  update(id: string, data: Partial<T>): Promise<T>;
  delete(id: string): Promise<boolean>;
}
```

### 2. Implementações Específicas

#### 2.1. VistoriaRepository
**Responsabilidade:** Gerenciar dados de vistorias.

**Operações:**
- `findAll()` - Listar todas as vistorias
- `findById(id)` - Buscar vistoria por ID
- `create(data)` - Criar nova vistoria
- `update(id, data)` - Atualizar vistoria
- `delete(id)` - Excluir vistoria
- `findByResponsavel(id)` - Buscar vistorias por responsável
- `findByStatus(status)` - Buscar vistorias por status

#### 2.2. PscipRepository
**Responsabilidade:** Gerenciar dados de processos PSCIP.

**Operações:**
- `findAll()` - Listar todos os processos
- `findById(id)` - Buscar processo por ID
- `create(data)` - Criar novo processo
- `update(id, data)` - Atualizar processo
- `delete(id)` - Excluir processo
- `findByEdificacao(id)` - Buscar processos por edificação

#### 2.3. ResponsavelTecnicoRepository
**Responsabilidade:** Gerenciar dados de responsáveis técnicos.

**Operações:**
- `findAll()` - Listar todos os responsáveis
- `findById(id)` - Buscar responsável por ID
- `create(data)` - Criar novo responsável
- `update(id, data)` - Atualizar responsável
- `delete(id)` - Excluir responsável
- `findByCrea(crea)` - Buscar por CREA
- `findByEmail(email)` - Buscar por email

#### 2.4. ChecklistRepository
**Responsabilidade:** Gerenciar dados de checklists.

**Operações:**
- `findAll()` - Listar todos os checklists
- `findById(id)` - Buscar checklist por ID
- `create(data)` - Criar novo checklist
- `update(id, data)` - Atualizar checklist
- `delete(id)` - Excluir checklist
- `findByVistoria(id)` - Buscar checklist por vistoria

## Padrões de Implementação

### 1. Estrutura Padrão
```typescript
export class RepositoryName implements BaseRepository<EntityType> {
  private data: EntityType[] = [];

  async findAll(): Promise<EntityType[]> {
    return this.data;
  }

  async findById(id: string): Promise<EntityType | null> {
    return this.data.find(item => item.id === id) || null;
  }

  async create(data: Partial<EntityType>): Promise<EntityType> {
    const newItem = { ...data, id: generateId() } as EntityType;
    this.data.push(newItem);
    return newItem;
  }

  async update(id: string, data: Partial<EntityType>): Promise<EntityType> {
    const index = this.data.findIndex(item => item.id === id);
    if (index === -1) throw new Error('Item not found');
    
    this.data[index] = { ...this.data[index], ...data };
    return this.data[index];
  }

  async delete(id: string): Promise<boolean> {
    const index = this.data.findIndex(item => item.id === id);
    if (index === -1) return false;
    
    this.data.splice(index, 1);
    return true;
  }
}
```

### 2. Validação de Dados
- Validação de tipos
- Verificação de campos obrigatórios
- Sanitização de dados
- Tratamento de erros

### 3. Tratamento de Erros
- Captura de exceções
- Logging de erros
- Retorno de erros apropriados
- Validação de existência

## Implementação Atual (In-Memory)

### 1. Armazenamento
- Dados armazenados em memória
- Arrays para cada entidade
- IDs únicos gerados automaticamente
- Persistência durante execução

### 2. Vantagens
- Simplicidade de implementação
- Rápido para desenvolvimento
- Sem dependências externas
- Fácil de testar

### 3. Limitações
- Dados perdidos ao reiniciar
- Não escalável
- Sem persistência real
- Limitado a uma instância

## Migração para Banco de Dados

### 1. Estratégia de Migração
- Manutenção da interface atual
- Implementação de adapters
- Migração gradual
- Testes de compatibilidade

### 2. Implementação com Banco
```typescript
export class DatabaseRepository<T> implements BaseRepository<T> {
  constructor(private db: Database) {}

  async findAll(): Promise<T[]> {
    return await this.db.query('SELECT * FROM table');
  }

  async findById(id: string): Promise<T | null> {
    const result = await this.db.query('SELECT * FROM table WHERE id = ?', [id]);
    return result[0] || null;
  }

  async create(data: Partial<T>): Promise<T> {
    const id = generateId();
    await this.db.query('INSERT INTO table (id, ...) VALUES (?, ...)', [id, ...]);
    return { ...data, id } as T;
  }

  async update(id: string, data: Partial<T>): Promise<T> {
    await this.db.query('UPDATE table SET ... WHERE id = ?', [id]);
    return await this.findById(id);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db.query('DELETE FROM table WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}
```

## Performance

### 1. Otimização de Consultas
- Índices apropriados
- Consultas eficientes
- Paginação de resultados
- Cache de consultas frequentes

### 2. Escalabilidade
- Suporte a múltiplas instâncias
- Balanceamento de carga
- Replicação de dados
- Particionamento

## Segurança

### 1. Validação de Dados
- Sanitização de entrada
- Validação de tipos
- Prevenção de SQL injection
- Controle de acesso

### 2. Auditoria
- Logging de operações
- Rastreamento de mudanças
- Controle de versões
- Backup de dados

## Monitoramento

### 1. Logs
- Logging de operações
- Logging de erros
- Logging de performance
- Métricas de uso

### 2. Alertas
- Monitoramento de performance
- Alertas de erro
- Monitoramento de capacidade
- Alertas de segurança

## Extensibilidade

### 1. Novos Repositories
- Estrutura modular
- Interface padrão
- Reutilização de funcionalidades
- Fácil adição de novos

### 2. Funcionalidades Customizadas
- Implementação de métodos específicos
- Integração com sistemas externos
- Personalização de comportamento
- Extensão de funcionalidades

## Troubleshooting

### 1. Problemas Comuns
- Erros de validação
- Problemas de performance
- Erros de conexão
- Problemas de dados

### 2. Soluções
- Verificação de logs
- Análise de performance
- Verificação de configuração
- Testes de conectividade

## Próximos Passos

### 1. Melhorias Planejadas
- Implementação de cache
- Adição de logs estruturados
- Implementação de backup
- Otimização de performance

### 2. Novos Repositories
- Repository de auditoria
- Repository de logs
- Repository de configurações
- Repository de usuários

### 3. Integração
- Integração com banco de dados
- Integração com sistemas de cache
- Integração com sistemas de monitoramento
- Integração com sistemas de backup
