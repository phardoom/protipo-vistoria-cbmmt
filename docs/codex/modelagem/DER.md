# Diagrama Entidade-Relacionamento (DER) — Sistema de Auto Vistoria Digital CBMMT

## Visão Geral

Este documento apresenta o Diagrama Entidade-Relacionamento (DER) completo do Sistema de Auto Vistoria Digital, incluindo modelo conceitual, entidades principais, relacionamentos, cardinalidades e diagramas visuais.

**Baseado em:**
- `docs/codex/DATABASE_ATUAL.md` - Estrutura de dados atual
- `docs/codex/modelagem/DICIONARIO_DADOS_COMPLETO.md` - Dicionário de dados completo
- Documentos de referência em `docs/DOCUMENTACAO/` - Especificações SST-BM

---

## Modelo Conceitual

O Sistema de Auto Vistoria Digital gerencia o ciclo completo de vistorias técnicas em edificações, desde processos PSCIP aprovados até aprovação final das vistorias executadas. O modelo de dados suporta:

1. **Gestão de Usuários**: Administradores e Responsáveis Técnicos
2. **Cadastro de Edificações**: Informações completas de localização e ocupação
3. **Processos PSCIP**: Processos aprovados que podem gerar vistorias
4. **Vistorias Digitais**: Processo completo de vistoria com checklist e fotos
5. **Checklist Dinâmico**: Itens específicos por tipo de ocupação
6. **Evidências Fotográficas**: Fotos georreferenciadas obrigatórias
7. **Auditoria**: Rastreabilidade completa de todas as ações

---

## Diagrama Entidade-Relacionamento Completo

