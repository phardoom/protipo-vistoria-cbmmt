# Dicionário de Dados Completo — Sistema de Auto Vistoria Digital CBMMT

## Visão Geral

Este documento consolida e detalha todos os campos, tipos de dados, validações, relacionamentos, índices e chaves do Sistema de Auto Vistoria Digital. Serve como referência completa para desenvolvedores, DBAs, testadores e auditores.

**Baseado em:**
- `docs/codex/DATABASE_ATUAL.md` - Estrutura de dados atual em memória
- `docs/codex/DICIONARIO_DADOS.md` - Dicionário de dados básico
- Documentos de referência em `docs/DOCUMENTACAO/` - Especificações SST-BM

## Convenções Utilizadas

- **PK**: Chave Primária
- **FK**: Chave Estrangeira
- **UK**: Chave Única
- **NN**: Not Null (Obrigatório)
- **CK**: Check Constraint
- **IDX**: Índice
- **DEF**: Valor Padrão
- **TRG**: Trigger
- **PROC**: Procedure/Function

---

## 1. Tabela: users (Usuários do Sistema)

### Descrição
Armazena informações de todos os usuários do sistema, incluindo administradores e responsáveis técnicos. Controla autenticação, autorização e permissões de acesso.

### Estrutura da Tabela

| Campo | Tipo | Tamanho | NN | UK | Default | Descrição | Valores Válidos |
|-------|------|---------|----|----|---------|-----------|-----------------|
| id | UUID | - | ✓ | PK | gen_random_uuid() | Identificador único do usuário | UUID válido |
| email | VARCHAR | 255 | ✓ | UK | - | Email único para autenticação | Formato email válido |
| name | VARCHAR | 255 | ✓ | - | - | Nome completo do usuário | Texto não vazio (min 3, max 255) |
| role | VARCHAR | 50 | ✓ | - | - | Perfil do usuário no sistema | 'admin', 'responsavel_tecnico' |
| crea | VARCHAR | 20 | - | UK* | NULL | Número do CREA (obrigatório para RT) | Formato CREA válido (6 dígitos) |
| telefone | VARCHAR | 20 | - | - | NULL | Telefone de contato | Formato telefone brasileiro |
| status | VARCHAR | 20 | ✓ | - | 'pendente' | Status do usuário | 'ativo', 'inativo', 'pendente' |
| password_hash | VARCHAR | 255 | - | - | NULL | Hash da senha (futuro) | Hash bcrypt válido |
| created_at | TIMESTAMP | - | ✓ | - | CURRENT_TIMESTAMP | Data de criação do registro | Data/hora válida |
| updated_at | TIMESTAMP | - | ✓ | - | CURRENT_TIMESTAMP | Data da última atualização | Data/hora válida |

**Nota**: UK* em `crea` significa que é único apenas quando não é NULL.

### Constraints

```sql
-- Constraint para CREA obrigatório para RT
CONSTRAINT chk_crea_required_for_rt CHECK (
    (role = 'responsavel_tecnico' AND crea IS NOT NULL) OR 
    (role = 'admin' AND crea IS NULL)
)

-- Constraint para formato de email
CONSTRAINT chk_email_format CHECK (
    email ~* '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
)

-- Constraint para formato de CREA (6 dígitos)
CONSTRAINT chk_crea_format CHECK (
    crea IS NULL OR crea ~ '^\d{6}$'
)

-- Constraint para formato de telefone
CONSTRAINT chk_telefone_format CHECK (
    telefone IS NULL OR telefone ~ '^\(\d{2}\)\s?\d{4,5}-?\d{4}$'
)
```

### Índices

```sql
-- Índice único para email (já é UK, mas indexado para performance)
CREATE UNIQUE INDEX idx_users_email ON users(email);

-- Índice para role (filtros frequentes)
CREATE INDEX idx_users_role ON users(role);

-- Índice para status (filtros frequentes)
CREATE INDEX idx_users_status ON users(status);

-- Índice único para CREA (quando não nulo)
CREATE UNIQUE INDEX idx_users_crea ON users(crea) WHERE crea IS NOT NULL;

-- Índice composto para consultas de RTs ativos
CREATE INDEX idx_users_role_status ON users(role, status) WHERE role = 'responsavel_tecnico' AND status = 'ativo';
```

### Relacionamentos

- **users → vistorias** (1:N via `responsavel_tecnico_id`): Um usuário pode ser responsável por várias vistorias
- **users → vistorias** (1:N via `aprovado_por`): Um usuário pode aprovar várias vistorias
- **users → audit_log** (1:N via `user_id`): Um usuário pode gerar vários logs de auditoria

### Regras de Negócio

- **RN-RT-01**: CREA é obrigatório e único para responsáveis técnicos
- **RN-RT-02**: Email deve ser válido e único no sistema
- **RN-RT-03**: Status inicial é sempre 'pendente' para novos RTs
- **RN-RT-04**: Apenas RTs ativos podem fazer login

### Triggers

```sql
-- Trigger para atualizar updated_at automaticamente
CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger para validar transições de status
CREATE TRIGGER trg_users_status_validation
    BEFORE UPDATE ON users
    FOR EACH ROW
    WHEN (OLD.status IS DISTINCT FROM NEW.status)
    EXECUTE FUNCTION validate_user_status_transition();
```

---

## 2. Tabela: edificacoes (Edificações Vistoriadas)

