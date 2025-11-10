-- ============================================
-- SCHEMA COMPLETO DO BANCO DE DADOS
-- Sistema de Auto Vistoria Digital CBMMT
-- PostgreSQL
-- ============================================

-- Criar extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "btree_gin";
CREATE EXTENSION IF NOT EXISTS "postgis"; -- Para geolocalização (opcional)

-- ============================================
-- 1. TABELA DE USUÁRIOS
-- ============================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'responsavel_tecnico', 'super_admin')),
    crea VARCHAR(20) UNIQUE,
    telefone VARCHAR(20),
    status VARCHAR(20) DEFAULT 'pendente' CHECK (status IN ('ativo', 'inativo', 'pendente')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints específicas
    CONSTRAINT chk_crea_required_for_rt CHECK (
        (role = 'responsavel_tecnico' AND crea IS NOT NULL) OR 
        (role IN ('admin', 'super_admin') AND crea IS NULL)
    )
);

-- Índices para performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_crea ON users(crea) WHERE crea IS NOT NULL;
CREATE INDEX idx_users_ativos ON users(id) WHERE status = 'ativo';

-- ============================================
-- 2. TABELA DE EDIFICAÇÕES
-- ============================================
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
CREATE INDEX idx_edificacoes_endereco_texto ON edificacoes USING GIN (to_tsvector('portuguese', endereco));

-- ============================================
-- 3. TABELA DE PROCESSOS PSCIP
-- ============================================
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
CREATE INDEX idx_pscip_elegiveis_ativos ON pscip_processes(id) WHERE auto_vistoria_elegivel = TRUE AND status = 'aprovado';

-- ============================================
-- 4. TABELA DE VISTORIAS
-- ============================================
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
    
    -- Campos de etapas
    etapa_taxa VARCHAR(50) DEFAULT 'nao_gerada',
    etapa_agendamento VARCHAR(50) DEFAULT 'nao_agendado',
    etapa_rvt VARCHAR(50) DEFAULT 'nao_registrado',
    etapa_alvara VARCHAR(50) DEFAULT 'nao_emitido',
    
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
CREATE INDEX idx_vistorias_status_responsavel ON vistorias(status, responsavel_tecnico_id);
CREATE INDEX idx_vistorias_data_status ON vistorias(data_inicio, status);
CREATE INDEX idx_vistorias_observacoes_texto ON vistorias USING GIN (to_tsvector('portuguese', observacoes_gerais));

-- ============================================
-- 5. TABELA DE ITENS DO CHECKLIST
-- ============================================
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

-- ============================================
-- 6. TABELA DE RESPOSTAS DO CHECKLIST
-- ============================================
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
CREATE INDEX idx_checklist_responses_vistoria_item ON checklist_responses(vistoria_id, checklist_item_id);

-- ============================================
-- 7. TABELA DE FOTOS
-- ============================================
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
CREATE INDEX idx_fotos_vistoria_timestamp ON fotos(vistoria_id, timestamp);

-- ============================================
-- 8. TABELA DE AUDITORIA
-- ============================================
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

-- ============================================
-- 9. TABELA DE LEGISLAÇÕES
-- ============================================
CREATE TABLE legislacoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo VARCHAR(100) UNIQUE NOT NULL,
    titulo VARCHAR(500) NOT NULL,
    descricao TEXT,
    tipo VARCHAR(50) NOT NULL CHECK (tipo IN ('norma_tecnica', 'lei', 'decreto', 'portaria', 'resolucao')),
    orgao_emissor VARCHAR(100) NOT NULL,
    data_publicacao DATE NOT NULL,
    data_vigencia DATE NOT NULL,
    data_revogacao DATE,
    versao_atual VARCHAR(50) NOT NULL,
    ativo BOOLEAN DEFAULT TRUE,
    observacoes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Índices para performance
