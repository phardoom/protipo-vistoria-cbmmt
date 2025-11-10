# Dicionário de Dados - Sistema de Auto Vistoria Digital CBMMT

## Visão Geral

Este documento apresenta o dicionário de dados completo do Sistema de Auto Vistoria Digital, detalhando todos os campos, tipos de dados, tamanhos, obrigatoriedade, descrições e relacionamentos entre as entidades.

## Convenções Utilizadas

- **PK**: Chave Primária
- **FK**: Chave Estrangeira
- **UK**: Chave Única
- **NN**: Not Null (Obrigatório)
- **NN***: Not Null com constraint específica
- **CK**: Check Constraint
- **IDX**: Índice
- **DEF**: Valor Padrão

## Tabela: users (Usuários do Sistema)

| Campo | Tipo | Tamanho | NN | Descrição | Valores Válidos | Relacionamentos |
|-------|------|---------|----|-----------|-----------------|-----------------|
| id | UUID | - | ✓ | Identificador único do usuário | UUID válido | PK |
| email | VARCHAR | 255 | ✓ | Email único para autenticação | Formato email válido | UK |
| name | VARCHAR | 255 | ✓ | Nome completo do usuário | Texto não vazio | - |
| role | VARCHAR | 50 | ✓ | Perfil do usuário no sistema | 'admin', 'responsavel_tecnico' | CK |
| crea | VARCHAR | 20 | - | Número do CREA (obrigatório para RT) | Formato CREA válido | UK |
| telefone | VARCHAR | 20 | - | Telefone de contato | Formato telefone brasileiro | - |
| status | VARCHAR | 20 | ✓ | Status do usuário | 'ativo', 'inativo', 'pendente' | CK, DEF: 'pendente' |
| created_at | TIMESTAMP | - | ✓ | Data de criação do registro | Data/hora válida | DEF: CURRENT_TIMESTAMP |
| updated_at | TIMESTAMP | - | ✓ | Data da última atualização | Data/hora válida | DEF: CURRENT_TIMESTAMP |

### Constraints da Tabela users

```sql
-- Constraint para CREA obrigatório para RT
CONSTRAINT chk_crea_required_for_rt CHECK (
    (role = 'responsavel_tecnico' AND crea IS NOT NULL) OR 
    (role = 'admin' AND crea IS NULL)
)

-- Índices
IDX: idx_users_email ON users(email)
IDX: idx_users_role ON users(role)
IDX: idx_users_status ON users(status)
IDX: idx_users_crea ON users(crea) WHERE crea IS NOT NULL
```

## Tabela: edificacoes (Edificações Vistoriadas)

| Campo | Tipo | Tamanho | NN | Descrição | Valores Válidos | Relacionamentos |
|-------|------|---------|----|-----------|-----------------|-----------------|
| id | UUID | - | ✓ | Identificador único da edificação | UUID válido | PK |
| endereco | VARCHAR | 500 | ✓ | Endereço completo da edificação | Texto não vazio | - |
| numero | VARCHAR | 20 | ✓ | Número do imóvel | Texto não vazio | - |
| bairro | VARCHAR | 100 | ✓ | Bairro da edificação | Texto não vazio | - |
| cidade | VARCHAR | 100 | ✓ | Cidade da edificação | Texto não vazio | - |
| cep | VARCHAR | 10 | ✓ | CEP da edificação | Formato CEP brasileiro | - |
| tipo_ocupacao | VARCHAR | 50 | ✓ | Tipo de ocupação da edificação | 'comercial', 'industrial', 'residencial' | CK |
| proprietario | JSONB | - | ✓ | Dados do proprietário | JSON válido com campos obrigatórios | - |
| responsavel_tecnico | JSONB | - | ✓ | Dados do RT responsável | JSON válido com campos obrigatórios | - |
| latitude | DECIMAL | 10,8 | ✓ | Coordenada GPS latitude | -90.00000000 a 90.00000000 | - |
| longitude | DECIMAL | 11,8 | ✓ | Coordenada GPS longitude | -180.00000000 a 180.00000000 | - |
| created_at | TIMESTAMP | - | ✓ | Data de criação do registro | Data/hora válida | DEF: CURRENT_TIMESTAMP |
| updated_at | TIMESTAMP | - | ✓ | Data da última atualização | Data/hora válida | DEF: CURRENT_TIMESTAMP |