### Descrição
Armazena dados completos das edificações que serão ou foram vistoriadas. Inclui informações de localização, tipo de ocupação, proprietário e responsável técnico.

### Estrutura da Tabela

| Campo | Tipo | Tamanho | NN | UK | Default | Descrição | Valores Válidos |
|-------|------|---------|----|----|---------|-----------|-----------------|
| id | UUID | - | ✓ | PK | gen_random_uuid() | Identificador único da edificação | UUID válido |
| endereco | VARCHAR | 500 | ✓ | - | - | Endereço completo da edificação | Texto não vazio (min 5, max 500) |
| numero | VARCHAR | 20 | ✓ | - | - | Número do imóvel | Texto não vazio (max 20) |
| bairro | VARCHAR | 100 | ✓ | - | - | Bairro da edificação | Texto não vazio (max 100) |
| cidade | VARCHAR | 100 | ✓ | - | - | Cidade da edificação | Texto não vazio (max 100) |
| estado | VARCHAR | 2 | ✓ | - | 'MT' | Estado (UF) da edificação | Sigla UF válida (2 letras) |
| cep | VARCHAR | 10 | ✓ | - | - | CEP da edificação | Formato CEP brasileiro (XXXXX-XXX) |
| tipo_ocupacao | VARCHAR | 50 | ✓ | - | - | Tipo de ocupação da edificação | 'comercial', 'industrial', 'residencial' |
| proprietario | JSONB | - | ✓ | - | - | Dados do proprietário | JSON válido (ver estrutura abaixo) |
| responsavel_tecnico | JSONB | - | ✓ | - | - | Dados do RT responsável | JSON válido (ver estrutura abaixo) |
| latitude | DECIMAL | 10,8 | ✓ | - | - | Coordenada GPS latitude | -90.00000000 a 90.00000000 |
| longitude | DECIMAL | 11,8 | ✓ | - | - | Coordenada GPS longitude | -180.00000000 a 180.00000000 |
| area_construida | DECIMAL | 12,2 | - | - | NULL | Área construída em m² | Número positivo |
| area_total | DECIMAL | 12,2 | - | - | NULL | Área total em m² | Número positivo |
| observacoes | TEXT | - | - | - | NULL | Observações gerais | Texto livre |
| created_at | TIMESTAMP | - | ✓ | - | CURRENT_TIMESTAMP | Data de criação do registro | Data/hora válida |
| updated_at | TIMESTAMP | - | ✓ | - | CURRENT_TIMESTAMP | Data da última atualização | Data/hora válida |

### Estrutura do JSON proprietario

```json
{
  "nome": "string (obrigatório, min 3, max 255)",
  "cpf": "string (obrigatório, formato CPF)",
  "telefone": "string (opcional, formato telefone)",
  "email": "string (opcional, formato email)",
  "tipo": "string (opcional): 'pessoa_fisica' | 'pessoa_juridica'"
}
```

### Estrutura do JSON responsavel_tecnico

```json
{
  "nome": "string (obrigatório, min 3, max 255)",
  "crea": "string (obrigatório, 6 dígitos)",
  "telefone": "string (opcional, formato telefone)",
  "email": "string (opcional, formato email)"
}
```

### Constraints

```sql
-- Constraint para coordenadas GPS válidas
CONSTRAINT chk_coordenadas_validas CHECK (
    latitude >= -90 AND latitude <= 90 AND
    longitude >= -180 AND longitude <= 180
)

-- Constraint para CEP válido
CONSTRAINT chk_cep_format CHECK (
    cep ~ '^\d{5}-?\d{3}$'
)

-- Constraint para área positiva
CONSTRAINT chk_area_positiva CHECK (
    (area_construida IS NULL OR area_construida > 0) AND
    (area_total IS NULL OR area_total > 0)
)

-- Constraint para área construída <= área total
CONSTRAINT chk_area_logica CHECK (
    area_construida IS NULL OR area_total IS NULL OR area_construida <= area_total
)

-- Constraint para validar JSON proprietario
CONSTRAINT chk_proprietario_json CHECK (
    proprietario ? 'nome' AND proprietario ? 'cpf' AND
    jsonb_typeof(proprietario->'nome') = 'string' AND
    jsonb_typeof(proprietario->'cpf') = 'string'
)

-- Constraint para validar JSON responsavel_tecnico
CONSTRAINT chk_responsavel_json CHECK (
    responsavel_tecnico ? 'nome' AND responsavel_tecnico ? 'crea' AND
    jsonb_typeof(responsavel_tecnico->'nome') = 'string' AND
    jsonb_typeof(responsavel_tecnico->'crea') = 'string'
)
```

### Índices

```sql
-- Índice para cidade (filtros frequentes)
CREATE INDEX idx_edificacoes_cidade ON edificacoes(cidade);

-- Índice para tipo de ocupação (filtros frequentes)
CREATE INDEX idx_edificacoes_tipo_ocupacao ON edificacoes(tipo_ocupacao);

-- Índice espacial para coordenadas GPS (PostGIS)
CREATE INDEX idx_edificacoes_coordenadas ON edificacoes USING GIST (point(longitude, latitude));

-- Índice GIN para busca em JSON proprietario
CREATE INDEX idx_edificacoes_proprietario_cpf ON edificacoes USING GIN ((proprietario->>'cpf'));

-- Índice GIN para busca em JSON responsavel_tecnico
CREATE INDEX idx_edificacoes_responsavel_crea ON edificacoes USING GIN ((responsavel_tecnico->>'crea'));

-- Índice composto para cidade e tipo
CREATE INDEX idx_edificacoes_cidade_tipo ON edificacoes(cidade, tipo_ocupacao);

-- Índice para busca textual em endereço
CREATE INDEX idx_edificacoes_endereco_texto ON edificacoes USING GIN (to_tsvector('portuguese', endereco || ' ' || bairro));
```

