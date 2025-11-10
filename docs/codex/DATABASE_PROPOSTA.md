# Proposta de Banco de Dados Relacional - Sistema de Auto Vistoria Digital CBMMT

## Visão Geral

Este documento apresenta a proposta de migração do sistema atual (dados em memória) para um banco de dados relacional PostgreSQL, incluindo schema completo, índices, views, triggers e estratégia de migração.

## Justificativa da Escolha do PostgreSQL

### Vantagens do PostgreSQL
- **Robustez**: Sistema maduro e estável
- **Recursos Avançados**: JSON, arrays, tipos customizados
- **Performance**: Otimizações automáticas e índices eficientes
- **Conformidade ACID**: Garantia de integridade dos dados
- **Extensibilidade**: Suporte a extensões (PostGIS para geolocalização)
- **Custo**: Open source, sem licenças
- **Comunidade**: Grande comunidade e documentação

## Schema SQL Completo

### 1. Tabela de Usuários

```sql
-- Tabela de usuários do sistema
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'responsavel_tecnico')),
    crea VARCHAR(20) UNIQUE,
    telefone VARCHAR(20),
    status VARCHAR(20) DEFAULT 'pendente' CHECK (status IN ('ativo', 'inativo', 'pendente')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints específicas
    CONSTRAINT chk_crea_required_for_rt CHECK (
        (role = 'responsavel_tecnico' AND crea IS NOT NULL) OR 
        (role = 'admin' AND crea IS NULL)
    )
);

-- Índices para performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_crea ON users(crea) WHERE crea IS NOT NULL;
```

### 2. Tabela de Edificações

```sql
-- Tabela de edificações
CREATE TABLE edificacoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    endereco VARCHAR(500) NOT NULL,
    numero VARCHAR(20) NOT NULL,
    bairro VARCHAR(100) NOT NULL,
    cidade VARCHAR(100) NOT NULL,
    cep VARCHAR(10) NOT NULL,
    tipo_ocupacao VARCHAR(50) NOT NULL CHECK (tipo_ocupacao IN ('comercial', 'industrial', 'residencial')),
    
    -- Dados do proprietário (JSON para flexibilidade)
    proprietario JSONB NOT NULL,
    
    -- Dados do responsável técnico (JSON para flexibilidade)
    responsavel_tecnico JSONB NOT NULL,
    
    -- Coordenadas GPS
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Índices para performance
CREATE INDEX idx_edificacoes_cidade ON edificacoes(cidade);
CREATE INDEX idx_edificacoes_tipo_ocupacao ON edificacoes(tipo_ocupacao);
CREATE INDEX idx_edificacoes_coordenadas ON edificacoes USING GIST (point(longitude, latitude));
CREATE INDEX idx_edificacoes_proprietario_cpf ON edificacoes USING GIN ((proprietario->>'cpf'));
```

### 3. Tabela de Processos PSCIP

```sql
-- Tabela de processos PSCIP
CREATE TABLE pscip_processes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    numero_processo VARCHAR(100) UNIQUE NOT NULL,
    edificacao_id UUID NOT NULL REFERENCES edificacoes(id) ON DELETE CASCADE,
    
    -- Dados do responsável técnico do processo
    responsavel_tecnico JSONB NOT NULL,
    
    status VARCHAR(20) NOT NULL DEFAULT 'pendente' CHECK (status IN ('aprovado', 'pendente', 'reprovado')),
    data_aprovacao TIMESTAMP WITH TIME ZONE,
    norma_tecnica VARCHAR(200) NOT NULL,
    risco VARCHAR(20) NOT NULL CHECK (risco IN ('baixo', 'medio', 'alto')),
    auto_vistoria_elegivel BOOLEAN DEFAULT FALSE,
    observacoes TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Índices para performance
CREATE INDEX idx_pscip_numero_processo ON pscip_processes(numero_processo);
CREATE INDEX idx_pscip_status ON pscip_processes(status);
CREATE INDEX idx_pscip_elegivel ON pscip_processes(auto_vistoria_elegivel) WHERE auto_vistoria_elegivel = TRUE;
CREATE INDEX idx_pscip_edificacao ON pscip_processes(edificacao_id);
CREATE INDEX idx_pscip_data_aprovacao ON pscip_processes(data_aprovacao);
```

### 4. Tabela de Vistorias

