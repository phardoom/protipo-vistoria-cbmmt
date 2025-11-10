# Banco de Dados Atual - Sistema de Auto Vistoria Digital CBMMT

## Visão Geral

Este documento descreve a estrutura de dados atual do sistema, que utiliza persistência em memória para o protótipo. Os dados são armazenados em estruturas JavaScript/TypeScript e simulam um banco de dados relacional.

## Estrutura de Dados Mockados

### Características da Implementação Atual
- **Persistência**: Dados armazenados em memória durante execução
- **Formato**: Interfaces TypeScript com dados mockados
- **Relacionamentos**: Implementados através de referências por ID
- **Validação**: Validações básicas em tempo de execução
- **Reset**: Dados são perdidos ao reiniciar o servidor

## Interfaces TypeScript Completas

### 1. User (Usuários do Sistema)

```typescript
interface User {
  id: string;                    // UUID único do usuário
  email: string;                 // Email único para login
  name: string;                  // Nome completo do usuário
  role: 'admin' | 'responsavel_tecnico';  // Perfil do usuário
  crea?: string;                 // CREA (apenas para RT)
  telefone?: string;             // Telefone de contato
  status?: 'ativo' | 'inativo' | 'pendente';  // Status do usuário
  createdAt: Date;              // Data de criação
}
```

**Dados Mockados:**
```typescript
const mockUsers: User[] = [
  {
    id: 'admin-001',
    email: 'admin@vistoria.com',
    name: 'Administrador Sistema',
    role: 'admin',
    status: 'ativo',
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'rt-001',
    email: 'rt@vistoria.com',
    name: 'João Silva',
    role: 'responsavel_tecnico',
    crea: '123456',
    telefone: '(65) 99999-9999',
    status: 'ativo',
    createdAt: new Date('2024-01-01')
  }
];
```

### 2. Edificacao (Edificações Vistoriadas)

```typescript
interface Edificacao {
  id: string;                    // UUID único da edificação
  endereco: string;              // Endereço completo
  numero: string;                // Número do imóvel
  bairro: string;                // Bairro
  cidade: string;                // Cidade
  cep: string;                   // CEP
  tipoOcupacao: 'comercial' | 'industrial' | 'residencial';  // Tipo de ocupação
  proprietario: {                // Dados do proprietário
    nome: string;
    cpf: string;
    telefone: string;
  };
  responsavelTecnico: {          // Dados do RT responsável
    nome: string;
    crea: string;
    telefone: string;
  };
  coordenadas: {                 // Coordenadas GPS
    latitude: number;
    longitude: number;
  };
}
```

**Dados Mockados:**
```typescript
const mockEdificacoes: Edificacao[] = [
  {
    id: 'edif-001',
    endereco: 'Rua das Flores',
    numero: '123',
    bairro: 'Centro',
    cidade: 'Cuiabá',
    cep: '78000-000',
    tipoOcupacao: 'comercial',
    proprietario: {
      nome: 'Maria Santos',
      cpf: '123.456.789-00',
      telefone: '(65) 88888-8888'
    },
    responsavelTecnico: {
      nome: 'João Silva',
      crea: '123456',
      telefone: '(65) 99999-9999'
    },
    coordenadas: {
      latitude: -15.6014,
      longitude: -56.0979
    }
  }
];
```

### 3. Vistoria (Vistorias Realizadas)

```typescript
interface Vistoria {
  id: string;                    // UUID único da vistoria
  edificacao: Edificacao;        // Referência à edificação
  checklist: ChecklistResponse[]; // Respostas do checklist
  fotos: Foto[];                 // Fotos anexadas
  status: 'em_andamento' | 'concluida' | 'aprovada' | 'reprovada' | 
          'aguardando_responsavel' | 'em_execucao' | 'aguardando_aprovacao';
  protocolo?: string;            // Número do protocolo gerado
  dataInicio: Date;             // Data de início da vistoria
  dataConclusao?: Date;         // Data de conclusão
  observacoesGerais?: string;   // Observações gerais do RT
  responsavelTecnicoId?: string; // ID do RT responsável
  prazoVencimento?: string;     // Prazo para conclusão
  dataAtribuicao?: string;      // Data de atribuição ao RT
  statusAprovacao?: 'pendente' | 'aprovada' | 'reprovada' | 'correcao_solicitada';
  comentariosAprovacao?: string; // Comentários do aprovador
  dataAprovacao?: string;       // Data da aprovação
  aprovadoPor?: string;         // ID do usuário que aprovou
}
```

### 4. ChecklistItem (Itens do Checklist)