### Relacionamentos

- **edificacoes → vistorias** (1:N): Uma edificação pode ter várias vistorias
- **edificacoes → pscip_processes** (1:N): Uma edificação pode ter vários processos PSCIP

---

## 3. Tabela: pscip_processes (Processos PSCIP)

### Descrição
Armazena informações sobre processos PSCIP (Projeto de Segurança Contra Incêndio e Pânico) aprovados que podem gerar vistorias digitais.

### Estrutura da Tabela

| Campo | Tipo | Tamanho | NN | UK | Default | Descrição | Valores Válidos |
|-------|------|---------|----|----|---------|-----------|-----------------|
| id | UUID | - | ✓ | PK | gen_random_uuid() | Identificador único do processo | UUID válido |
| numero_processo | VARCHAR | 100 | ✓ | UK | - | Número único do processo PSCIP | Formato PSCIP válido |
| edificacao_id | UUID | - | ✓ | FK | - | Referência à edificação | UUID válido → edificacoes(id) |
| responsavel_tecnico | JSONB | - | ✓ | - | - | Dados do RT do processo | JSON válido (ver estrutura abaixo) |
| status | VARCHAR | 20 | ✓ | - | 'pendente' | Status do processo | 'aprovado', 'pendente', 'reprovado' |
| data_aprovacao | TIMESTAMP | - | - | - | NULL | Data de aprovação do processo | Data/hora válida |
| norma_tecnica | VARCHAR | 200 | ✓ | - | - | Norma técnica aplicável | Texto não vazio (max 200) |
| risco | VARCHAR | 20 | ✓ | - | - | Nível de risco do processo | 'baixo', 'medio', 'alto' |
| auto_vistoria_elegivel | BOOLEAN | - | ✓ | - | false | Se é elegível para auto vistoria | true, false |
| observacoes | TEXT | - | - | - | NULL | Observações do processo | Texto livre |
| created_at | TIMESTAMP | - | ✓ | - | CURRENT_TIMESTAMP | Data de criação do registro | Data/hora válida |
| updated_at | TIMESTAMP | - | ✓ | - | CURRENT_TIMESTAMP | Data da última atualização | Data/hora válida |

### Estrutura do JSON responsavel_tecnico

```json
{
  "nome": "string (obrigatório, min 3, max 255)",
  "crea": "string (obrigatório, 6 dígitos)",
  "telefone": "string (opcional)",
  "email": "string (obrigatório, formato email)"
}
```

### Constraints

```sql
-- Constraint para data_aprovacao quando status = 'aprovado'
CONSTRAINT chk_data_aprovacao CHECK (
    (status = 'aprovado' AND data_aprovacao IS NOT NULL) OR
    (status != 'aprovado')
)

-- Constraint para validar JSON responsavel_tecnico
CONSTRAINT chk_pscip_responsavel_json CHECK (
    responsavel_tecnico ? 'nome' AND responsavel_tecnico ? 'crea' AND responsavel_tecnico ? 'email' AND
    jsonb_typeof(responsavel_tecnico->'nome') = 'string' AND
    jsonb_typeof(responsavel_tecnico->'crea') = 'string' AND
    jsonb_typeof(responsavel_tecnico->'email') = 'string'
)
```

### Índices

```sql
-- Índice único para numero_processo
CREATE UNIQUE INDEX idx_pscip_numero_processo ON pscip_processes(numero_processo);

-- Índice para status (filtros frequentes)
CREATE INDEX idx_pscip_status ON pscip_processes(status);

-- Índice parcial para processos elegíveis
CREATE INDEX idx_pscip_elegivel ON pscip_processes(auto_vistoria_elegivel) WHERE auto_vistoria_elegivel = TRUE;

-- Índice para edificacao_id (FK)
CREATE INDEX idx_pscip_edificacao ON pscip_processes(edificacao_id);

-- Índice para data_aprovacao (ordenações frequentes)
CREATE INDEX idx_pscip_data_aprovacao ON pscip_processes(data_aprovacao);

-- Índice composto para processos elegíveis aprovados
CREATE INDEX idx_pscip_elegiveis_aprovados ON pscip_processes(status, auto_vistoria_elegivel) 
    WHERE status = 'aprovado' AND auto_vistoria_elegivel = TRUE;
```

### Relacionamentos

- **pscip_processes → edificacoes** (N:1 via `edificacao_id`): Muitos processos pertencem a uma edificação

### Regras de Negócio

- **RN-PSCIP-01**: Processos PSCIP são marcados como elegíveis automaticamente baseado em critérios
- **RN-PSCIP-02**: Processos podem ser filtrados por risco, status, cidade e norma técnica

---

## 4. Tabela: vistorias (Vistorias Realizadas)

### Descrição
Representa o processo completo de uma vistoria digital, desde criação até aprovação final. Controla o fluxo de trabalho e armazena metadados da vistoria.

### Estrutura da Tabela