### Estrutura do JSON proprietario

```json
{
  "nome": "string (obrigatório)",
  "cpf": "string (obrigatório, formato CPF)",
  "telefone": "string (opcional, formato telefone)"
}
```

### Estrutura do JSON responsavel_tecnico

```json
{
  "nome": "string (obrigatório)",
  "crea": "string (obrigatório)",
  "telefone": "string (opcional, formato telefone)"
}
```

### Índices da Tabela edificacoes

```sql
IDX: idx_edificacoes_cidade ON edificacoes(cidade)
IDX: idx_edificacoes_tipo_ocupacao ON edificacoes(tipo_ocupacao)
IDX: idx_edificacoes_coordenadas ON edificacoes USING GIST (point(longitude, latitude))
IDX: idx_edificacoes_proprietario_cpf ON edificacoes USING GIN ((proprietario->>'cpf'))
```

## Tabela: pscip_processes (Processos PSCIP)

| Campo | Tipo | Tamanho | NN | Descrição | Valores Válidos | Relacionamentos |
|-------|------|---------|----|-----------|-----------------|-----------------|
| id | UUID | - | ✓ | Identificador único do processo | UUID válido | PK |
| numero_processo | VARCHAR | 100 | ✓ | Número único do processo PSCIP | Formato PSCIP válido | UK |
| edificacao_id | UUID | - | ✓ | Referência à edificação | UUID válido | FK → edificacoes(id) |
| responsavel_tecnico | JSONB | - | ✓ | Dados do RT do processo | JSON válido com campos obrigatórios | - |
| status | VARCHAR | 20 | ✓ | Status do processo | 'aprovado', 'pendente', 'reprovado' | CK, DEF: 'pendente' |
| data_aprovacao | TIMESTAMP | - | - | Data de aprovação do processo | Data/hora válida | - |
| norma_tecnica | VARCHAR | 200 | ✓ | Norma técnica aplicável | Texto não vazio | - |
| risco | VARCHAR | 20 | ✓ | Nível de risco do processo | 'baixo', 'medio', 'alto' | CK |
| auto_vistoria_elegivel | BOOLEAN | - | ✓ | Se é elegível para auto vistoria | true, false | DEF: false |
| observacoes | TEXT | - | - | Observações do processo | Texto livre | - |
| created_at | TIMESTAMP | - | ✓ | Data de criação do registro | Data/hora válida | DEF: CURRENT_TIMESTAMP |
| updated_at | TIMESTAMP | - | ✓ | Data da última atualização | Data/hora válida | DEF: CURRENT_TIMESTAMP |

### Estrutura do JSON responsavel_tecnico

```json
{
  "nome": "string (obrigatório)",
  "crea": "string (obrigatório)",
  "telefone": "string (opcional)",
  "email": "string (obrigatório, formato email)"
}
```

### Índices da Tabela pscip_processes

```sql
IDX: idx_pscip_numero_processo ON pscip_processes(numero_processo)
IDX: idx_pscip_status ON pscip_processes(status)
IDX: idx_pscip_elegivel ON pscip_processes(auto_vistoria_elegivel) WHERE auto_vistoria_elegivel = TRUE
IDX: idx_pscip_edificacao ON pscip_processes(edificacao_id)
IDX: idx_pscip_data_aprovacao ON pscip_processes(data_aprovacao)
```

## Tabela: vistorias (Vistorias Realizadas)