```sql
-- Tabela de vistorias
CREATE TABLE vistorias (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    edificacao_id UUID NOT NULL REFERENCES edificacoes(id) ON DELETE CASCADE,
    responsavel_tecnico_id UUID REFERENCES users(id) ON DELETE SET NULL,
    
    status VARCHAR(50) NOT NULL DEFAULT 'aguardando_responsavel' CHECK (
        status IN (
            'em_andamento', 'concluida', 'aprovada', 'reprovada',
            'aguardando_responsavel', 'em_execucao', 'aguardando_aprovacao'
        )
    ),
    
    protocolo VARCHAR(100) UNIQUE,
    data_inicio TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    data_conclusao TIMESTAMP WITH TIME ZONE,
    observacoes_gerais TEXT,
    
    -- Campos de aprovação
    status_aprovacao VARCHAR(50) CHECK (status_aprovacao IN ('pendente', 'aprovada', 'reprovada', 'correcao_solicitada')),
    comentarios_aprovacao TEXT,
    data_aprovacao TIMESTAMP WITH TIME ZONE,
    aprovado_por UUID REFERENCES users(id) ON DELETE SET NULL,
    
    -- Campos de controle
    prazo_vencimento DATE,
    data_atribuicao TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Índices para performance
CREATE INDEX idx_vistorias_status ON vistorias(status);
CREATE INDEX idx_vistorias_responsavel ON vistorias(responsavel_tecnico_id);
CREATE INDEX idx_vistorias_protocolo ON vistorias(protocolo);
CREATE INDEX idx_vistorias_data_inicio ON vistorias(data_inicio);
CREATE INDEX idx_vistorias_edificacao ON vistorias(edificacao_id);
CREATE INDEX idx_vistorias_aprovacao ON vistorias(status_aprovacao);
```

### 5. Tabela de Itens do Checklist

```sql
-- Tabela de itens do checklist
CREATE TABLE checklist_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    categoria VARCHAR(100) NOT NULL,
    descricao TEXT NOT NULL,
    tipo_ocupacao TEXT[] NOT NULL, -- Array de tipos de ocupação
    obrigatorio BOOLEAN DEFAULT TRUE,
    tipo_resposta VARCHAR(50) NOT NULL CHECK (tipo_resposta IN ('sim_nao', 'texto', 'multipla_escolha')),
    opcoes JSONB, -- Opções para múltipla escolha
    observacao TEXT,
    ordem INTEGER DEFAULT 0, -- Ordem de exibição
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Índices para performance
CREATE INDEX idx_checklist_items_categoria ON checklist_items(categoria);
CREATE INDEX idx_checklist_items_tipo_ocupacao ON checklist_items USING GIN (tipo_ocupacao);
CREATE INDEX idx_checklist_items_obrigatorio ON checklist_items(obrigatorio);
CREATE INDEX idx_checklist_items_ordem ON checklist_items(ordem);
```

### 6. Tabela de Respostas do Checklist

```sql
-- Tabela de respostas do checklist
CREATE TABLE checklist_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vistoria_id UUID NOT NULL REFERENCES vistorias(id) ON DELETE CASCADE,
    checklist_item_id UUID NOT NULL REFERENCES checklist_items(id) ON DELETE CASCADE,
    resposta TEXT NOT NULL,
    observacao TEXT,
    data_resposta TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraint para evitar duplicatas
    UNIQUE(vistoria_id, checklist_item_id)
);

-- Índices para performance
CREATE INDEX idx_checklist_responses_vistoria ON checklist_responses(vistoria_id);
CREATE INDEX idx_checklist_responses_item ON checklist_responses(checklist_item_id);
CREATE INDEX idx_checklist_responses_data ON checklist_responses(data_resposta);
```

### 7. Tabela de Fotos

```sql
-- Tabela de fotos
CREATE TABLE fotos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vistoria_id UUID NOT NULL REFERENCES vistorias(id) ON DELETE CASCADE,
    url TEXT NOT NULL, -- URL ou caminho do arquivo
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    descricao TEXT,
    
    -- Metadados da imagem
    tamanho_bytes INTEGER,
    formato VARCHAR(10), -- jpg, png, etc.
    resolucao VARCHAR(20), -- 1920x1080, etc.
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Índices para performance
CREATE INDEX idx_fotos_vistoria ON fotos(vistoria_id);
CREATE INDEX idx_fotos_coordenadas ON fotos USING GIST (point(longitude, latitude));
CREATE INDEX idx_fotos_timestamp ON fotos(timestamp);
```

### 8. Tabela de Auditoria