```typescript
interface ChecklistItem {
  id: string;                    // UUID único do item
  categoria: string;             // Categoria do item
  descricao: string;             // Descrição da questão
  tipoOcupacao: string[];        // Tipos de ocupação aplicáveis
  obrigatorio: boolean;          // Se é obrigatório responder
  tipoResposta: 'sim_nao' | 'texto' | 'multipla_escolha';  // Tipo de resposta
  opcoes?: string[];            // Opções para múltipla escolha
  observacao?: string;          // Observação adicional
}
```

### 5. ChecklistResponse (Respostas do Checklist)

```typescript
interface ChecklistResponse {
  id: string;                    // UUID único da resposta
  checklistItemId: string;       // Referência ao item do checklist
  resposta: string;               // Resposta fornecida
  observacao?: string;           // Observação adicional
  dataResposta: Date;           // Data da resposta
}
```

### 6. Foto (Evidências Fotográficas)

```typescript
interface Foto {
  id: string;                    // UUID único da foto
  url: string;                   // URL ou base64 da imagem
  latitude: number;              // Coordenada GPS latitude
  longitude: number;             // Coordenada GPS longitude
  timestamp: Date;               // Data/hora da captura
  descricao?: string;            // Descrição opcional
}
```

### 7. PscipProcess (Processos PSCIP Aprovados)

```typescript
interface PscipProcess {
  id: string;                    // UUID único do processo
  numeroProcesso: string;        // Número do processo PSCIP
  edificacao: Edificacao;         // Referência à edificação
  responsavelTecnico: {          // Dados do RT do processo
    nome: string;
    crea: string;
    telefone: string;
    email: string;
  };
  status: 'aprovado' | 'pendente' | 'reprovado';  // Status do processo
  dataAprovacao: string | Date;  // Data de aprovação
  normaTecnica: string;          // Norma técnica aplicável
  risco: 'baixo' | 'medio' | 'alto';  // Nível de risco
  autoVistoriaElegivel: boolean; // Se é elegível para auto vistoria
  observacoes?: string;          // Observações do processo
}
```

## Relacionamentos Entre Entidades

### Diagrama ER Lógico

```mermaid
erDiagram
    USER {
        string id PK
        string email UK
        string name
        string role
        string crea
        string telefone
        string status
        date createdAt
    }
    
    EDIFICACAO {
        string id PK
        string endereco
        string numero
        string bairro
        string cidade
        string cep
        string tipoOcupacao
        object proprietario
        object responsavelTecnico
        object coordenadas
    }
    
    VISTORIA {
        string id PK
        string edificacaoId FK
        string responsavelTecnicoId FK
        string status
        string protocolo
        date dataInicio
        date dataConclusao
        string observacoesGerais
        string statusAprovacao
        string comentariosAprovacao
        string aprovadoPor FK
    }
    
    CHECKLIST_ITEM {
        string id PK
        string categoria
        string descricao
        array tipoOcupacao
        boolean obrigatorio
        string tipoResposta
        array opcoes
        string observacao
    }
    
    CHECKLIST_RESPONSE {
        string id PK
        string vistoriaId FK
        string checklistItemId FK
        string resposta
        string observacao
        date dataResposta
    }
    
    FOTO {
        string id PK
        string vistoriaId FK
        string url
        number latitude
        number longitude
        date timestamp
        string descricao
    }
    
    PSCIP_PROCESS {
        string id PK
        string numeroProcesso UK
        string edificacaoId FK
        object responsavelTecnico
        string status
        date dataAprovacao
        string normaTecnica
        string risco
        boolean autoVistoriaElegivel
        string observacoes
    }
    
    USER ||--o{ VISTORIA : "responsavelTecnicoId"
    USER ||--o{ VISTORIA : "aprovadoPor"
    EDIFICACAO ||--o{ VISTORIA : "edificacaoId"
    EDIFICACAO ||--o{ PSCIP_PROCESS : "edificacaoId"
    VISTORIA ||--o{ CHECKLIST_RESPONSE : "vistoriaId"
    VISTORIA ||--o{ FOTO : "vistoriaId"
    CHECKLIST_ITEM ||--o{ CHECKLIST_RESPONSE : "checklistItemId"
```

## Descrição Detalhada das Entidades

### 1. User (Usuários)

**Propósito**: Armazenar informações de todos os usuários do sistema (administradores e responsáveis técnicos).

**Campos Principais**:
- `id`: Identificador único (UUID)
- `email`: Email único para autenticação
- `role`: Define permissões ('admin' ou 'responsavel_tecnico')
- `crea`: Número do CREA (obrigatório para RTs)
- `status`: Controla acesso ao sistema

**Relacionamentos**:
- Uma vistoria pode ter um RT responsável
- Um usuário pode aprovar múltiplas vistorias

### 2. Edificacao (Edificações)

**Propósito**: Armazenar dados completos das edificações que serão vistoriadas.