| Campo | Tipo | Tamanho | NN | Descrição | Valores Válidos | Relacionamentos |
|-------|------|---------|----|-----------|-----------------|-----------------|
| id | UUID | - | ✓ | Identificador único da vistoria | UUID válido | PK |
| edificacao_id | UUID | - | ✓ | Referência à edificação | UUID válido | FK → edificacoes(id) |
| responsavel_tecnico_id | UUID | - | - | Referência ao RT responsável | UUID válido | FK → users(id) |
| status | VARCHAR | 50 | ✓ | Status atual da vistoria | 'em_andamento', 'concluida', 'aprovada', 'reprovada', 'aguardando_responsavel', 'em_execucao', 'aguardando_aprovacao' | CK, DEF: 'aguardando_responsavel' |
| protocolo | VARCHAR | 100 | - | Número do protocolo gerado | Formato VIST-YYYY-DDD-NNNN | UK |
| data_inicio | TIMESTAMP | - | ✓ | Data de início da vistoria | Data/hora válida | DEF: CURRENT_TIMESTAMP |
| data_conclusao | TIMESTAMP | - | - | Data de conclusão da vistoria | Data/hora válida | - |
| observacoes_gerais | TEXT | - | - | Observações gerais do RT | Texto livre | - |
| status_aprovacao | VARCHAR | 50 | - | Status da aprovação | 'pendente', 'aprovada', 'reprovada', 'correcao_solicitada' | CK |
| comentarios_aprovacao | TEXT | - | - | Comentários do aprovador | Texto livre | - |
| data_aprovacao | TIMESTAMP | - | - | Data da aprovação/reprovação | Data/hora válida | - |
| aprovado_por | UUID | - | - | Referência ao usuário que aprovou | UUID válido | FK → users(id) |
| prazo_vencimento | DATE | - | - | Prazo para conclusão da vistoria | Data válida | - |
| data_atribuicao | TIMESTAMP | - | - | Data de atribuição ao RT | Data/hora válida | - |
| created_at | TIMESTAMP | - | ✓ | Data de criação do registro | Data/hora válida | DEF: CURRENT_TIMESTAMP |
| updated_at | TIMESTAMP | - | ✓ | Data da última atualização | Data/hora válida | DEF: CURRENT_TIMESTAMP |

### Constraints da Tabela vistorias

```sql
-- Constraint para transições de status válidas
CONSTRAINT chk_status_transition CHECK (
    (status = 'aguardando_responsavel') OR
    (status = 'em_execucao') OR
    (status = 'aguardando_aprovacao') OR
    (status = 'aprovada') OR
    (status = 'reprovada')
)

-- Índices
IDX: idx_vistorias_status ON vistorias(status)
IDX: idx_vistorias_responsavel ON vistorias(responsavel_tecnico_id)
IDX: idx_vistorias_protocolo ON vistorias(protocolo)
IDX: idx_vistorias_data_inicio ON vistorias(data_inicio)
IDX: idx_vistorias_edificacao ON vistorias(edificacao_id)
IDX: idx_vistorias_aprovacao ON vistorias(status_aprovacao)
```

## Tabela: checklist_items (Itens do Checklist)

| Campo | Tipo | Tamanho | NN | Descrição | Valores Válidos | Relacionamentos |
|-------|------|---------|----|-----------|-----------------|-----------------|
| id | UUID | - | ✓ | Identificador único do item | UUID válido | PK |
| categoria | VARCHAR | 100 | ✓ | Categoria do item | Texto não vazio | - |
| descricao | TEXT | - | ✓ | Descrição da questão | Texto não vazio | - |
| tipo_ocupacao | TEXT[] | - | ✓ | Tipos de ocupação aplicáveis | Array de strings válidas | - |
| obrigatorio | BOOLEAN | - | ✓ | Se é obrigatório responder | true, false | DEF: true |
| tipo_resposta | VARCHAR | 50 | ✓ | Tipo de resposta esperada | 'sim_nao', 'texto', 'multipla_escolha' | CK |
| opcoes | JSONB | - | - | Opções para múltipla escolha | JSON válido com array de strings | - |
| observacao | TEXT | - | - | Observação adicional | Texto livre | - |
| ordem | INTEGER | - | ✓ | Ordem de exibição | Número inteiro >= 0 | DEF: 0 |
| created_at | TIMESTAMP | - | ✓ | Data de criação do registro | Data/hora válida | DEF: CURRENT_TIMESTAMP |
| updated_at | TIMESTAMP | - | ✓ | Data da última atualização | Data/hora válida | DEF: CURRENT_TIMESTAMP |

### Estrutura do JSON opcoes

```json
{
  "opcoes": ["string1", "string2", "string3"]
}
```

### Índices da Tabela checklist_items

```sql
IDX: idx_checklist_items_categoria ON checklist_items(categoria)
IDX: idx_checklist_items_tipo_ocupacao ON checklist_items USING GIN (tipo_ocupacao)
IDX: idx_checklist_items_obrigatorio ON checklist_items(obrigatorio)
IDX: idx_checklist_items_ordem ON checklist_items(ordem)
```

## Tabela: checklist_responses (Respostas do Checklist)