| Campo | Tipo | Tamanho | NN | UK | Default | Descrição | Valores Válidos |
|-------|------|---------|----|----|---------|-----------|-----------------|
| id | UUID | - | ✓ | PK | gen_random_uuid() | Identificador único da vistoria | UUID válido |
| edificacao_id | UUID | - | ✓ | FK | - | Referência à edificação | UUID válido → edificacoes(id) |
| pscip_process_id | UUID | - | - | FK | NULL | Referência ao processo PSCIP | UUID válido → pscip_processes(id) |
| responsavel_tecnico_id | UUID | - | - | FK | NULL | Referência ao RT responsável | UUID válido → users(id) |
| status | VARCHAR | 50 | ✓ | - | 'aguardando_responsavel' | Status atual da vistoria | Ver valores abaixo |
| protocolo | VARCHAR | 100 | - | UK | NULL | Número do protocolo gerado | Formato VIST-YYYY-DDD-NNNN |
| data_inicio | TIMESTAMP | - | ✓ | - | CURRENT_TIMESTAMP | Data de início da vistoria | Data/hora válida |
| data_conclusao | TIMESTAMP | - | - | - | NULL | Data de conclusão da vistoria | Data/hora válida |
| observacoes_gerais | TEXT | - | - | - | NULL | Observações gerais do RT | Texto livre |
| status_aprovacao | VARCHAR | 50 | - | - | NULL | Status da aprovação | 'pendente', 'aprovada', 'reprovada', 'correcao_solicitada' |
| comentarios_aprovacao | TEXT | - | - | - | NULL | Comentários do aprovador | Texto livre |
| data_aprovacao | TIMESTAMP | - | - | - | NULL | Data da aprovação/reprovação | Data/hora válida |
| aprovado_por | UUID | - | FK | NULL | Referência ao usuário que aprovou | UUID válido → users(id) |
| prazo_vencimento | DATE | - | - | - | NULL | Prazo para conclusão da vistoria | Data válida |
| data_atribuicao | TIMESTAMP | - | - | - | NULL | Data de atribuição ao RT | Data/hora válida |
| progresso_checklist | INTEGER | - | - | - | 0 | Progresso do checklist (0-100) | 0 a 100 |
| quantidade_fotos | INTEGER | - | - | - | 0 | Quantidade de fotos anexadas | >= 0 |
| created_at | TIMESTAMP | - | ✓ | - | CURRENT_TIMESTAMP | Data de criação do registro | Data/hora válida |
| updated_at | TIMESTAMP | - | ✓ | - | CURRENT_TIMESTAMP | Data da última atualização | Data/hora válida |

**Valores válidos para status:**
- `aguardando_responsavel`: Aguardando RT iniciar
- `em_execucao`: RT executando vistoria
- `aguardando_aprovacao`: Aguardando aprovação do admin
- `aprovada`: Vistoria aprovada
- `reprovada`: Vistoria reprovada

### Constraints

```sql
-- Constraint para transições de status válidas
CONSTRAINT chk_status_transition CHECK (
    status IN ('aguardando_responsavel', 'em_execucao', 'aguardando_aprovacao', 'aprovada', 'reprovada')
)

-- Constraint para protocolo quando finalizada
CONSTRAINT chk_protocolo_required CHECK (
    (status IN ('aguardando_aprovacao', 'aprovada', 'reprovada') AND protocolo IS NOT NULL) OR
    (status NOT IN ('aguardando_aprovacao', 'aprovada', 'reprovada'))
)

-- Constraint para data_conclusao quando finalizada
CONSTRAINT chk_data_conclusao CHECK (
    (status IN ('aguardando_aprovacao', 'aprovada', 'reprovada') AND data_conclusao IS NOT NULL) OR
    (status NOT IN ('aguardando_aprovacao', 'aprovada', 'reprovada'))
)

-- Constraint para progresso_checklist (0-100)
CONSTRAINT chk_progresso_range CHECK (
    progresso_checklist >= 0 AND progresso_checklist <= 100
)

-- Constraint para quantidade_fotos (não negativo)
CONSTRAINT chk_quantidade_fotos CHECK (
    quantidade_fotos >= 0
)

-- Constraint para comentarios_aprovacao quando reprovada
CONSTRAINT chk_comentarios_reprovacao CHECK (
    (status_aprovacao = 'reprovada' AND comentarios_aprovacao IS NOT NULL) OR
    (status_aprovacao != 'reprovada')
)
```

### Índices

```sql
-- Índice para status (filtros frequentes)
CREATE INDEX idx_vistorias_status ON vistorias(status);

-- Índice para responsavel_tecnico_id (FK)
CREATE INDEX idx_vistorias_responsavel ON vistorias(responsavel_tecnico_id);

-- Índice único para protocolo
CREATE UNIQUE INDEX idx_vistorias_protocolo ON vistorias(protocolo) WHERE protocolo IS NOT NULL;

-- Índice para data_inicio (ordenações frequentes)
CREATE INDEX idx_vistorias_data_inicio ON vistorias(data_inicio);

-- Índice para edificacao_id (FK)
CREATE INDEX idx_vistorias_edificacao ON vistorias(edificacao_id);

-- Índice para status_aprovacao (filtros frequentes)
CREATE INDEX idx_vistorias_aprovacao ON vistorias(status_aprovacao);

-- Índice composto para consultas de RT
CREATE INDEX idx_vistorias_responsavel_status ON vistorias(responsavel_tecnico_id, status);

-- Índice composto para consultas por data e status
CREATE INDEX idx_vistorias_data_status ON vistorias(data_inicio, status);

-- Índice para pscip_process_id (FK)
CREATE INDEX idx_vistorias_pscip ON vistorias(pscip_process_id) WHERE pscip_process_id IS NOT NULL;
```

