# Schema do Banco de Dados - Sistema de Auto Vistoria Digital CBMMT

## 📋 Visão Geral

Este diretório contém o schema completo do banco de dados PostgreSQL para o Sistema de Auto Vistoria Digital do Corpo de Bombeiros Militar de Mato Grosso (CBMMT).

## 📁 Arquivos

- **`schema.sql`** - Script SQL completo para criação do banco de dados
- **`SCHEMA_DIAGRAM.md`** - Diagrama ER em formato Mermaid
- **`README.md`** - Este arquivo com instruções

## 🗄️ Estrutura do Banco

### Tabelas Principais (14 tabelas)

1. **users** - Usuários do sistema
2. **edificacoes** - Edificações cadastradas
3. **pscip_processes** - Processos PSCIP
4. **vistorias** - Vistorias realizadas
5. **checklist_items** - Itens do checklist
6. **checklist_responses** - Respostas do checklist
7. **fotos** - Fotos anexadas às vistorias
8. **audit_log** - Log de auditoria
9. **legislacoes** - Legislações e normas técnicas
10. **legislacao_versoes** - Versões históricas
11. **checklist_item_legislacoes** - Vinculação checklist-legislação
12. **compliance_audit** - Auditoria de conformidade
13. **unidades** - Unidades organizacionais CBMMT
14. **unidade_responsaveis** - Responsáveis por unidade

## 🚀 Como Visualizar o Schema

### Opção 1: Visualizar o SQL diretamente

Abra o arquivo `schema.sql` em qualquer editor de texto ou IDE.

### Opção 2: Visualizar o Diagrama ER

1. Abra o arquivo `SCHEMA_DIAGRAM.md`
2. O diagrama está em formato Mermaid e pode ser visualizado em:
   - GitHub (renderiza automaticamente)
   - VS Code com extensão Mermaid Preview
   - [Mermaid Live Editor](https://mermaid.live)
   - Qualquer visualizador Markdown que suporte Mermaid

### Opção 3: Executar no PostgreSQL

```bash
# Conectar ao PostgreSQL
psql -U seu_usuario -d seu_banco

# Executar o schema
\i database/schema.sql
```

### Opção 4: Usar ferramentas de visualização

#### Usando pgAdmin
1. Abra o pgAdmin
2. Conecte-se ao servidor PostgreSQL
3. Execute o arquivo `schema.sql`
4. Use a ferramenta de visualização de schema do pgAdmin

#### Usando DBeaver
1. Abra o DBeaver
2. Conecte-se ao banco de dados
3. Execute o arquivo `schema.sql`
4. Use a visualização ER do DBeaver

#### Usando dbdiagram.io
1. Acesse [dbdiagram.io](https://dbdiagram.io)
2. Importe o arquivo SQL ou crie manualmente
3. Visualize o diagrama interativo

## 📊 Views Disponíveis

O schema inclui 3 views pré-configuradas:

1. **vistorias_completas** - Dados completos de vistorias com joins
2. **dashboard_stats** - Estatísticas para dashboard
3. **pscip_elegiveis** - Processos PSCIP elegíveis

## 🔍 Características Principais

- ✅ **UUID** como chave primária em todas as tabelas
- ✅ **Timestamps** automáticos (created_at, updated_at)
- ✅ **Triggers** para auditoria automática
- ✅ **Índices** otimizados para performance
- ✅ **Constraints** de integridade referencial
- ✅ **JSONB** para dados flexíveis (proprietário, responsável técnico)
- ✅ **Suporte a geolocalização** (coordenadas GPS)
- ✅ **Normalização 3NF** aplicada

## 🔐 Segurança

- Triggers de auditoria em todas as tabelas principais
- Constraints de validação de dados
- Suporte a soft delete onde aplicável
- Log de todas as operações (INSERT, UPDATE, DELETE)

## 📈 Performance

- Índices em todas as chaves estrangeiras
- Índices em campos de busca frequente
- Índices GIN para campos JSONB
- Índices GIST para coordenadas geográficas
- Índices parciais para dados ativos

## 🔄 Migração

O sistema atual usa dados em memória. Para migrar:

1. Execute o `schema.sql` no PostgreSQL
2. Configure as variáveis de ambiente do banco
3. Migre os repositórios para usar o banco real
4. Execute script de migração de dados

Veja mais detalhes em `docs/codex/DATABASE_PROPOSTA.md`

## 📝 Notas

- O schema está em **PostgreSQL 12+**
- Requer extensões: `uuid-ossp`, `btree_gin`, `postgis` (opcional)
- Todos os timestamps usam `TIMESTAMP WITH TIME ZONE`
- IDs são gerados automaticamente usando `gen_random_uuid()`

## 🛠️ Manutenção

### Verificar tamanho das tabelas
```sql
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

### Verificar índices não utilizados
```sql
SELECT 
    schemaname,
    tablename,
    indexname,
    idx_scan
FROM pg_stat_user_indexes 
WHERE idx_scan = 0;
```

### Verificar queries lentas
```sql
SELECT 
    query,
    calls,
    total_time,
    mean_time
FROM pg_stat_statements 
ORDER BY mean_time DESC 
LIMIT 10;
```