| Campo | Tipo | Tamanho | NN | Descrição | Valores Válidos | Relacionamentos |
|-------|------|---------|----|-----------|-----------------|-----------------|
| id | UUID | - | ✓ | Identificador único da resposta | UUID válido | PK |
| vistoria_id | UUID | - | ✓ | Referência à vistoria | UUID válido | FK → vistorias(id) |
| checklist_item_id | UUID | - | ✓ | Referência ao item do checklist | UUID válido | FK → checklist_items(id) |
| resposta | TEXT | - | ✓ | Resposta fornecida | Texto não vazio | - |
| observacao | TEXT | - | - | Observação adicional | Texto livre | - |
| data_resposta | TIMESTAMP | - | ✓ | Data da resposta | Data/hora válida | DEF: CURRENT_TIMESTAMP |

### Constraints da Tabela checklist_responses

```sql
-- Constraint para evitar duplicatas
CONSTRAINT uk_vistoria_item UNIQUE(vistoria_id, checklist_item_id)

-- Índices
IDX: idx_checklist_responses_vistoria ON checklist_responses(vistoria_id)
IDX: idx_checklist_responses_item ON checklist_responses(checklist_item_id)
IDX: idx_checklist_responses_data ON checklist_responses(data_resposta)
```

## Tabela: fotos (Evidências Fotográficas)

| Campo | Tipo | Tamanho | NN | Descrição | Valores Válidos | Relacionamentos |
|-------|------|---------|----|-----------|-----------------|-----------------|
| id | UUID | - | ✓ | Identificador único da foto | UUID válido | PK |
| vistoria_id | UUID | - | ✓ | Referência à vistoria | UUID válido | FK → vistorias(id) |
| url | TEXT | - | ✓ | URL ou caminho do arquivo | URL válida ou caminho | - |
| latitude | DECIMAL | 10,8 | ✓ | Coordenada GPS latitude | -90.00000000 a 90.00000000 | - |
| longitude | DECIMAL | 11,8 | ✓ | Coordenada GPS longitude | -180.00000000 a 180.00000000 | - |
| timestamp | TIMESTAMP | - | ✓ | Data/hora da captura | Data/hora válida | DEF: CURRENT_TIMESTAMP |
| descricao | TEXT | - | - | Descrição da foto | Texto livre | - |
| tamanho_bytes | INTEGER | - | - | Tamanho do arquivo em bytes | Número inteiro > 0 | - |
| formato | VARCHAR | 10 | - | Formato da imagem | 'jpg', 'jpeg', 'png', 'gif' | CK |
| resolucao | VARCHAR | 20 | - | Resolução da imagem | Formato WIDTHxHEIGHT | - |
| created_at | TIMESTAMP | - | ✓ | Data de criação do registro | Data/hora válida | DEF: CURRENT_TIMESTAMP |

### Constraints da Tabela fotos

```sql
-- Constraint para formato válido
CONSTRAINT chk_formato_valido CHECK (formato IN ('jpg', 'jpeg', 'png', 'gif'))

-- Constraint para tamanho máximo (5MB)
CONSTRAINT chk_tamanho_maximo CHECK (tamanho_bytes IS NULL OR tamanho_bytes <= 5242880)

-- Índices
IDX: idx_fotos_vistoria ON fotos(vistoria_id)
IDX: idx_fotos_coordenadas ON fotos USING GIST (point(longitude, latitude))
IDX: idx_fotos_timestamp ON fotos(timestamp)
```

## Tabela: audit_log (Log de Auditoria)

| Campo | Tipo | Tamanho | NN | Descrição | Valores Válidos | Relacionamentos |
|-------|------|---------|----|-----------|-----------------|-----------------|
| id | UUID | - | ✓ | Identificador único do log | UUID válido | PK |
| table_name | VARCHAR | 100 | ✓ | Nome da tabela alterada | Nome de tabela válido | - |
| record_id | UUID | - | ✓ | ID do registro alterado | UUID válido | - |
| action | VARCHAR | 20 | ✓ | Tipo de ação realizada | 'INSERT', 'UPDATE', 'DELETE' | CK |
| old_values | JSONB | - | - | Valores antigos (UPDATE/DELETE) | JSON válido | - |
| new_values | JSONB | - | - | Valores novos (INSERT/UPDATE) | JSON válido | - |
| user_id | UUID | - | - | Referência ao usuário que fez a ação | UUID válido | FK → users(id) |
| timestamp | TIMESTAMP | - | ✓ | Data/hora da ação | Data/hora válida | DEF: CURRENT_TIMESTAMP |
| ip_address | INET | - | - | Endereço IP do usuário | Endereço IP válido | - |
| user_agent | TEXT | - | - | User agent do navegador | Texto livre | - |

