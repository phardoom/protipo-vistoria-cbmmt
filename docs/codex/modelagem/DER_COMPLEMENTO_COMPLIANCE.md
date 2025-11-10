# Complemento ao DER – Compliance/Legislação

Diagrama complementar com entidades de legislação e compliance.

```mermaid
erDiagram
    LEGISLACOES {
        uuid id PK
        varchar codigo UK
        varchar titulo
        varchar tipo
        varchar orgao_emissor
        date data_publicacao
        date data_vigencia
        date data_revogacao
        varchar versao_atual
        boolean ativo
    }

    LEGISLACAO_VERSOES {
        uuid id PK
        uuid legislacao_id FK
        varchar versao
        date data_publicacao
        date data_vigencia
        text conteudo_completo
        text alteracoes
        uuid revogada_por
    }

    CHECKLIST_ITEM_LEGISLACOES {
        uuid id PK
        varchar checklist_item_id
        uuid legislacao_id FK
        varchar versao_aplicavel
        varchar artigo_paragrafo
        boolean obrigatorio
    }

    COMPLIANCE_AUDIT {
        uuid id PK
        varchar tabela_origem
        varchar registro_id
        uuid legislacao_id
        varchar versao_aplicavel
        varchar tipo_acao
        uuid usuario_id
        timestamp timestamp
    }

    LEGISLACAO_VERSOES }o--|| LEGISLACOES : pertence_a
    CHECKLIST_ITEM_LEGISLACOES }o--|| LEGISLACOES : referencia
    COMPLIANCE_AUDIT }o..o{ LEGISLACOES : opcional
```