```sql
-- Tabela de auditoria para rastrear mudanças
CREATE TABLE audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    table_name VARCHAR(100) NOT NULL,
    record_id UUID NOT NULL,
    action VARCHAR(20) NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),
    old_values JSONB,
    new_values JSONB,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    ip_address INET,
    user_agent TEXT
);

-- Índices para performance
CREATE INDEX idx_audit_log_table_record ON audit_log(table_name, record_id);
CREATE INDEX idx_audit_log_user ON audit_log(user_id);
CREATE INDEX idx_audit_log_timestamp ON audit_log(timestamp);
CREATE INDEX idx_audit_log_action ON audit_log(action);
```

## Triggers para Auditoria

### Trigger de Auditoria Genérico

```sql
-- Função para auditoria automática
CREATE OR REPLACE FUNCTION audit_trigger_function()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO audit_log (table_name, record_id, action, new_values, user_id)
        VALUES (TG_TABLE_NAME, NEW.id, 'INSERT', to_jsonb(NEW), current_setting('app.current_user_id', true)::UUID);
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO audit_log (table_name, record_id, action, old_values, new_values, user_id)
        VALUES (TG_TABLE_NAME, NEW.id, 'UPDATE', to_jsonb(OLD), to_jsonb(NEW), current_setting('app.current_user_id', true)::UUID);
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO audit_log (table_name, record_id, action, old_values, user_id)
        VALUES (TG_TABLE_NAME, OLD.id, 'DELETE', to_jsonb(OLD), current_setting('app.current_user_id', true)::UUID);
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Aplicar triggers em todas as tabelas principais
CREATE TRIGGER audit_users AFTER INSERT OR UPDATE OR DELETE ON users
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_edificacoes AFTER INSERT OR UPDATE OR DELETE ON edificacoes
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_vistorias AFTER INSERT OR UPDATE OR DELETE ON vistorias
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_pscip_processes AFTER INSERT OR UPDATE OR DELETE ON pscip_processes
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_checklist_responses AFTER INSERT OR UPDATE OR DELETE ON checklist_responses
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_fotos AFTER INSERT OR UPDATE OR DELETE ON fotos
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();
```

### Triggers de Validação

```sql
-- Trigger para validar transições de status de vistoria
CREATE OR REPLACE FUNCTION validate_vistoria_status_transition()
RETURNS TRIGGER AS $$
BEGIN
    -- Validar transições permitidas
    IF OLD.status = 'aguardando_responsavel' AND NEW.status NOT IN ('em_execucao', 'aguardando_responsavel') THEN
        RAISE EXCEPTION 'Transição inválida de status: % para %', OLD.status, NEW.status;
    END IF;
    
    IF OLD.status = 'em_execucao' AND NEW.status NOT IN ('aguardando_aprovacao', 'em_execucao') THEN
        RAISE EXCEPTION 'Transição inválida de status: % para %', OLD.status, NEW.status;
    END IF;
    
    IF OLD.status = 'aguardando_aprovacao' AND NEW.status NOT IN ('aprovada', 'reprovada', 'aguardando_aprovacao') THEN
        RAISE EXCEPTION 'Transição inválida de status: % para %', OLD.status, NEW.status;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER validate_vistoria_status BEFORE UPDATE ON vistorias
    FOR EACH ROW EXECUTE FUNCTION validate_vistoria_status_transition();

-- Trigger para gerar protocolo automaticamente
CREATE OR REPLACE FUNCTION generate_protocolo()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.protocolo IS NULL AND NEW.status = 'aguardando_aprovacao' THEN
        NEW.protocolo := 'VIST-' || EXTRACT(YEAR FROM NEW.data_inicio) || '-' || 
                        LPAD(EXTRACT(DOY FROM NEW.data_inicio)::TEXT, 3, '0') || '-' ||
                        LPAD(NEXTVAL('protocolo_seq')::TEXT, 4, '0');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Criar sequência para protocolos
CREATE SEQUENCE protocolo_seq START 1;

CREATE TRIGGER generate_protocolo_trigger BEFORE INSERT OR UPDATE ON vistorias
    FOR EACH ROW EXECUTE FUNCTION generate_protocolo();
```

## Views Úteis para Relatórios

### 1. View de Vistorias Completas