### Índices da Tabela audit_log

```sql
IDX: idx_audit_log_table_record ON audit_log(table_name, record_id)
IDX: idx_audit_log_user ON audit_log(user_id)
IDX: idx_audit_log_timestamp ON audit_log(timestamp)
IDX: idx_audit_log_action ON audit_log(action)
```

## Relacionamentos Entre Tabelas

### Diagrama de Relacionamentos

```mermaid
erDiagram
    USERS {
        uuid id PK
        varchar email UK
        varchar name
        varchar role
        varchar crea UK
        varchar telefone
        varchar status
        timestamp created_at
        timestamp updated_at
    }
    
    EDIFICACOES {
        uuid id PK
        varchar endereco
        varchar numero
        varchar bairro
        varchar cidade
        varchar cep
        varchar tipo_ocupacao
        jsonb proprietario
        jsonb responsavel_tecnico
        decimal latitude
        decimal longitude
        timestamp created_at
        timestamp updated_at
    }
    
    PSCIP_PROCESSES {
        uuid id PK
        varchar numero_processo UK
        uuid edificacao_id FK
        jsonb responsavel_tecnico
        varchar status
        timestamp data_aprovacao
        varchar norma_tecnica
        varchar risco
        boolean auto_vistoria_elegivel
        text observacoes
        timestamp created_at
        timestamp updated_at
    }
    
    VISTORIAS {
        uuid id PK
        uuid edificacao_id FK
        uuid responsavel_tecnico_id FK
        varchar status
        varchar protocolo UK
        timestamp data_inicio
        timestamp data_conclusao
        text observacoes_gerais
        varchar status_aprovacao
        text comentarios_aprovacao
        timestamp data_aprovacao
        uuid aprovado_por FK
        date prazo_vencimento
        timestamp data_atribuicao
        timestamp created_at
        timestamp updated_at
    }
    
    CHECKLIST_ITEMS {
        uuid id PK
        varchar categoria
        text descricao
        text_array tipo_ocupacao
        boolean obrigatorio
        varchar tipo_resposta
        jsonb opcoes
        text observacao
        integer ordem
        timestamp created_at
        timestamp updated_at
    }
    
    CHECKLIST_RESPONSES {
        uuid id PK
        uuid vistoria_id FK
        uuid checklist_item_id FK
        text resposta
        text observacao
        timestamp data_resposta
    }
    
    FOTOS {
        uuid id PK
        uuid vistoria_id FK
        text url
        decimal latitude
        decimal longitude
        timestamp timestamp
        text descricao
        integer tamanho_bytes
        varchar formato
        varchar resolucao
        timestamp created_at
    }
    
    AUDIT_LOG {
        uuid id PK
        varchar table_name
        uuid record_id
        varchar action
        jsonb old_values
        jsonb new_values
        uuid user_id FK
        timestamp timestamp
        inet ip_address
        text user_agent
    }
    
    USERS ||--o{ VISTORIAS : "responsavel_tecnico_id"
    USERS ||--o{ VISTORIAS : "aprovado_por"
    USERS ||--o{ AUDIT_LOG : "user_id"
    EDIFICACOES ||--o{ VISTORIAS : "edificacao_id"
    EDIFICACOES ||--o{ PSCIP_PROCESSES : "edificacao_id"
    VISTORIAS ||--o{ CHECKLIST_RESPONSES : "vistoria_id"
    VISTORIAS ||--o{ FOTOS : "vistoria_id"
    CHECKLIST_ITEMS ||--o{ CHECKLIST_RESPONSES : "checklist_item_id"
```

## Cardinalidades dos Relacionamentos