**Campos Principais**:
- `tipoOcupacao`: Define qual checklist será aplicado
- `coordenadas`: GPS para geolocalização
- `proprietario`: Dados do proprietário do imóvel
- `responsavelTecnico`: RT responsável pela edificação

**Relacionamentos**:
- Uma edificação pode ter múltiplas vistorias
- Uma edificação pode ter múltiplos processos PSCIP

### 3. Vistoria (Vistorias)

**Propósito**: Representar o processo completo de uma vistoria, desde criação até aprovação.

**Campos Principais**:
- `status`: Controla o fluxo da vistoria
- `protocolo`: Número único gerado automaticamente
- `checklist`: Respostas do checklist preenchido
- `fotos`: Evidências fotográficas anexadas

**Estados Possíveis**:
- `aguardando_responsavel`: Aguardando RT iniciar
- `em_execucao`: RT executando vistoria
- `aguardando_aprovacao`: Aguardando aprovação do admin
- `aprovada`: Vistoria aprovada
- `reprovada`: Vistoria reprovada

### 4. ChecklistItem (Itens do Checklist)

**Propósito**: Definir questões que devem ser respondidas durante a vistoria.

**Campos Principais**:
- `categoria`: Agrupa questões relacionadas
- `tipoOcupacao`: Define quais ocupações aplicam o item
- `obrigatorio`: Se a questão deve ser respondida
- `tipoResposta`: Define formato da resposta esperada

**Tipos de Resposta**:
- `sim_nao`: Resposta binária
- `texto`: Resposta livre em texto
- `multipla_escolha`: Seleção de opções predefinidas

### 5. Foto (Evidências Fotográficas)

**Propósito**: Armazenar fotos capturadas durante a vistoria com geolocalização.

**Campos Principais**:
- `url`: Referência à imagem (base64 ou URL)
- `latitude/longitude`: Coordenadas GPS obrigatórias
- `timestamp`: Data/hora da captura
- `descricao`: Descrição opcional da foto

**Validações**:
- Máximo 10 fotos por vistoria
- GPS obrigatório para todas as fotos
- Formatos aceitos: JPEG, PNG

### 6. PscipProcess (Processos PSCIP)

**Propósito**: Representar processos PSCIP aprovados que podem gerar vistorias.

**Campos Principais**:
- `numeroProcesso`: Número único do processo PSCIP
- `autoVistoriaElegivel`: Se pode gerar auto vistoria
- `risco`: Nível de risco (baixo, médio, alto)
- `normaTecnica`: Norma técnica aplicável

**Critérios de Elegibilidade**:
- Status deve ser 'aprovado'
- `autoVistoriaElegivel` deve ser true
- RT deve estar ativo

## Estrutura de Dados Mockados Atual

### Usuários de Teste

```typescript
const mockUsers = [
  {
    id: 'admin-001',
    email: 'admin@vistoria.com',
    name: 'Administrador Sistema',
    role: 'admin',
    status: 'ativo',
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'rt-001',
    email: 'rt@vistoria.com',
    name: 'João Silva',
    role: 'responsavel_tecnico',
    crea: '123456',
    telefone: '(65) 99999-9999',
    status: 'ativo',
    createdAt: new Date('2024-01-01')
  }
];
```

### Processos PSCIP de Exemplo

```typescript
const mockPscipProcesses = [
  {
    id: 'pscip-001',
    numeroProcesso: 'PSCIP-2024-001',
    edificacao: mockEdificacoes[0],
    responsavelTecnico: {
      nome: 'João Silva',
      crea: '123456',
      telefone: '(65) 99999-9999',
      email: 'rt@vistoria.com'
    },
    status: 'aprovado',
    dataAprovacao: '2024-01-15',
    normaTecnica: 'NBR 9077',
    risco: 'medio',
    autoVistoriaElegivel: true,
    observacoes: 'Processo aprovado com ressalvas'
  }
];
```

### Itens de Checklist por Tipo de Ocupação

```typescript
const mockChecklistItems = [
  // Checklist Comercial
  {
    id: 'check-001',
    categoria: 'Sistema de Detecção',
    descricao: 'O sistema de detecção de incêndio está funcionando?',
    tipoOcupacao: ['comercial'],
    obrigatorio: true,
    tipoResposta: 'sim_nao'
  },
  {
    id: 'check-002',
    categoria: 'Saídas de Emergência',
    descricao: 'As saídas de emergência estão desobstruídas?',
    tipoOcupacao: ['comercial', 'industrial'],
    obrigatorio: true,
    tipoResposta: 'sim_nao'
  },
  // Checklist Industrial
  {
    id: 'check-003',
    categoria: 'Equipamentos de Combate',
    descricao: 'Os extintores estão dentro do prazo de validade?',
    tipoOcupacao: ['industrial'],
    obrigatorio: true,
    tipoResposta: 'sim_nao'
  },
  // Checklist Residencial
  {
    id: 'check-004',
    categoria: 'Instalações Elétricas',
    descricao: 'As instalações elétricas estão em conformidade?',
    tipoOcupacao: ['residencial'],
    obrigatorio: true,
    tipoResposta: 'sim_nao'
  }
];
```