### Relacionamentos

- **vistorias → edificacoes** (N:1 via `edificacao_id`): Muitas vistorias pertencem a uma edificação
- **vistorias → pscip_processes** (N:1 via `pscip_process_id`): Muitas vistorias podem ser geradas de um processo PSCIP
- **vistorias → users** (N:1 via `responsavel_tecnico_id`): Muitas vistorias são atribuídas a um RT
- **vistorias → users** (N:1 via `aprovado_por`): Muitas vistorias são aprovadas por um admin
- **vistorias → checklist_responses** (1:N): Uma vistoria tem várias respostas de checklist
- **vistorias → fotos** (1:N): Uma vistoria tem várias fotos

### Regras de Negócio

- **RN-VIST-01**: Apenas processos PSCIP elegíveis podem gerar vistorias
- **RN-VIST-02**: Vistoria é automaticamente atribuída ao RT do processo
- **RN-VIST-03**: Checklist é carregado baseado no tipo de ocupação
- **RN-VIST-04**: Status inicial é sempre 'aguardando_responsavel'
- **RN-VIST-05**: Vistoria só pode transicionar entre status seguindo o fluxo definido

---

## 5. Tabela: checklist_items (Itens do Checklist)

### Descrição
Define questões que devem ser respondidas durante a vistoria. Cada item é específico para um ou mais tipos de ocupação.

### Estrutura da Tabela

| Campo | Tipo | Tamanho | NN | UK | Default | Descrição | Valores Válidos |
|-------|------|---------|----|----|---------|-----------|-----------------|
| id | UUID | - | ✓ | PK | gen_random_uuid() | Identificador único do item | UUID válido |
| categoria | VARCHAR | 100 | ✓ | - | - | Categoria do item | Texto não vazio (max 100) |
| descricao | TEXT | - | ✓ | - | - | Descrição da questão | Texto não vazio |
| tipo_ocupacao | TEXT[] | - | ✓ | - | - | Tipos de ocupação aplicáveis | Array de strings válidas |
| obrigatorio | BOOLEAN | - | ✓ | - | true | Se é obrigatório responder | true, false |
| tipo_resposta | VARCHAR | 50 | ✓ | - | - | Tipo de resposta esperada | 'sim_nao', 'texto', 'multipla_escolha' |
| opcoes | JSONB | - | - | - | NULL | Opções para múltipla escolha | JSON válido (ver estrutura abaixo) |
| observacao | TEXT | - | - | - | NULL | Observação adicional | Texto livre |
| ordem | INTEGER | - | ✓ | - | 0 | Ordem de exibição | Número inteiro >= 0 |
| ativo | BOOLEAN | - | ✓ | - | true | Se o item está ativo | true, false |
| created_at | TIMESTAMP | - | ✓ | - | CURRENT_TIMESTAMP | Data de criação do registro | Data/hora válida |
| updated_at | TIMESTAMP | - | ✓ | - | CURRENT_TIMESTAMP | Data da última atualização | Data/hora válida |

### Estrutura do JSON opcoes

```json
{
  "opcoes": ["string1", "string2", "string3"]
}
```

### Constraints

```sql
-- Constraint para tipo_ocupacao não vazio
CONSTRAINT chk_tipo_ocupacao_not_empty CHECK (
    array_length(tipo_ocupacao, 1) > 0
)

-- Constraint para opcoes quando tipo_resposta = 'multipla_escolha'
CONSTRAINT chk_opcoes_required CHECK (
    (tipo_resposta = 'multipla_escolha' AND opcoes IS NOT NULL) OR
    (tipo_resposta != 'multipla_escolha')
)

-- Constraint para ordem não negativa
CONSTRAINT chk_ordem_positive CHECK (
    ordem >= 0
)
```

### Índices

```sql
-- Índice para categoria (filtros frequentes)
CREATE INDEX idx_checklist_items_categoria ON checklist_items(categoria);

-- Índice GIN para tipo_ocupacao (busca em arrays)
CREATE INDEX idx_checklist_items_tipo_ocupacao ON checklist_items USING GIN (tipo_ocupacao);

-- Índice para obrigatorio (filtros frequentes)
CREATE INDEX idx_checklist_items_obrigatorio ON checklist_items(obrigatorio);

-- Índice para ordem (ordenações)
CREATE INDEX idx_checklist_items_ordem ON checklist_items(ordem);

-- Índice composto para itens ativos por tipo de ocupação
CREATE INDEX idx_checklist_items_ativo_tipo ON checklist_items(ativo, tipo_ocupacao) WHERE ativo = TRUE;
```

### Relacionamentos

- **checklist_items → checklist_responses** (1:N): Um item pode ter várias respostas em diferentes vistorias

---

## 6. Tabela: checklist_responses (Respostas do Checklist)

### Descrição
Armazena as respostas fornecidas pelos responsáveis técnicos para cada item do checklist durante a vistoria.

### Estrutura da Tabela