```sql
-- View com dados completos de vistorias
CREATE VIEW vistorias_completas AS
SELECT 
    v.id,
    v.protocolo,
    v.status,
    v.data_inicio,
    v.data_conclusao,
    v.observacoes_gerais,
    v.status_aprovacao,
    v.comentarios_aprovacao,
    v.data_aprovacao,
    
    -- Dados da edificação
    e.endereco,
    e.numero,
    e.bairro,
    e.cidade,
    e.tipo_ocupacao,
    e.proprietario,
    e.responsavel_tecnico as rt_edificacao,
    
    -- Dados do RT responsável
    u.name as rt_name,
    u.crea as rt_crea,
    u.email as rt_email,
    
    -- Dados do aprovador
    aprovador.name as aprovador_name,
    
    -- Estatísticas
    COUNT(DISTINCT cr.id) as total_respostas,
    COUNT(DISTINCT f.id) as total_fotos,
    COUNT(DISTINCT CASE WHEN cr.resposta = 'sim' THEN cr.id END) as respostas_positivas,
    COUNT(DISTINCT CASE WHEN cr.resposta = 'nao' THEN cr.id END) as respostas_negativas
    
FROM vistorias v
LEFT JOIN edificacoes e ON v.edificacao_id = e.id
LEFT JOIN users u ON v.responsavel_tecnico_id = u.id
LEFT JOIN users aprovador ON v.aprovado_por = aprovador.id
LEFT JOIN checklist_responses cr ON v.id = cr.vistoria_id
LEFT JOIN fotos f ON v.id = f.vistoria_id
GROUP BY v.id, e.id, u.id, aprovador.id;
```

### 2. View de Estatísticas do Dashboard

```sql
-- View para estatísticas do dashboard
CREATE VIEW dashboard_stats AS
SELECT 
    -- Estatísticas gerais
    COUNT(*) as total_vistorias,
    COUNT(CASE WHEN status = 'aguardando_responsavel' THEN 1 END) as vistorias_pendentes,
    COUNT(CASE WHEN status = 'em_execucao' THEN 1 END) as vistorias_em_execucao,
    COUNT(CASE WHEN status = 'aguardando_aprovacao' THEN 1 END) as vistorias_aguardando_aprovacao,
    COUNT(CASE WHEN status = 'aprovada' THEN 1 END) as vistorias_aprovadas,
    COUNT(CASE WHEN status = 'reprovada' THEN 1 END) as vistorias_reprovadas,
    
    -- Estatísticas por período
    COUNT(CASE WHEN data_inicio >= CURRENT_DATE THEN 1 END) as vistorias_hoje,
    COUNT(CASE WHEN data_inicio >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as vistorias_semana,
    COUNT(CASE WHEN data_inicio >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as vistorias_mes,
    
    -- Estatísticas por tipo de ocupação
    COUNT(CASE WHEN e.tipo_ocupacao = 'comercial' THEN 1 END) as vistorias_comerciais,
    COUNT(CASE WHEN e.tipo_ocupacao = 'industrial' THEN 1 END) as vistorias_industriais,
    COUNT(CASE WHEN e.tipo_ocupacao = 'residencial' THEN 1 END) as vistorias_residenciais,
    
    -- Estatísticas por cidade
    COUNT(CASE WHEN e.cidade = 'Cuiabá' THEN 1 END) as vistorias_cuiaba,
    COUNT(CASE WHEN e.cidade = 'Várzea Grande' THEN 1 END) as vistorias_varzea_grande
    
FROM vistorias v
LEFT JOIN edificacoes e ON v.edificacao_id = e.id;
```

### 3. View de Processos PSCIP Elegíveis

```sql
-- View de processos PSCIP elegíveis para auto vistoria
CREATE VIEW pscip_elegiveis AS
SELECT 
    pp.id,
    pp.numero_processo,
    pp.status,
    pp.data_aprovacao,
    pp.norma_tecnica,
    pp.risco,
    pp.observacoes,
    
    -- Dados da edificação
    e.endereco,
    e.numero,
    e.bairro,
    e.cidade,
    e.tipo_ocupacao,
    e.proprietario,
    
    -- Dados do RT
    pp.responsavel_tecnico,
    
    -- Verificar se já existe vistoria
    CASE WHEN v.id IS NOT NULL THEN TRUE ELSE FALSE END as ja_possui_vistoria,
    v.id as vistoria_id,
    v.status as vistoria_status
    
FROM pscip_processes pp
LEFT JOIN edificacoes e ON pp.edificacao_id = e.id
LEFT JOIN vistorias v ON pp.edificacao_id = v.edificacao_id
WHERE pp.status = 'aprovado' 
  AND pp.auto_vistoria_elegivel = TRUE;
```