## Operações CRUD Implementadas

### Repositórios em Memória

Cada entidade possui um repositório que implementa operações básicas:

```typescript
interface Repository<T> {
  findAll(): Promise<T[]>;
  findById(id: string): Promise<T | null>;
  create(data: Omit<T, 'id'>): Promise<T>;
  update(id: string, data: Partial<T>): Promise<T>;
  delete(id: string): Promise<boolean>;
  findBy(field: keyof T, value: any): Promise<T[]>;
}
```

### Exemplo de Implementação

```typescript
class VistoriaRepository implements Repository<Vistoria> {
  private vistorias: Vistoria[] = [];
  
  async findAll(): Promise<Vistoria[]> {
    return [...this.vistorias];
  }
  
  async findById(id: string): Promise<Vistoria | null> {
    return this.vistorias.find(v => v.id === id) || null;
  }
  
  async create(data: Omit<Vistoria, 'id'>): Promise<Vistoria> {
    const vistoria: Vistoria = {
      id: generateUUID(),
      ...data
    };
    this.vistorias.push(vistoria);
    return vistoria;
  }
  
  async update(id: string, data: Partial<Vistoria>): Promise<Vistoria> {
    const index = this.vistorias.findIndex(v => v.id === id);
    if (index === -1) throw new Error('Vistoria não encontrada');
    
    this.vistorias[index] = { ...this.vistorias[index], ...data };
    return this.vistorias[index];
  }
  
  async delete(id: string): Promise<boolean> {
    const index = this.vistorias.findIndex(v => v.id === id);
    if (index === -1) return false;
    
    this.vistorias.splice(index, 1);
    return true;
  }
}
```

## Validações Implementadas

### Validações de Entrada

1. **Email único**: Não permite emails duplicados
2. **CREA único**: Não permite CREAs duplicados para RTs
3. **Campos obrigatórios**: Valida presença de campos obrigatórios
4. **Formatos**: Valida formato de email, telefone, CEP
5. **Relacionamentos**: Valida existência de entidades relacionadas

### Validações de Negócio

1. **Status de vistoria**: Valida transições de status permitidas
2. **Permissões**: Valida se usuário pode executar ação
3. **Elegibilidade**: Valida se processo PSCIP é elegível
4. **Completude**: Valida se checklist está completo
5. **Limites**: Valida limites (ex: máximo de fotos)

## Limitações da Implementação Atual

### 1. Persistência
- **Problema**: Dados são perdidos ao reiniciar servidor
- **Impacto**: Não adequado para produção
- **Solução**: Migração para banco de dados real

### 2. Concorrência
- **Problema**: Não há controle de concorrência
- **Impacto**: Dados podem ser corrompidos com múltiplos usuários
- **Solução**: Implementar locks ou usar banco de dados

### 3. Performance
- **Problema**: Buscas lineares em arrays
- **Impacto**: Performance degrada com muitos dados
- **Solução**: Índices e queries otimizadas

### 4. Backup/Recovery
- **Problema**: Não há mecanismo de backup
- **Impacto**: Perda total de dados em caso de falha
- **Solução**: Backup automático e recovery

### 5. Auditoria
- **Problema**: Não há log de alterações
- **Impacto**: Impossível rastrear mudanças
- **Solução**: Implementar auditoria completa

## Migração Futura

### Estratégia de Migração

1. **Fase 1**: Criar schema do banco de dados
2. **Fase 2**: Implementar ORM/Query Builder
3. **Fase 3**: Migrar repositórios para banco
4. **Fase 4**: Migrar dados mockados
5. **Fase 5**: Implementar migrações automáticas

### Considerações Técnicas

- **Banco sugerido**: PostgreSQL (robustez e recursos avançados)
- **ORM sugerido**: Prisma ou TypeORM
- **Migrações**: Usar sistema de migrações versionadas
- **Seeds**: Manter dados de teste para desenvolvimento

## Conclusão

A estrutura de dados atual em memória serve adequadamente para o protótipo e desenvolvimento inicial, mas apresenta limitações significativas para produção. A migração para um banco de dados relacional é essencial para:

- **Persistência**: Manter dados permanentemente
- **Escalabilidade**: Suportar múltiplos usuários simultâneos
- **Integridade**: Garantir consistência dos dados
- **Performance**: Otimizar consultas e operações
- **Auditoria**: Rastrear todas as alterações

A estrutura atual fornece uma base sólida para a migração, com interfaces bem definidas e relacionamentos claros que facilitarão a implementação do banco de dados real.