```mermaid
erDiagram
    USERS {
        uuid id PK "Identificador único"
        varchar email UK "Email único para login"
        varchar name "Nome completo"
        varchar role "Perfil: admin ou responsavel_tecnico"
        varchar crea UK "CREA (obrigatório para RT)"
        varchar telefone "Telefone de contato"
        varchar status "Status: ativo, inativo, pendente"
        timestamp created_at "Data de criação"
        timestamp updated_at "Data de atualização"
    }
    
    EDIFICACOES {
        uuid id PK "Identificador único"
        varchar endereco "Endereço completo"
        varchar numero "Número do imóvel"
        varchar bairro "Bairro"
        varchar cidade "Cidade"
        varchar cep "CEP"
        varchar tipo_ocupacao "Tipo: comercial, industrial, residencial"
        jsonb proprietario "Dados do proprietário"
        jsonb responsavel_tecnico "Dados do RT"
        decimal latitude "Coordenada GPS latitude"
        decimal longitude "Coordenada GPS longitude"
        timestamp created_at "Data de criação"
        timestamp updated_at "Data de atualização"
    }
    
    PSCIP_PROCESSES {
        uuid id PK "Identificador único"
        varchar numero_processo UK "Número único do processo"
        uuid edificacao_id FK "Referência à edificação"
        jsonb responsavel_tecnico "Dados do RT do processo"
        varchar status "Status: aprovado, pendente, reprovado"
        timestamp data_aprovacao "Data de aprovação"
        varchar norma_tecnica "Norma técnica aplicável"
        varchar risco "Nível de risco: baixo, medio, alto"
        boolean auto_vistoria_elegivel "Elegível para auto vistoria"
        text observacoes "Observações do processo"
        timestamp created_at "Data de criação"
        timestamp updated_at "Data de atualização"
    }
    
    VISTORIAS {
        uuid id PK "Identificador único"
        uuid edificacao_id FK "Referência à edificação"
        uuid pscip_process_id FK "Referência ao processo PSCIP"
        uuid responsavel_tecnico_id FK "Referência ao RT responsável"
        varchar status "Status atual da vistoria"
        varchar protocolo UK "Número do protocolo gerado"
        timestamp data_inicio "Data de início"
        timestamp data_conclusao "Data de conclusão"
        text observacoes_gerais "Observações gerais"
        varchar status_aprovacao "Status da aprovação"
        text comentarios_aprovacao "Comentários do aprovador"
        timestamp data_aprovacao "Data da aprovação"
        uuid aprovado_por FK "Referência ao usuário que aprovou"
        integer progresso_checklist "Progresso do checklist (0-100)"
        integer quantidade_fotos "Quantidade de fotos anexadas"
        timestamp created_at "Data de criação"
        timestamp updated_at "Data de atualização"
    }
    
    CHECKLIST_ITEMS {
        uuid id PK "Identificador único"
        varchar categoria "Categoria do item"
        text descricao "Descrição da questão"
        text_array tipo_ocupacao "Tipos de ocupação aplicáveis"
        boolean obrigatorio "Se é obrigatório responder"
        varchar tipo_resposta "Tipo: sim_nao, texto, multipla_escolha"
        jsonb opcoes "Opções para múltipla escolha"
        text observacao "Observação adicional"
        integer ordem "Ordem de exibição"
        boolean ativo "Se o item está ativo"
        timestamp created_at "Data de criação"
        timestamp updated_at "Data de atualização"
    }
    
    CHECKLIST_RESPONSES {
        uuid id PK "Identificador único"
        uuid vistoria_id FK "Referência à vistoria"
        uuid checklist_item_id FK "Referência ao item do checklist"
        text resposta "Resposta fornecida"
        text observacao "Observação adicional"
        timestamp data_resposta "Data da resposta"
        timestamp updated_at "Data de atualização"
    }
    
    FOTOS {
        uuid id PK "Identificador único"
        uuid vistoria_id FK "Referência à vistoria"
        text url "URL ou caminho do arquivo"
        decimal latitude "Coordenada GPS latitude"
        decimal longitude "Coordenada GPS longitude"
        timestamp timestamp "Data/hora da captura"
        text descricao "Descrição da foto"
        integer tamanho_bytes "Tamanho do arquivo em bytes"
        varchar formato "Formato: jpg, jpeg, png, gif"
        varchar resolucao "Resolução da imagem"
        integer ordem "Ordem de exibição"
        timestamp created_at "Data de criação"
    }
    
    AUDIT_LOG {
        uuid id PK "Identificador único"
        varchar table_name "Nome da tabela alterada"
        uuid record_id "ID do registro alterado"
        varchar action "Tipo de ação: INSERT, UPDATE, DELETE"
        jsonb old_values "Valores antigos"
        jsonb new_values "Valores novos"
        uuid user_id FK "Referência ao usuário que fez a ação"
        timestamp timestamp "Data/hora da ação"
        inet ip_address "Endereço IP do usuário"
        text user_agent "User agent do navegador"
        text description "Descrição da ação"
    }
    
    %% Relacionamentos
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

---

## Entidades Principais

### 1. USERS (Usuários)

**Descrição**: Armazena informações de todos os usuários do sistema, incluindo administradores e responsáveis técnicos.

**Atributos Principais**:
- `id`: Identificador único (PK)
- `email`: Email único para autenticação (UK)
- `role`: Perfil do usuário ('admin' ou 'responsavel_tecnico')
- `crea`: Número do CREA, obrigatório para RTs (UK quando não nulo)
- `status`: Status do usuário ('ativo', 'inativo', 'pendente')

**Relacionamentos**:
- **1:N** com VISTORIAS (via `responsavel_tecnico_id`): Um usuário pode ser responsável por várias vistorias
- **1:N** com VISTORIAS (via `aprovado_por`): Um usuário pode aprovar várias vistorias
- **1:N** com AUDIT_LOG (via `user_id`): Um usuário pode gerar vários logs

**Cardinalidade**: 
- Um usuário pode ter zero ou muitas vistorias como responsável técnico
- Um usuário pode ter zero ou muitas vistorias como aprovador
- Um usuário pode ter zero ou muitos logs de auditoria

---

### 2. EDIFICACOES (Edificações)

**Descrição**: Armazena dados completos das edificações que serão ou foram vistoriadas.

**Atributos Principais**:
- `id`: Identificador único (PK)
- `endereco`: Endereço completo da edificação
- `tipo_ocupacao`: Tipo de ocupação ('comercial', 'industrial', 'residencial')
- `proprietario`: Dados do proprietário em JSONB
- `responsavel_tecnico`: Dados do RT responsável em JSONB
- `latitude`, `longitude`: Coordenadas GPS obrigatórias

**Relacionamentos**:
- **1:N** com VISTORIAS (via `edificacao_id`): Uma edificação pode ter várias vistorias
- **1:N** com PSCIP_PROCESSES (via `edificacao_id`): Uma edificação pode ter vários processos PSCIP

**Cardinalidade**:
- Uma edificação pode ter zero ou muitas vistorias
- Uma edificação pode ter zero ou muitos processos PSCIP

---

### 3. PSCIP_PROCESSES (Processos PSCIP)

**Descrição**: Representa processos PSCIP (Projeto de Segurança Contra Incêndio e Pânico) aprovados que podem gerar vistorias digitais.

**Atributos Principais**:
- `id`: Identificador único (PK)
- `numero_processo`: Número único do processo PSCIP (UK)
- `edificacao_id`: Referência à edificação (FK)
- `status`: Status do processo ('aprovado', 'pendente', 'reprovado')
- `auto_vistoria_elegivel`: Se é elegível para auto vistoria
- `risco`: Nível de risco ('baixo', 'medio', 'alto')
- `norma_tecnica`: Norma técnica aplicável

**Relacionamentos**:
- **N:1** com EDIFICACOES (via `edificacao_id`): Muitos processos pertencem a uma edificação
- **1:N** com VISTORIAS (via `pscip_process_id`): Um processo pode gerar várias vistorias

**Cardinalidade**:
- Um processo pertence a exatamente uma edificação
- Um processo pode gerar zero ou muitas vistorias

---

### 4. VISTORIAS (Vistorias)

**Descrição**: Representa o processo completo de uma vistoria digital, desde criação até aprovação final.

**Atributos Principais**:
- `id`: Identificador único (PK)
- `edificacao_id`: Referência à edificação (FK)
- `pscip_process_id`: Referência ao processo PSCIP (FK, opcional)
- `responsavel_tecnico_id`: Referência ao RT responsável (FK, opcional)
- `status`: Status atual da vistoria
- `protocolo`: Número do protocolo gerado automaticamente (UK)
- `progresso_checklist`: Progresso do checklist (0-100)
- `quantidade_fotos`: Quantidade de fotos anexadas
- `status_aprovacao`: Status da aprovação
- `aprovado_por`: Referência ao usuário que aprovou (FK)

**Relacionamentos**:
- **N:1** com EDIFICACOES (via `edificacao_id`): Muitas vistorias pertencem a uma edificação
- **N:1** com PSCIP_PROCESSES (via `pscip_process_id`): Muitas vistorias podem ser geradas de um processo
- **N:1** com USERS (via `responsavel_tecnico_id`): Muitas vistorias são atribuídas a um RT
- **N:1** com USERS (via `aprovado_por`): Muitas vistorias são aprovadas por um admin
- **1:N** com CHECKLIST_RESPONSES (via `vistoria_id`): Uma vistoria tem várias respostas
- **1:N** com FOTOS (via `vistoria_id`): Uma vistoria tem várias fotos

**Cardinalidade**:
- Uma vistoria pertence a exatamente uma edificação
- Uma vistoria pode ser gerada de zero ou um processo PSCIP
- Uma vistoria pode ter zero ou um RT responsável
- Uma vistoria pode ter zero ou um aprovador
- Uma vistoria tem zero ou muitas respostas de checklist
- Uma vistoria tem zero ou muitas fotos

---

### 5. CHECKLIST_ITEMS (Itens do Checklist)

**Descrição**: Define questões que devem ser respondidas durante a vistoria. Cada item é específico para um ou mais tipos de ocupação.

**Atributos Principais**:
- `id`: Identificador único (PK)
- `categoria`: Categoria do item
- `descricao`: Descrição da questão
- `tipo_ocupacao`: Array de tipos de ocupação aplicáveis
- `obrigatorio`: Se é obrigatório responder
- `tipo_resposta`: Tipo de resposta ('sim_nao', 'texto', 'multipla_escolha')
- `opcoes`: Opções para múltipla escolha (JSONB)
- `ordem`: Ordem de exibição
- `ativo`: Se o item está ativo

**Relacionamentos**:
- **1:N** com CHECKLIST_RESPONSES (via `checklist_item_id`): Um item pode ter várias respostas

**Cardinalidade**:
- Um item de checklist pode ter zero ou muitas respostas em diferentes vistorias

---

### 6. CHECKLIST_RESPONSES (Respostas do Checklist)

**Descrição**: Armazena as respostas fornecidas pelos responsáveis técnicos para cada item do checklist durante a vistoria.

**Atributos Principais**:
- `id`: Identificador único (PK)
- `vistoria_id`: Referência à vistoria (FK)
- `checklist_item_id`: Referência ao item do checklist (FK)
- `resposta`: Resposta fornecida
- `observacao`: Observação adicional (opcional)
- `data_resposta`: Data da resposta

**Relacionamentos**:
- **N:1** com VISTORIAS (via `vistoria_id`): Muitas respostas pertencem a uma vistoria
- **N:1** com CHECKLIST_ITEMS (via `checklist_item_id`): Muitas respostas referenciam um item

**Cardinalidade**:
- Uma resposta pertence a exatamente uma vistoria
- Uma resposta referencia exatamente um item de checklist
- **Constraint**: Uma vistoria pode ter apenas uma resposta por item (UK: vistoria_id + checklist_item_id)

---

### 7. FOTOS (Evidências Fotográficas)

**Descrição**: Armazena fotos capturadas durante a vistoria com geolocalização GPS obrigatória.

**Atributos Principais**:
- `id`: Identificador único (PK)
- `vistoria_id`: Referência à vistoria (FK)
- `url`: URL ou caminho do arquivo
- `latitude`, `longitude`: Coordenadas GPS obrigatórias
- `timestamp`: Data/hora da captura
- `descricao`: Descrição da foto (opcional)
- `formato`: Formato da imagem ('jpg', 'jpeg', 'png', 'gif')
- `tamanho_bytes`: Tamanho do arquivo em bytes
- `ordem`: Ordem de exibição

**Relacionamentos**:
- **N:1** com VISTORIAS (via `vistoria_id`): Muitas fotos pertencem a uma vistoria

**Cardinalidade**:
- Uma foto pertence a exatamente uma vistoria
- Uma vistoria pode ter zero ou muitas fotos (máximo 10 por regra de negócio)

---

### 8. AUDIT_LOG (Log de Auditoria)

**Descrição**: Registra todas as ações críticas realizadas no sistema para auditoria e rastreabilidade completa.

**Atributos Principais**:
- `id`: Identificador único (PK)
- `table_name`: Nome da tabela alterada
- `record_id`: ID do registro alterado
- `action`: Tipo de ação ('INSERT', 'UPDATE', 'DELETE')
- `old_values`: Valores antigos (JSONB, para UPDATE/DELETE)
- `new_values`: Valores novos (JSONB, para INSERT/UPDATE)
- `user_id`: Referência ao usuário que fez a ação (FK)
- `timestamp`: Data/hora da ação
- `ip_address`: Endereço IP do usuário
- `user_agent`: User agent do navegador

**Relacionamentos**:
- **N:1** com USERS (via `user_id`): Muitos logs são gerados por um usuário

**Cardinalidade**:
- Um log pode ter zero ou um usuário associado
- Um usuário pode ter zero ou muitos logs

---

## Cardinalidades e Relacionamentos Detalhados

### Tabela de Cardinalidades

| Entidade Origem | Relacionamento | Entidade Destino | Cardinalidade | Descrição |
|-----------------|----------------|------------------|---------------|-----------|
| USERS | responsável por | VISTORIAS | 1:N | Um usuário pode ser responsável por várias vistorias |
| USERS | aprova | VISTORIAS | 1:N | Um usuário pode aprovar várias vistorias |
| USERS | gera | AUDIT_LOG | 1:N | Um usuário pode gerar vários logs |
| EDIFICACOES | possui | VISTORIAS | 1:N | Uma edificação pode ter várias vistorias |
| EDIFICACOES | possui | PSCIP_PROCESSES | 1:N | Uma edificação pode ter vários processos |
| PSCIP_PROCESSES | gera | VISTORIAS | 1:N | Um processo pode gerar várias vistorias |
| VISTORIAS | contém | CHECKLIST_RESPONSES | 1:N | Uma vistoria tem várias respostas |
| VISTORIAS | contém | FOTOS | 1:N | Uma vistoria tem várias fotos |
| CHECKLIST_ITEMS | tem | CHECKLIST_RESPONSES | 1:N | Um item tem várias respostas |

### Regras de Integridade Referencial

#### Cascade Delete (DELETE CASCADE)
- **EDIFICACOES → PSCIP_PROCESSES**: Quando uma edificação é deletada, todos os processos PSCIP são deletados
- **EDIFICACOES → VISTORIAS**: Quando uma edificação é deletada, todas as vistorias são deletadas
- **VISTORIAS → CHECKLIST_RESPONSES**: Quando uma vistoria é deletada, todas as respostas são deletadas
- **VISTORIAS → FOTOS**: Quando uma vistoria é deletada, todas as fotos são deletadas

#### Set Null Delete (DELETE SET NULL)
- **USERS → VISTORIAS** (responsavel_tecnico_id): Quando um usuário é deletado, o campo é setado como NULL
- **USERS → VISTORIAS** (aprovado_por): Quando um usuário é deletado, o campo é setado como NULL
- **USERS → AUDIT_LOG**: Quando um usuário é deletado, o campo é setado como NULL
- **PSCIP_PROCESSES → VISTORIAS**: Quando um processo é deletado, o campo é setado como NULL

#### Restrict Delete (DELETE RESTRICT)
- **CHECKLIST_ITEMS → CHECKLIST_RESPONSES**: Não permite deletar item se houver respostas associadas

---

## Diagrama de Fluxo de Dados

```mermaid
flowchart TD
    A[Processo PSCIP Aprovado] -->|Elegível| B[Criar Vistoria]
    B --> C[Atribuir a RT]
    C --> D[RT Inicia Vistoria]
    D --> E[Preencher Checklist]
    E --> F[Capturar Fotos com GPS]
    F --> G[Finalizar Vistoria]
    G --> H[Gerar Protocolo]
    H --> I[Enviar para Aprovação]
    I --> J{Admin Analisa}
    J -->|Aprova| K[Vistoria Aprovada]
    J -->|Reprova| L[Vistoria Reprovada]
    L --> M[RT Corrige]
    M --> E
    
    style A fill:#e1f5fe
    style B fill:#f3e5f5
    style E fill:#fff3e0
    style F fill:#e8f5e8
    style K fill:#c8e6c9
    style L fill:#ffcdd2