## Índices Recomendados

### Índices de Performance

```sql
-- Índices compostos para consultas frequentes
CREATE INDEX idx_vistorias_status_responsavel ON vistorias(status, responsavel_tecnico_id);
CREATE INDEX idx_vistorias_data_status ON vistorias(data_inicio, status);
CREATE INDEX idx_fotos_vistoria_timestamp ON fotos(vistoria_id, timestamp);
CREATE INDEX idx_checklist_responses_vistoria_item ON checklist_responses(vistoria_id, checklist_item_id);

-- Índices parciais para dados ativos
CREATE INDEX idx_users_ativos ON users(id) WHERE status = 'ativo';
CREATE INDEX idx_pscip_elegiveis_ativos ON pscip_processes(id) WHERE auto_vistoria_elegivel = TRUE AND status = 'aprovado';

-- Índices para busca textual
CREATE INDEX idx_edificacoes_endereco_texto ON edificacoes USING GIN (to_tsvector('portuguese', endereco));
CREATE INDEX idx_vistorias_observacoes_texto ON vistorias USING GIN (to_tsvector('portuguese', observacoes_gerais));
```

## Migrations Iniciais

### Migration 001: Criação das Tabelas Principais

```sql
-- Migration: 001_create_main_tables.sql
-- Data: 2024-01-01
-- Descrição: Criação das tabelas principais do sistema

BEGIN;

-- Criar extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "btree_gin";

-- Executar todo o schema SQL acima...

COMMIT;
```

### Migration 002: Dados Iniciais

```sql
-- Migration: 002_insert_initial_data.sql
-- Data: 2024-01-01
-- Descrição: Inserção de dados iniciais para desenvolvimento

BEGIN;

-- Inserir usuários de teste
INSERT INTO users (id, email, name, role, crea, telefone, status) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'admin@vistoria.com', 'Administrador Sistema', 'admin', NULL, '(65) 99999-9999', 'ativo'),
('550e8400-e29b-41d4-a716-446655440002', 'rt@vistoria.com', 'João Silva', 'responsavel_tecnico', '123456', '(65) 88888-8888', 'ativo');

-- Inserir edificações de exemplo
INSERT INTO edificacoes (id, endereco, numero, bairro, cidade, cep, tipo_ocupacao, proprietario, responsavel_tecnico, latitude, longitude) VALUES
('550e8400-e29b-41d4-a716-446655440003', 'Rua das Flores', '123', 'Centro', 'Cuiabá', '78000-000', 'comercial', 
 '{"nome": "Maria Santos", "cpf": "123.456.789-00", "telefone": "(65) 77777-7777"}',
 '{"nome": "João Silva", "crea": "123456", "telefone": "(65) 88888-8888"}',
 -15.6014, -56.0979);

-- Inserir itens de checklist
INSERT INTO checklist_items (categoria, descricao, tipo_ocupacao, obrigatorio, tipo_resposta) VALUES
('Sistema de Detecção', 'O sistema de detecção de incêndio está funcionando?', ARRAY['comercial'], true, 'sim_nao'),
('Saídas de Emergência', 'As saídas de emergência estão desobstruídas?', ARRAY['comercial', 'industrial'], true, 'sim_nao'),
('Equipamentos de Combate', 'Os extintores estão dentro do prazo de validade?', ARRAY['industrial'], true, 'sim_nao'),
('Instalações Elétricas', 'As instalações elétricas estão em conformidade?', ARRAY['residencial'], true, 'sim_nao');

COMMIT;
```

## Estratégia de Migração

### Fase 1: Preparação (1-2 semanas)
1. **Setup do PostgreSQL**
   - Instalação e configuração do servidor
   - Configuração de usuários e permissões
   - Setup de backup automático

2. **Desenvolvimento do Schema**
   - Criação das tabelas
   - Implementação de triggers
   - Criação de views e índices

3. **Testes do Schema**
   - Validação de constraints
   - Testes de performance
   - Validação de triggers

### Fase 2: Implementação do ORM (2-3 semanas)
1. **Escolha do ORM**
   - Avaliação: Prisma vs TypeORM vs Sequelize
   - Recomendação: Prisma (type-safe, migrations automáticas)

2. **Configuração do ORM**
   - Setup do Prisma
   - Configuração de conexão
   - Geração de client

3. **Migração dos Repositórios**
   - Conversão de repositórios em memória
   - Implementação de queries otimizadas
   - Manutenção da interface existente