| Campo | Tipo | Tamanho | NN | UK | Default | Descrição | Valores Válidos |
|-------|------|---------|----|----|---------|-----------|-----------------|
| id | UUID | - | ✓ | PK | gen_random_uuid() | Identificador único da resposta | UUID válido |
| vistoria_id | UUID | - | ✓ | FK | - | Referência à vistoria | UUID válido → vistorias(id) |
| checklist_item_id | UUID | - | ✓ | FK | - | Referência ao item do checklist | UUID válido → checklist_items(id) |
| resposta | TEXT | - | ✓ | - | - | Resposta fornecida | Texto não vazio |
| observacao | TEXT | - | - | - | NULL | Observação adicional | Texto livre |
| data_resposta | TIMESTAMP | - | ✓ | - | CURRENT_TIMESTAMP | Data da resposta | Data/hora válida |
| updated_at | TIMESTAMP | - | ✓ | - | CURRENT_TIMESTAMP | Data da última atualização | Data/hora válida |

### Constraints

```sql
-- Constraint para evitar duplicatas (uma resposta por item por vistoria)
CONSTRAINT uk_vistoria_item UNIQUE(vistoria_id, checklist_item_id)
```

### Índices

```sql
-- Índice para vistoria_id (FK)
CREATE INDEX idx_checklist_responses_vistoria ON checklist_responses(vistoria_id);

-- Índice para checklist_item_id (FK)
CREATE INDEX idx_checklist_responses_item ON checklist_responses(checklist_item_id);

-- Índice para data_resposta (ordenações)
CREATE INDEX idx_checklist_responses_data ON checklist_responses(data_resposta);

-- Índice composto para consultas de vistoria
CREATE INDEX idx_checklist_responses_vistoria_item ON checklist_responses(vistoria_id, checklist_item_id);
```

### Relacionamentos

- **checklist_responses → vistorias** (N:1 via `vistoria_id`): Muitas respostas pertencem a uma vistoria
- **checklist_responses → checklist_items** (N:1 via `checklist_item_id`): Muitas respostas referenciam um item

---

## 7. Tabela: fotos (Evidências Fotográficas)

### Descrição
Armazena fotos capturadas durante a vistoria com geolocalização GPS obrigatória. Serve como evidência documental da vistoria.

### Estrutura da Tabela

| Campo | Tipo | Tamanho | NN | UK | Default | Descrição | Valores Válidos |
|-------|------|---------|----|----|---------|-----------|-----------------|
| id | UUID | - | ✓ | PK | gen_random_uuid() | Identificador único da foto | UUID válido |
| vistoria_id | UUID | - | ✓ | FK | - | Referência à vistoria | UUID válido → vistorias(id) |
| url | TEXT | - | ✓ | - | - | URL ou caminho do arquivo | URL válida ou caminho |
| latitude | DECIMAL | 10,8 | ✓ | - | - | Coordenada GPS latitude | -90.00000000 a 90.00000000 |
| longitude | DECIMAL | 11,8 | ✓ | - | - | Coordenada GPS longitude | -180.00000000 a 180.00000000 |
| timestamp | TIMESTAMP | - | ✓ | - | CURRENT_TIMESTAMP | Data/hora da captura | Data/hora válida |
| descricao | TEXT | - | - | - | NULL | Descrição da foto | Texto livre |
| tamanho_bytes | INTEGER | - | - | - | NULL | Tamanho do arquivo em bytes | Número inteiro > 0 |
| formato | VARCHAR | 10 | - | - | NULL | Formato da imagem | 'jpg', 'jpeg', 'png', 'gif' |
| resolucao | VARCHAR | 20 | - | - | NULL | Resolução da imagem | Formato WIDTHxHEIGHT |
| ordem | INTEGER | - | - | - | 0 | Ordem de exibição | Número inteiro >= 0 |
| created_at | TIMESTAMP | - | ✓ | - | CURRENT_TIMESTAMP | Data de criação do registro | Data/hora válida |

### Constraints

```sql
-- Constraint para coordenadas GPS válidas
CONSTRAINT chk_foto_coordenadas_validas CHECK (
    latitude >= -90 AND latitude <= 90 AND
    longitude >= -180 AND longitude <= 180
)

-- Constraint para formato válido
CONSTRAINT chk_formato_valido CHECK (
    formato IS NULL OR formato IN ('jpg', 'jpeg', 'png', 'gif')
)

-- Constraint para tamanho máximo (5MB)
CONSTRAINT chk_tamanho_maximo CHECK (
    tamanho_bytes IS NULL OR tamanho_bytes <= 5242880
)

-- Constraint para ordem não negativa
CONSTRAINT chk_foto_ordem_positive CHECK (
    ordem >= 0
)
```

### Índices

```sql
-- Índice para vistoria_id (FK)
CREATE INDEX idx_fotos_vistoria ON fotos(vistoria_id);

-- Índice espacial para coordenadas GPS (PostGIS)
CREATE INDEX idx_fotos_coordenadas ON fotos USING GIST (point(longitude, latitude));

-- Índice para timestamp (ordenações)
CREATE INDEX idx_fotos_timestamp ON fotos(timestamp);

-- Índice composto para consultas de vistoria ordenadas
CREATE INDEX idx_fotos_vistoria_ordem ON fotos(vistoria_id, ordem);
```

### Relacionamentos

- **fotos → vistorias** (N:1 via `vistoria_id`): Muitas fotos pertencem a uma vistoria

### Regras de Negócio