| Relacionamento | Cardinalidade | Descrição |
|----------------|---------------|-----------|
| users → vistorias (responsavel_tecnico_id) | 1:N | Um usuário pode ser responsável por várias vistorias |
| users → vistorias (aprovado_por) | 1:N | Um usuário pode aprovar várias vistorias |
| users → audit_log | 1:N | Um usuário pode gerar vários logs de auditoria |
| edificacoes → vistorias | 1:N | Uma edificação pode ter várias vistorias |
| edificacoes → pscip_processes | 1:N | Uma edificação pode ter vários processos PSCIP |
| vistorias → checklist_responses | 1:N | Uma vistoria pode ter várias respostas de checklist |
| vistorias → fotos | 1:N | Uma vistoria pode ter várias fotos |
| checklist_items → checklist_responses | 1:N | Um item de checklist pode ter várias respostas |

## Regras de Integridade Referencial

### 1. Cascade Rules

```sql
-- Quando uma edificação é deletada, deletar processos PSCIP e vistorias
ALTER TABLE pscip_processes ADD CONSTRAINT fk_pscip_edificacao 
    FOREIGN KEY (edificacao_id) REFERENCES edificacoes(id) ON DELETE CASCADE;

ALTER TABLE vistorias ADD CONSTRAINT fk_vistoria_edificacao 
    FOREIGN KEY (edificacao_id) REFERENCES edificacoes(id) ON DELETE CASCADE;

-- Quando uma vistoria é deletada, deletar respostas e fotos
ALTER TABLE checklist_responses ADD CONSTRAINT fk_response_vistoria 
    FOREIGN KEY (vistoria_id) REFERENCES vistorias(id) ON DELETE CASCADE;

ALTER TABLE fotos ADD CONSTRAINT fk_foto_vistoria 
    FOREIGN KEY (vistoria_id) REFERENCES vistorias(id) ON DELETE CASCADE;
```

### 2. Set Null Rules

```sql
-- Quando um usuário é deletado, setar NULL nas referências
ALTER TABLE vistorias ADD CONSTRAINT fk_vistoria_responsavel 
    FOREIGN KEY (responsavel_tecnico_id) REFERENCES users(id) ON DELETE SET NULL;

ALTER TABLE vistorias ADD CONSTRAINT fk_vistoria_aprovador 
    FOREIGN KEY (aprovado_por) REFERENCES users(id) ON DELETE SET NULL;

ALTER TABLE audit_log ADD CONSTRAINT fk_audit_user 
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL;
```

## Validações de Negócio Implementadas

### 1. Validações de Formato

| Campo | Validação | Regex/Formato |
|-------|-----------|---------------|
| email | Formato de email válido | `^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$` |
| cep | CEP brasileiro | `^\d{5}-?\d{3}$` |
| cpf | CPF brasileiro | `^\d{3}\.?\d{3}\.?\d{3}-?\d{2}$` |
| telefone | Telefone brasileiro | `^\(\d{2}\)\s?\d{4,5}-?\d{4}$` |
| crea | CREA válido | `^\d{6}$` |
| protocolo | Protocolo de vistoria | `^VIST-\d{4}-\d{3}-\d{4}$` |

### 2. Validações de Domínio

| Campo | Valores Válidos | Descrição |
|-------|-----------------|-----------|
| role | 'admin', 'responsavel_tecnico' | Perfil do usuário |
| status (users) | 'ativo', 'inativo', 'pendente' | Status do usuário |
| tipo_ocupacao | 'comercial', 'industrial', 'residencial' | Tipo de ocupação |
| status (pscip) | 'aprovado', 'pendente', 'reprovado' | Status do processo |
| risco | 'baixo', 'medio', 'alto' | Nível de risco |
| status (vistoria) | 'em_andamento', 'concluida', 'aprovada', 'reprovada', 'aguardando_responsavel', 'em_execucao', 'aguardando_aprovacao' | Status da vistoria |
| tipo_resposta | 'sim_nao', 'texto', 'multipla_escolha' | Tipo de resposta |
| formato | 'jpg', 'jpeg', 'png', 'gif' | Formato da imagem |

### 3. Validações de Negócio

| Regra | Descrição | Implementação |
|-------|-----------|---------------|
| CREA obrigatório para RT | RTs devem ter CREA | Constraint CHECK |
| Email único | Não permite emails duplicados | Constraint UNIQUE |
| CREA único | Não permite CREAs duplicados | Constraint UNIQUE |
| Protocolo único | Não permite protocolos duplicados | Constraint UNIQUE |
| Transições de status | Valida transições permitidas | Trigger de validação |
| Coordenadas GPS válidas | Latitude e longitude dentro dos limites | Constraint CHECK |
| Tamanho máximo de foto | Máximo 5MB por foto | Constraint CHECK |