### Fase 3: Migração de Dados (1 semana)
1. **Script de Migração**
   - Conversão de dados mockados para SQL
   - Validação de integridade
   - Preservação de relacionamentos

2. **Testes de Migração**
   - Migração em ambiente de teste
   - Validação de dados migrados
   - Testes de funcionalidade

### Fase 4: Deploy e Monitoramento (1 semana)
1. **Deploy em Produção**
   - Migração de dados de produção
   - Ativação do novo sistema
   - Rollback plan preparado

2. **Monitoramento**
   - Setup de métricas de performance
   - Monitoramento de erros
   - Logs de auditoria

## Configuração de Produção

### Variáveis de Ambiente

```bash
# Database Configuration
DATABASE_URL="postgresql://username:password@localhost:5432/vistoria_db"
DATABASE_HOST="localhost"
DATABASE_PORT="5432"
DATABASE_NAME="vistoria_db"
DATABASE_USER="vistoria_user"
DATABASE_PASSWORD="secure_password"

# Connection Pool
DATABASE_POOL_MIN="2"
DATABASE_POOL_MAX="20"
DATABASE_POOL_IDLE_TIMEOUT="30000"

# SSL Configuration
DATABASE_SSL="true"
DATABASE_SSL_REJECT_UNAUTHORIZED="true"
```

### Configuração de Backup

```sql
-- Configuração de backup automático
-- pg_dump com compressão e timestamp
pg_dump -h localhost -U vistoria_user -d vistoria_db \
  --format=custom --compress=9 \
  --file=backup_$(date +%Y%m%d_%H%M%S).dump

-- Restore
pg_restore -h localhost -U vistoria_user -d vistoria_db \
  --clean --if-exists backup_file.dump
```

### Monitoramento e Manutenção

```sql
-- Queries para monitoramento
-- Tamanho das tabelas
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Índices não utilizados
SELECT 
    schemaname,
    tablename,
    indexname,
    idx_scan,
    idx_tup_read,
    idx_tup_fetch
FROM pg_stat_user_indexes 
WHERE idx_scan = 0;

-- Queries lentas
SELECT 
    query,
    calls,
    total_time,
    mean_time,
    rows
FROM pg_stat_statements 
ORDER BY mean_time DESC 
LIMIT 10;
```

## Diagrama ER Completo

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

## Normalização Aplicada (3NF)

### Primeira Forma Normal (1NF)
- ✅ Todos os campos são atômicos
- ✅ Não há grupos repetitivos
- ✅ Cada linha é única

### Segunda Forma Normal (2NF)
- ✅ Todos os campos não-chave dependem completamente da chave primária
- ✅ Não há dependências parciais

### Terceira Forma Normal (3NF)
- ✅ Não há dependências transitivas
- ✅ Campos não-chave dependem apenas da chave primária

### Exemplo de Normalização Aplicada

**Antes (não normalizado):**
```sql
-- Tabela com dados redundantes
CREATE TABLE vistorias_nao_normalizada (
    id UUID,
    edificacao_endereco VARCHAR(500),
    edificacao_cidade VARCHAR(100),
    rt_nome VARCHAR(255),
    rt_crea VARCHAR(20),
    rt_telefone VARCHAR(20),
    -- ... outros campos
);
```

**Depois (normalizado):**
```sql
-- Tabelas separadas com relacionamentos
CREATE TABLE edificacoes (...);
CREATE TABLE users (...);
CREATE TABLE vistorias (
    id UUID,
    edificacao_id UUID REFERENCES edificacoes(id),
    responsavel_tecnico_id UUID REFERENCES users(id),
    -- ... outros campos
);
```

## Conclusão

A proposta de banco de dados relacional PostgreSQL oferece:

### Vantagens Imediatas
- **Persistência**: Dados mantidos permanentemente
- **Integridade**: Constraints e validações automáticas
- **Performance**: Índices otimizados e queries eficientes
- **Escalabilidade**: Suporte a múltiplos usuários simultâneos
- **Auditoria**: Rastreamento completo de alterações

### Benefícios de Longo Prazo
- **Manutenibilidade**: Schema bem estruturado e documentado
- **Extensibilidade**: Fácil adição de novas funcionalidades
- **Relatórios**: Views otimizadas para consultas complexas
- **Backup/Recovery**: Estratégias robustas de proteção de dados
- **Compliance**: Atendimento a requisitos de auditoria

A migração deve ser executada de forma gradual e testada extensivamente para garantir a continuidade do serviço e a integridade dos dados.