CREATE INDEX idx_legislacoes_codigo ON legislacoes(codigo);
CREATE INDEX idx_legislacoes_tipo ON legislacoes(tipo);
CREATE INDEX idx_legislacoes_ativo ON legislacoes(ativo) WHERE ativo = TRUE;
CREATE INDEX idx_legislacoes_vigencia ON legislacoes(data_vigencia, data_revogacao);

-- ============================================
-- 10. TABELA DE VERSÕES DE LEGISLAÇÕES
-- ============================================
CREATE TABLE legislacao_versoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    legislacao_id UUID NOT NULL REFERENCES legislacoes(id) ON DELETE CASCADE,
    versao VARCHAR(50) NOT NULL,
    data_publicacao DATE NOT NULL,
    data_vigencia DATE NOT NULL,
    data_revogacao DATE,
    arquivo_url TEXT,
    observacoes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(legislacao_id, versao)
);

-- Índices para performance
CREATE INDEX idx_legislacao_versoes_legislacao ON legislacao_versoes(legislacao_id);
CREATE INDEX idx_legislacao_versoes_versao ON legislacao_versoes(versao);

-- ============================================
-- 11. TABELA DE VINCULAÇÃO CHECKLIST-LEGISLAÇÃO
-- ============================================
CREATE TABLE checklist_item_legislacoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    checklist_item_id UUID NOT NULL REFERENCES checklist_items(id) ON DELETE CASCADE,
    legislacao_id UUID NOT NULL REFERENCES legislacoes(id) ON DELETE CASCADE,
    artigo VARCHAR(100),
    paragrafo VARCHAR(100),
    inciso VARCHAR(100),
    observacoes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(checklist_item_id, legislacao_id)
);

-- Índices para performance
CREATE INDEX idx_checklist_legislacao_item ON checklist_item_legislacoes(checklist_item_id);
CREATE INDEX idx_checklist_legislacao_legislacao ON checklist_item_legislacoes(legislacao_id);