- **RN-FOTO-01**: GPS é obrigatório para todas as fotos
- **RN-FOTO-02**: Máximo de 10 fotos por vistoria
- **RN-FOTO-03**: Formatos aceitos: JPEG, PNG
- **RN-FOTO-04**: Tamanho máximo: 5MB por foto
- **RN-FOTO-05**: Descrição é opcional mas recomendada
- **RN-FOTO-06**: Mínimo de 3 fotos para finalizar vistoria

---

## 8. Tabela: audit_log (Log de Auditoria)

### Descrição
Registra todas as ações críticas realizadas no sistema para auditoria e rastreabilidade completa.

### Estrutura da Tabela

| Campo | Tipo | Tamanho | NN | UK | Default | Descrição | Valores Válidos |
|-------|------|---------|----|----|---------|-----------|-----------------|
| id | UUID | - | ✓ | PK | gen_random_uuid() | Identificador único do log | UUID válido |
| table_name | VARCHAR | 100 | ✓ | - | - | Nome da tabela alterada | Nome de tabela válido |
| record_id | UUID | - | ✓ | - | - | ID do registro alterado | UUID válido |
| action | VARCHAR | 20 | ✓ | - | - | Tipo de ação realizada | 'INSERT', 'UPDATE', 'DELETE' |
| old_values | JSONB | - | - | - | NULL | Valores antigos (UPDATE/DELETE) | JSON válido |
| new_values | JSONB | - | - | - | NULL | Valores novos (INSERT/UPDATE) | JSON válido |
| user_id | UUID | - | FK | NULL | Referência ao usuário que fez a ação | UUID válido → users(id) |
| timestamp | TIMESTAMP | - | ✓ | - | CURRENT_TIMESTAMP | Data/hora da ação | Data/hora válida |
| ip_address | INET | - | - | - | NULL | Endereço IP do usuário | Endereço IP válido |
| user_agent | TEXT | - | - | - | NULL | User agent do navegador | Texto livre |
| description | TEXT | - | - | - | NULL | Descrição da ação | Texto livre |

### Constraints

```sql
-- Constraint para action válido
CONSTRAINT chk_action_valid CHECK (
    action IN ('INSERT', 'UPDATE', 'DELETE')
)

-- Constraint para old_values quando UPDATE/DELETE
CONSTRAINT chk_old_values CHECK (
    (action IN ('UPDATE', 'DELETE') AND old_values IS NOT NULL) OR
    (action = 'INSERT')
)

-- Constraint para new_values quando INSERT/UPDATE
CONSTRAINT chk_new_values CHECK (
    (action IN ('INSERT', 'UPDATE') AND new_values IS NOT NULL) OR
    (action = 'DELETE')
)
```

### Índices

```sql
-- Índice composto para table_name e record_id
CREATE INDEX idx_audit_log_table_record ON audit_log(table_name, record_id);

-- Índice para user_id (FK)
CREATE INDEX idx_audit_log_user ON audit_log(user_id);

-- Índice para timestamp (ordenações e filtros temporais)
CREATE INDEX idx_audit_log_timestamp ON audit_log(timestamp);

-- Índice para action (filtros por tipo de ação)
CREATE INDEX idx_audit_log_action ON audit_log(action);

-- Índice composto para consultas de auditoria por usuário e data
CREATE INDEX idx_audit_log_user_timestamp ON audit_log(user_id, timestamp);
```

### Relacionamentos

- **audit_log → users** (N:1 via `user_id`): Muitos logs são gerados por um usuário

---