```

---

## Modelo de Dados Lógico Simplificado

### Agrupamento por Domínio

#### Domínio de Usuários e Autenticação
- **USERS**: Gestão de usuários e permissões
- **AUDIT_LOG**: Rastreabilidade de ações

#### Domínio de Edificações
- **EDIFICACOES**: Cadastro de edificações
- **PSCIP_PROCESSES**: Processos PSCIP relacionados

#### Domínio de Vistorias
- **VISTORIAS**: Processo de vistoria
- **CHECKLIST_ITEMS**: Definição de questões
- **CHECKLIST_RESPONSES**: Respostas do checklist
- **FOTOS**: Evidências fotográficas

---

## Considerações de Modelagem

### Normalização
O modelo está normalizado até a 3ª Forma Normal (3NF), evitando redundâncias e garantindo integridade referencial.

### Desnormalização Estratégica
Algumas desnormalizações foram aplicadas para performance:
- **JSONB em EDIFICACOES**: `proprietario` e `responsavel_tecnico` são armazenados como JSONB para facilitar consultas e evitar joins desnecessários
- **JSONB em PSCIP_PROCESSES**: `responsavel_tecnico` é armazenado como JSONB para manter histórico mesmo se o RT for removido
- **Campos calculados em VISTORIAS**: `progresso_checklist` e `quantidade_fotos` são mantidos para evitar cálculos em tempo real

### Extensibilidade
O modelo foi projetado para ser extensível:
- Campos JSONB permitem adicionar novos atributos sem alterar schema
- Arrays em `tipo_ocupacao` permitem múltiplos tipos por item
- Estrutura de audit_log permite rastrear qualquer tabela

---

## Referências

- Dicionário de Dados Completo: `docs/codex/modelagem/DICIONARIO_DADOS_COMPLETO.md`
- Database Atual: `docs/codex/DATABASE_ATUAL.md`
- Regras de Negócio: `docs/codex/REGRAS_NEGOCIO.md`
- Documentos de Referência: `docs/DOCUMENTACAO/`