-- ============================================
-- 12. TABELA DE AUDITORIA DE COMPLIANCE
-- ============================================
CREATE TABLE compliance_audit (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tabela_origem VARCHAR(100) NOT NULL,
    registro_id UUID NOT NULL,
    legislacao_id UUID NOT NULL REFERENCES legislacoes(id) ON DELETE CASCADE,
    tipo_acao VARCHAR(50) NOT NULL CHECK (tipo_acao IN ('criacao', 'atualizacao', 'exclusao', 'verificacao', 'conformidade', 'nao_conformidade')),
    descricao TEXT,
    usuario_id UUID REFERENCES users(id) ON DELETE SET NULL,
    dados_anteriores JSONB,
    dados_novos JSONB,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Índices para performance
CREATE INDEX idx_compliance_audit_tabela_registro ON compliance_audit(tabela_origem, registro_id);
CREATE INDEX idx_compliance_audit_legislacao ON compliance_audit(legislacao_id);
CREATE INDEX idx_compliance_audit_usuario ON compliance_audit(usuario_id);
CREATE INDEX idx_compliance_audit_tipo ON compliance_audit(tipo_acao);
CREATE INDEX idx_compliance_audit_timestamp ON compliance_audit(timestamp);

-- ============================================
-- 13. TABELA DE UNIDADES ORGANIZACIONAIS
-- ============================================
CREATE TABLE unidades (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo VARCHAR(50) UNIQUE NOT NULL,
    nome VARCHAR(255) NOT NULL,
    nome_completo VARCHAR(500),
    tipo VARCHAR(50) NOT NULL CHECK (tipo IN ('batalhao', 'companhia', 'pelotao', 'destacamento', 'outro')),
    cidade VARCHAR(100) NOT NULL,
    endereco VARCHAR(500),
    telefone VARCHAR(20),
    email VARCHAR(255),
    unidade_pai_id UUID REFERENCES unidades(id) ON DELETE SET NULL,
    ativo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Índices para performance
CREATE INDEX idx_unidades_codigo ON unidades(codigo);
CREATE INDEX idx_unidades_tipo ON unidades(tipo);
CREATE INDEX idx_unidades_cidade ON unidades(cidade);
CREATE INDEX idx_unidades_ativo ON unidades(ativo) WHERE ativo = TRUE;
CREATE INDEX idx_unidades_pai ON unidades(unidade_pai_id);

-- ============================================
-- 14. TABELA DE RESPONSÁVEIS POR UNIDADE
-- ============================================
CREATE TABLE unidade_responsaveis (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    unidade_id UUID NOT NULL REFERENCES unidades(id) ON DELETE CASCADE,
    usuario_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    cargo VARCHAR(100),
    data_inicio DATE NOT NULL DEFAULT CURRENT_DATE,
    data_fim DATE,
    ativo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(unidade_id, usuario_id, data_inicio)
);

-- Índices para performance
CREATE INDEX idx_unidade_responsaveis_unidade ON unidade_responsaveis(unidade_id);
CREATE INDEX idx_unidade_responsaveis_usuario ON unidade_responsaveis(usuario_id);
CREATE INDEX idx_unidade_responsaveis_ativo ON unidade_responsaveis(ativo) WHERE ativo = TRUE;

-- ============================================
-- SEQUÊNCIA PARA PROTOCOLOS
-- ============================================
CREATE SEQUENCE protocolo_seq START 1;

-- ============================================
-- TRIGGERS DE AUDITORIA
-- ============================================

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

-- ============================================
-- TRIGGERS DE VALIDAÇÃO
-- ============================================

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

CREATE TRIGGER generate_protocolo_trigger BEFORE INSERT OR UPDATE ON vistorias
    FOR EACH ROW EXECUTE FUNCTION generate_protocolo();

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplicar trigger de updated_at em todas as tabelas
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_edificacoes_updated_at BEFORE UPDATE ON edificacoes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_vistorias_updated_at BEFORE UPDATE ON vistorias
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_pscip_processes_updated_at BEFORE UPDATE ON pscip_processes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_checklist_items_updated_at BEFORE UPDATE ON checklist_items
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_legislacoes_updated_at BEFORE UPDATE ON legislacoes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_unidades_updated_at BEFORE UPDATE ON unidades
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_unidade_responsaveis_updated_at BEFORE UPDATE ON unidade_responsaveis
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- VIEWS ÚTEIS PARA RELATÓRIOS
-- ============================================

-- View de Vistorias Completas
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

-- View de Estatísticas do Dashboard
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

-- View de Processos PSCIP Elegíveis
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

-- ============================================
-- COMENTÁRIOS NAS TABELAS
-- ============================================
COMMENT ON TABLE users IS 'Usuários do sistema (admins e responsáveis técnicos)';
COMMENT ON TABLE edificacoes IS 'Edificações cadastradas no sistema';
COMMENT ON TABLE pscip_processes IS 'Processos PSCIP (Plano de Segurança Contra Incêndio e Pânico)';
COMMENT ON TABLE vistorias IS 'Vistorias realizadas nas edificações';
COMMENT ON TABLE checklist_items IS 'Itens do checklist de vistoria';
COMMENT ON TABLE checklist_responses IS 'Respostas do checklist por vistoria';
COMMENT ON TABLE fotos IS 'Fotos anexadas às vistorias';
COMMENT ON TABLE audit_log IS 'Log de auditoria de todas as operações';
COMMENT ON TABLE legislacoes IS 'Legislações e normas técnicas aplicáveis';
COMMENT ON TABLE legislacao_versoes IS 'Versões históricas das legislações';
COMMENT ON TABLE checklist_item_legislacoes IS 'Vinculação entre itens de checklist e legislações';
COMMENT ON TABLE compliance_audit IS 'Auditoria de conformidade com legislações';
COMMENT ON TABLE unidades IS 'Unidades organizacionais do CBMMT';
COMMENT ON TABLE unidade_responsaveis IS 'Responsáveis técnicos por unidade organizacional';

