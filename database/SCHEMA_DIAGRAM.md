# Diagrama do Schema do Banco de Dados

## Diagrama Entidade-Relacionamento (ER)

```mermaid
erDiagram
    USERS {
        string id PK
        string email UK
        string name
        string role
        string crea UK
        string telefone
        string status
        string created_at
        string updated_at
    }
    
    EDIFICACOES {
        string id PK
        string endereco
        string numero
        string bairro
        string cidade
        string cep
        string tipo_ocupacao
        string proprietario
        string responsavel_tecnico
        float latitude
        float longitude
        string created_at
        string updated_at
    }
    
    PSCIP_PROCESSES {
        string id PK
        string numero_processo UK
        string edificacao_id FK
        string responsavel_tecnico
        string status
        string data_aprovacao
        string norma_tecnica
        string risco
        boolean auto_vistoria_elegivel
        string observacoes
        string created_at
        string updated_at
    }
    
    VISTORIAS {
        string id PK
        string edificacao_id FK
        string responsavel_tecnico_id FK
        string status
        string protocolo UK
        string data_inicio
        string data_conclusao
        string observacoes_gerais
        string status_aprovacao
        string comentarios_aprovacao
        string data_aprovacao
        string aprovado_por FK
        string prazo_vencimento
        string data_atribuicao
        string etapa_taxa
        string etapa_agendamento
        string etapa_rvt
        string etapa_alvara
        string created_at
        string updated_at
    }
    
    CHECKLIST_ITEMS {
        string id PK
        string categoria
        string descricao
        string tipo_ocupacao
        boolean obrigatorio
        string tipo_resposta
        string opcoes
        string observacao
        int ordem
        string created_at
        string updated_at
    }
    
    CHECKLIST_RESPONSES {
        string id PK
        string vistoria_id FK
        string checklist_item_id FK
        string resposta
        string observacao
        string data_resposta
    }
    
    FOTOS {
        string id PK
        string vistoria_id FK
        string url
        float latitude
        float longitude
        string timestamp
        string descricao
        int tamanho_bytes
        string formato
        string resolucao
        string created_at
    }
    
    AUDIT_LOG {
        string id PK
        string table_name
        string record_id
        string action
        string old_values
        string new_values
        string user_id FK
        string timestamp
        string ip_address
        string user_agent
    }
    
    LEGISLACOES {
        string id PK
        string codigo UK
        string titulo
        string descricao
        string tipo
        string orgao_emissor
        string data_publicacao
        string data_vigencia
        string data_revogacao
        string versao_atual
        boolean ativo
        string observacoes
        string created_at
        string updated_at
    }
    
    LEGISLACAO_VERSOES {
        string id PK
        string legislacao_id FK
        string versao
        string data_publicacao
        string data_vigencia
        string data_revogacao
        string arquivo_url
        string observacoes
        string created_at
    }
    
    CHECKLIST_ITEM_LEGISLACOES {
        string id PK
        string checklist_item_id FK
        string legislacao_id FK
        string artigo
        string paragrafo
        string inciso
        string observacoes
        string created_at
    }
    
    COMPLIANCE_AUDIT {
        string id PK
        string tabela_origem
        string registro_id
        string legislacao_id FK
        string tipo_acao
        string descricao
        string usuario_id FK
        string dados_anteriores
        string dados_novos
        string timestamp
    }
    
    UNIDADES {
        string id PK
        string codigo UK
        string nome
        string nome_completo
        string tipo
        string cidade
        string endereco
        string telefone
        string email
        string unidade_pai_id FK
        boolean ativo
        string created_at
        string updated_at
    }
    
    UNIDADE_RESPONSAVEIS {
        string id PK
        string unidade_id FK
        string usuario_id FK
        string cargo
        string data_inicio
        string data_fim
        boolean ativo
        string created_at
        string updated_at
    }
    
    USERS ||--o{ VISTORIAS : "responsavel_tecnico_id"
    USERS ||--o{ VISTORIAS : "aprovado_por"
    USERS ||--o{ AUDIT_LOG : "user_id"
    USERS ||--o{ COMPLIANCE_AUDIT : "usuario_id"
    USERS ||--o{ UNIDADE_RESPONSAVEIS : "usuario_id"
    
    EDIFICACOES ||--o{ VISTORIAS : "edificacao_id"
    EDIFICACOES ||--o{ PSCIP_PROCESSES : "edificacao_id"
    
    VISTORIAS ||--o{ CHECKLIST_RESPONSES : "vistoria_id"
    VISTORIAS ||--o{ FOTOS : "vistoria_id"
    
    CHECKLIST_ITEMS ||--o{ CHECKLIST_RESPONSES : "checklist_item_id"
    CHECKLIST_ITEMS ||--o{ CHECKLIST_ITEM_LEGISLACOES : "checklist_item_id"
    
    LEGISLACOES ||--o{ LEGISLACAO_VERSOES : "legislacao_id"
    LEGISLACOES ||--o{ CHECKLIST_ITEM_LEGISLACOES : "legislacao_id"
    LEGISLACOES ||--o{ COMPLIANCE_AUDIT : "legislacao_id"
    
    UNIDADES ||--o{ UNIDADES : "unidade_pai_id"
    UNIDADES ||--o{ UNIDADE_RESPONSAVEIS : "unidade_id"
```

## Resumo das Tabelas

### Tabelas Principais

1. **users** - Usuários do sistema (admins e responsáveis técnicos)
2. **edificacoes** - Edificações cadastradas
3. **pscip_processes** - Processos PSCIP
4. **vistorias** - Vistorias realizadas
5. **checklist_items** - Itens do checklist
6. **checklist_responses** - Respostas do checklist
7. **fotos** - Fotos anexadas às vistorias

### Tabelas de Suporte

8. **audit_log** - Log de auditoria
9. **legislacoes** - Legislações e normas
10. **legislacao_versoes** - Versões históricas das legislações
11. **checklist_item_legislacoes** - Vinculação checklist-legislação
12. **compliance_audit** - Auditoria de conformidade
13. **unidades** - Unidades organizacionais CBMMT
14. **unidade_responsaveis** - Responsáveis por unidade

## Relacionamentos Principais

- **USERS** → **VISTORIAS** (1:N) - Um usuário pode ter várias vistorias
- **EDIFICACOES** → **VISTORIAS** (1:N) - Uma edificação pode ter várias vistorias
- **EDIFICACOES** → **PSCIP_PROCESSES** (1:N) - Uma edificação pode ter vários processos PSCIP
- **VISTORIAS** → **CHECKLIST_RESPONSES** (1:N) - Uma vistoria tem várias respostas
- **VISTORIAS** → **FOTOS** (1:N) - Uma vistoria pode ter várias fotos
- **CHECKLIST_ITEMS** → **CHECKLIST_RESPONSES** (1:N) - Um item pode ter várias respostas
- **LEGISLACOES** → **CHECKLIST_ITEM_LEGISLACOES** (1:N) - Uma legislação pode estar vinculada a vários itens
- **UNIDADES** → **UNIDADES** (1:N) - Hierarquia de unidades (auto-relacionamento)

## Índices Principais

- Índices em chaves estrangeiras para performance
- Índices em campos de busca frequente (email, protocolo, status)
- Índices GIN para campos JSONB e arrays
- Índices GIST para coordenadas geográficas
- Índices parciais para dados ativos

## Views Disponíveis

1. **vistorias_completas** - View com dados completos de vistorias
2. **dashboard_stats** - Estatísticas para dashboard
3. **pscip_elegiveis** - Processos PSCIP elegíveis para auto-vistoria