## Exemplos de Dados

### Exemplo de Usuário Administrador

```sql
INSERT INTO users (id, email, name, role, telefone, status) VALUES
('550e8400-e29b-41d4-a716-446655440001', 
 'admin@vistoria.com', 
 'Administrador Sistema', 
 'admin', 
 '(65) 99999-9999', 
 'ativo');
```

### Exemplo de Usuário Responsável Técnico

```sql
INSERT INTO users (id, email, name, role, crea, telefone, status) VALUES
('550e8400-e29b-41d4-a716-446655440002', 
 'rt@vistoria.com', 
 'João Silva', 
 'responsavel_tecnico', 
 '123456', 
 '(65) 88888-8888', 
 'ativo');
```

### Exemplo de Edificação

```sql
INSERT INTO edificacoes (id, endereco, numero, bairro, cidade, cep, tipo_ocupacao, proprietario, responsavel_tecnico, latitude, longitude) VALUES
('550e8400-e29b-41d4-a716-446655440003', 
 'Rua das Flores', 
 '123', 
 'Centro', 
 'Cuiabá', 
 '78000-000', 
 'comercial', 
 '{"nome": "Maria Santos", "cpf": "123.456.789-00", "telefone": "(65) 77777-7777"}',
 '{"nome": "João Silva", "crea": "123456", "telefone": "(65) 88888-8888"}',
 -15.6014, 
 -56.0979);
```

### Exemplo de Item de Checklist

```sql
INSERT INTO checklist_items (categoria, descricao, tipo_ocupacao, obrigatorio, tipo_resposta) VALUES
('Sistema de Detecção', 
 'O sistema de detecção de incêndio está funcionando?', 
 ARRAY['comercial'], 
 true, 
 'sim_nao');
```

## Considerações de Performance

### 1. Índices Recomendados

```sql
-- Índices compostos para consultas frequentes
CREATE INDEX idx_vistorias_status_responsavel ON vistorias(status, responsavel_tecnico_id);
CREATE INDEX idx_vistorias_data_status ON vistorias(data_inicio, status);
CREATE INDEX idx_fotos_vistoria_timestamp ON fotos(vistoria_id, timestamp);

-- Índices parciais para dados ativos
CREATE INDEX idx_users_ativos ON users(id) WHERE status = 'ativo';
CREATE INDEX idx_pscip_elegiveis_ativos ON pscip_processes(id) WHERE auto_vistoria_elegivel = TRUE AND status = 'aprovado';

-- Índices para busca textual
CREATE INDEX idx_edificacoes_endereco_texto ON edificacoes USING GIN (to_tsvector('portuguese', endereco));
CREATE INDEX idx_vistorias_observacoes_texto ON vistorias USING GIN (to_tsvector('portuguese', observacoes_gerais));
```

### 2. Otimizações de Consulta

- **Paginação**: Usar LIMIT e OFFSET para listas grandes
- **Joins**: Otimizar joins com índices apropriados
- **Subconsultas**: Converter subconsultas em JOINs quando possível
- **Agregações**: Usar índices para campos de agregação

### 3. Monitoramento

```sql
-- Query para monitorar tamanho das tabelas
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Query para monitorar índices não utilizados
SELECT 
    schemaname,
    tablename,
    indexname,
    idx_scan,
    idx_tup_read,
    idx_tup_fetch
FROM pg_stat_user_indexes 
WHERE idx_scan = 0;
```

## Conclusão

O dicionário de dados apresentado fornece uma visão completa e detalhada de toda a estrutura de dados do Sistema de Auto Vistoria Digital CBMMT. Cada campo foi especificado com:

- **Tipo de dado**: Definido para garantir integridade
- **Tamanho**: Otimizado para performance e armazenamento
- **Obrigatoriedade**: Claramente definida com constraints
- **Validações**: Regras de negócio implementadas
- **Relacionamentos**: Integridade referencial garantida

Esta documentação serve como referência para:

- **Desenvolvedores**: Implementação correta das entidades
- **DBA**: Administração e otimização do banco
- **Testadores**: Validação de dados e regras de negócio
- **Usuários**: Compreensão da estrutura de dados
- **Auditores**: Verificação de conformidade e integridade

A estrutura proposta é robusta, escalável e preparada para as necessidades atuais e futuras do sistema.
