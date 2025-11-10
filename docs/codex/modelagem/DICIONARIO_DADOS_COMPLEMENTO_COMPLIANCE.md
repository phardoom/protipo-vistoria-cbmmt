# Complemento ao Dicionário de Dados – Compliance/Legislação

Este documento complementa `DICIONARIO_DADOS_COMPLETO.md` com as novas entidades do sistema de Compliance/Legislação e a atualização de perfis de usuário.

## Atualização de Perfis (users.role)

Adicionar o valor `'super_admin'` aos perfis válidos, além de `'admin'` e `'responsavel_tecnico'`.

## Tabela: legislacoes

| Campo | Tipo | Tamanho | NN | UK | Default | Descrição | Valores Válidos |
|-------|------|---------|----|----|---------|-----------|-----------------|
| id | UUID | - | SIM | PK | gen_random_uuid() | Identificador único | UUID válido |
| codigo | VARCHAR | 100 | SIM | UK | - | Código curto (ex.: NBR 9077) | Texto |
| titulo | VARCHAR | 255 | SIM | - | - | Título da legislação | Texto |
| descricao | TEXT | - | NÃO | - | NULL | Descrição resumida | Texto |
| tipo | VARCHAR | 50 | SIM | - | - | Tipo | 'lei','norma_tecnica','portaria','resolucao','decreto','outro' |
| orgao_emissor | VARCHAR | 100 | SIM | - | - | Órgão emissor | Texto |
| data_publicacao | DATE | - | SIM | - | - | Data de publicação | Data |
| data_vigencia | DATE | - | SIM | - | - | Início de vigência | Data |
| data_revogacao | DATE | - | NÃO | - | NULL | Data de revogação | Data |
| versao_atual | VARCHAR | 20 | SIM | - | '1.0' | Versão atual | Semântico |
| ativo | BOOLEAN | - | SIM | - | TRUE | Ativo/vigente | TRUE/FALSE |
| observacoes | TEXT | - | NÃO | - | NULL | Observações | Texto |
| created_at | TIMESTAMP | - | SIM | - | CURRENT_TIMESTAMP | Criação | Data/hora |
| updated_at | TIMESTAMP | - | SIM | - | CURRENT_TIMESTAMP | Atualização | Data/hora |

## Tabela: legislacao_versoes

| Campo | Tipo | NN | Descrição |
|-------|------|----|-----------|
| id | UUID | SIM | PK |
| legislacao_id | UUID | SIM | FK → legislacoes.id |
| versao | VARCHAR(20) | SIM | Versão |
| data_publicacao | DATE | SIM | Data publicação |
| data_vigencia | DATE | SIM | Vigência |
| conteudo_completo | TEXT | SIM | Conteúdo |
| alteracoes | TEXT | NÃO | Mudanças |
| revogada_por | UUID | NÃO | FK → legislacao_versoes.id (opcional) |
| created_at | TIMESTAMP | SIM | Criação |

## Tabela: checklist_item_legislacoes

| Campo | Tipo | NN | Descrição |
|-------|------|----|-----------|
| id | UUID | SIM | PK |
| checklist_item_id | VARCHAR(100) | SIM | ID do item do checklist |
| legislacao_id | UUID | SIM | FK → legislacoes.id |
| versao_aplicavel | VARCHAR(20) | SIM | Versão |
| artigo_paragrafo | VARCHAR(100) | NÃO | Referência |
| obrigatorio | BOOLEAN | SIM | Obrigatório |
| created_at | TIMESTAMP | SIM | Criação |

## Tabela: compliance_audit

| Campo | Tipo | NN | Descrição |
|-------|------|----|-----------|
| id | UUID | SIM | PK |
| tabela_origem | VARCHAR(100) | SIM | Tabela origem |
| registro_id | VARCHAR(100) | SIM | ID do registro origem |
| legislacao_id | UUID | NÃO | FK → legislacoes.id |
| versao_aplicavel | VARCHAR(20) | NÃO | Versão |
| tipo_acao | VARCHAR(20) | SIM | 'criacao','atualizacao','validacao','vinculacao','desvinculacao' |
| usuario_id | UUID | SIM | FK → users.id |
| timestamp | TIMESTAMP | SIM | Data/hora |
| detalhes | TEXT | NÃO | Observações |