## Relacionamentos Entre Tabelas - Diagrama Completo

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
        uuid pscip_process_id FK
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
        integer progresso_checklist
        integer quantidade_fotos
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
        boolean ativo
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
        timestamp updated_at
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
        integer ordem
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
        text description
    }
    
    USERS ||--o{ VISTORIAS : "responsavel_tecnico_id"
    USERS ||--o{ VISTORIAS : "aprovado_por"
    USERS ||--o{ AUDIT_LOG : "user_id"
    EDIFICACOES ||--o{ VISTORIAS : "edificacao_id"
    EDIFICACOES ||--o{ PSCIP_PROCESSES : "edificacao_id"
    PSCIP_PROCESSES ||--o{ VISTORIAS : "pscip_process_id"
    VISTORIAS ||--o{ CHECKLIST_RESPONSES : "vistoria_id"
    VISTORIAS ||--o{ FOTOS : "vistoria_id"
    CHECKLIST_ITEMS ||--o{ CHECKLIST_RESPONSES : "checklist_item_id"
```

## Cardinalidades dos Relacionamentos

| Relacionamento | Cardinalidade | Descrição | Cascade Rule |
|----------------|---------------|-----------|--------------|
| users → vistorias (responsavel_tecnico_id) | 1:N | Um usuário pode ser responsável por várias vistorias | SET NULL |
| users → vistorias (aprovado_por) | 1:N | Um usuário pode aprovar várias vistorias | SET NULL |
| users → audit_log | 1:N | Um usuário pode gerar vários logs de auditoria | SET NULL |
| edificacoes → vistorias | 1:N | Uma edificação pode ter várias vistorias | CASCADE |
| edificacoes → pscip_processes | 1:N | Uma edificação pode ter vários processos PSCIP | CASCADE |
| pscip_processes → vistorias | 1:N | Um processo PSCIP pode gerar várias vistorias | SET NULL |
| vistorias → checklist_responses | 1:N | Uma vistoria pode ter várias respostas de checklist | CASCADE |
| vistorias → fotos | 1:N | Uma vistoria pode ter várias fotos | CASCADE |
| checklist_items → checklist_responses | 1:N | Um item de checklist pode ter várias respostas | RESTRICT |

## Regras de Integridade Referencial

### Cascade Rules (DELETE CASCADE)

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

### Set Null Rules (DELETE SET NULL)

```sql
-- Quando um usuário é deletado, setar NULL nas referências
ALTER TABLE vistorias ADD CONSTRAINT fk_vistoria_responsavel 
    FOREIGN KEY (responsavel_tecnico_id) REFERENCES users(id) ON DELETE SET NULL;

ALTER TABLE vistorias ADD CONSTRAINT fk_vistoria_aprovador 
    FOREIGN KEY (aprovado_por) REFERENCES users(id) ON DELETE SET NULL;

ALTER TABLE audit_log ADD CONSTRAINT fk_audit_user 
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL;

ALTER TABLE vistorias ADD CONSTRAINT fk_vistoria_pscip 
    FOREIGN KEY (pscip_process_id) REFERENCES pscip_processes(id) ON DELETE SET NULL;
```

### Restrict Rules (DELETE RESTRICT)

```sql
-- Não permitir deletar item de checklist se houver respostas
ALTER TABLE checklist_responses ADD CONSTRAINT fk_response_item 
    FOREIGN KEY (checklist_item_id) REFERENCES checklist_items(id) ON DELETE RESTRICT;
```

## Validações de Formato

| Campo | Validação | Regex/Formato | Exemplo |
|-------|-----------|---------------|---------|
| email | Formato de email válido | `^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$` | admin@vistoria.com |
| cep | CEP brasileiro | `^\d{5}-?\d{3}$` | 78000-000 |
| cpf | CPF brasileiro | `^\d{3}\.?\d{3}\.?\d{3}-?\d{2}$` | 123.456.789-00 |
| telefone | Telefone brasileiro | `^\(\d{2}\)\s?\d{4,5}-?\d{4}$` | (65) 99999-9999 |
| crea | CREA válido | `^\d{6}$` | 123456 |
| protocolo | Protocolo de vistoria | `^VIST-\d{4}-\d{3}-\d{4}$` | VIST-2024-001-0001 |

## Validações de Domínio

| Campo | Valores Válidos | Descrição |
|-------|-----------------|-----------|
| role | 'admin', 'responsavel_tecnico' | Perfil do usuário |
| status (users) | 'ativo', 'inativo', 'pendente' | Status do usuário |
| tipo_ocupacao | 'comercial', 'industrial', 'residencial' | Tipo de ocupação |
| status (pscip) | 'aprovado', 'pendente', 'reprovado' | Status do processo |
| risco | 'baixo', 'medio', 'alto' | Nível de risco |
| status (vistoria) | 'aguardando_responsavel', 'em_execucao', 'aguardando_aprovacao', 'aprovada', 'reprovada' | Status da vistoria |
| status_aprovacao | 'pendente', 'aprovada', 'reprovada', 'correcao_solicitada' | Status da aprovação |
| tipo_resposta | 'sim_nao', 'texto', 'multipla_escolha' | Tipo de resposta |
| formato | 'jpg', 'jpeg', 'png', 'gif' | Formato da imagem |
| action (audit) | 'INSERT', 'UPDATE', 'DELETE' | Tipo de ação |

## Considerações de Performance

### Índices Recomendados Adicionais

```sql
-- Índices compostos para consultas frequentes
CREATE INDEX idx_vistorias_status_responsavel ON vistorias(status, responsavel_tecnico_id);
CREATE INDEX idx_vistorias_data_status ON vistorias(data_inicio, status);
CREATE INDEX idx_fotos_vistoria_timestamp ON fotos(vistoria_id, timestamp);

-- Índices parciais para dados ativos
CREATE INDEX idx_users_ativos ON users(id) WHERE status = 'ativo';
CREATE INDEX idx_pscip_elegiveis_ativos ON pscip_processes(id) 
    WHERE auto_vistoria_elegivel = TRUE AND status = 'aprovado';
CREATE INDEX idx_checklist_items_ativos ON checklist_items(id) WHERE ativo = TRUE;

-- Índices para busca textual (PostgreSQL Full-Text Search)
CREATE INDEX idx_edificacoes_endereco_texto ON edificacoes 
    USING GIN (to_tsvector('portuguese', endereco || ' ' || bairro));
CREATE INDEX idx_vistorias_observacoes_texto ON vistorias 
    USING GIN (to_tsvector('portuguese', observacoes_gerais));
```

### Otimizações de Consulta

- **Paginação**: Usar LIMIT e OFFSET para listas grandes
- **Joins**: Otimizar joins com índices apropriados
- **Subconsultas**: Converter subconsultas em JOINs quando possível
- **Agregações**: Usar índices para campos de agregação
- **Full-Text Search**: Usar índices GIN para buscas textuais

### Monitoramento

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

## Referências

- Documento de Visão: `docs/codex/VISAO_PROJETO.md`
- Requisitos: `docs/codex/REQUISITOS.md`
- Casos de Uso: `docs/codex/CASOS_DE_USO.md`
- Regras de Negócio: `docs/codex/REGRAS_NEGOCIO.md`
- Arquitetura: `docs/codex/ARQUITETURA.md`
- Database Atual: `docs/codex/DATABASE_ATUAL.md`
- Dicionário de Dados: `docs/codex/DICIONARIO_DADOS.md`
