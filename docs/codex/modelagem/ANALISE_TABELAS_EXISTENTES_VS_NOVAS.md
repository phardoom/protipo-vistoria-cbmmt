# Análise: Tabelas Existentes vs Novas - Considerando Regras de Negócio

## Contexto

Este documento analisa quais tabelas do banco de dados já existiam (suportadas pelas regras de negócio extraídas da documentação SST-BM) e quais são novas, considerando a construção do novo módulo de Compliance/Legislação e Unidades Organizacionais.

**Base de Referência:**
- Regras de Negócio: `docs/codex/REGRAS_NEGOCIO.md` (regras do módulo básico)
- Complemento Compliance: `docs/codex/REGRAS_NEGOCIO_COMPLEMENTO_COMPLIANCE.md`
- Schema Completo: `database/schema.sql`
- Documentação Original: `docs/DOCUMENTACAO/` (SST_US_01 a SST_US_21, UC025-UC027)

---

## 📊 Tabelas Existentes (Módulo Básico de Vistorias)

Estas tabelas são suportadas pelas **regras de negócio já documentadas** em `REGRAS_NEGOCIO.md` e representam o **núcleo funcional** do sistema de Auto Vistoria Digital.

### 1. `users` - Usuários do Sistema
**Regras de Negócio Relacionadas:**
- RN-AUTH-01 a RN-AUTH-04 (Autenticação)
- RN-RT-01 a RN-RT-05 (Responsáveis Técnicos)

**Suporte às Funcionalidades:**
- Autenticação e autorização
- Gestão de responsáveis técnicos
- Perfis: admin, responsavel_tecnico

**Campos Principais:**
- `id`, `email`, `name`, `role`, `crea`, `telefone`, `status`

---

### 2. `edificacoes` - Edificações Cadastradas
**Regras de Negócio Relacionadas:**
- RN-VIST-03 (Checklist por Tipo de Ocupação)
- RN-DASH-03 (Filtro de Processos PSCIP)

**Suporte às Funcionalidades:**
- Cadastro de edificações (baseado em SST_US_01 a SST_US_06)
- Localização geográfica (GPS)
- Tipo de ocupação (comercial, industrial, residencial)

**Campos Principais:**
- `id`, `endereco`, `numero`, `bairro`, `cidade`, `cep`, `tipo_ocupacao`
- `proprietario` (JSONB), `responsavel_tecnico` (JSONB)
- `latitude`, `longitude`

---

### 3. `pscip_processes` - Processos PSCIP
**Regras de Negócio Relacionadas:**
- RN-PSCIP-01 (Elegibilidade Automática)
- RN-PSCIP-02 (Filtros Disponíveis)
- RN-VIST-01 (Elegibilidade de Processos PSCIP)
- RN-DASH-03 (Filtro de Processos PSCIP Elegíveis)

**Suporte às Funcionalidades:**
- Processos PSCIP aprovados (SST_US_14, SST_US_15)
- Elegibilidade para auto vistoria
- Níveis de risco (baixo, medio, alto)

**Campos Principais:**
- `id`, `numero_processo`, `edificacao_id`, `status`
- `norma_tecnica`, `risco`, `auto_vistoria_elegivel`
- `responsavel_tecnico` (JSONB)

---

### 4. `vistorias` - Vistorias Realizadas
**Regras de Negócio Relacionadas:**
- RN-VIST-01 a RN-VIST-05 (Vistorias)
- RN-FINAL-01 a RN-FINAL-05 (Finalização)
- RN-APROV-01 a RN-APROV-04 (Aprovação)
- RN-ATRIB-01 a RN-ATRIB-04 (Atribuição)

**Suporte às Funcionalidades:**
- Criação de vistorias a partir de processos PSCIP
- Fluxo de trabalho completo (aguardando → em_execucao → aguardando_aprovacao → aprovada/reprovada)
- Geração automática de protocolo
- Controle de etapas (taxa, agendamento, RVT, alvará)

**Campos Principais:**
- `id`, `edificacao_id`, `responsavel_tecnico_id`, `status`
- `protocolo`, `data_inicio`, `data_conclusao`
- `status_aprovacao`, `comentarios_aprovacao`, `aprovado_por`
- `etapa_taxa`, `etapa_agendamento`, `etapa_rvt`, `etapa_alvara`

---

### 5. `checklist_items` - Itens do Checklist
**Regras de Negócio Relacionadas:**
- RN-CHECK-01 (Checklist Específico por Tipo)
- RN-CHECK-02 (Cálculo Automático de Progresso)
- RN-CHECK-03 (Validação de Itens Obrigatórios)
- RN-VIST-03 (Checklist por Tipo de Ocupação)

**Suporte às Funcionalidades:**
- Checklist dinâmico por tipo de ocupação
- Tipos de resposta (sim_nao, texto, multipla_escolha)
- Itens obrigatórios vs opcionais

**Campos Principais:**
- `id`, `categoria`, `descricao`, `tipo_ocupacao` (array)
- `obrigatorio`, `tipo_resposta`, `opcoes` (JSONB), `ordem`

---

### 6. `checklist_responses` - Respostas do Checklist
**Regras de Negócio Relacionadas:**
- RN-CHECK-02 (Cálculo Automático de Progresso)
- RN-CHECK-03 (Validação de Itens Obrigatórios)
- RN-CHECK-05 (Salvamento Automático)
- RN-FINAL-01 (Checklist Completo)

**Suporte às Funcionalidades:**
- Armazenamento de respostas por vistoria
- Uma resposta por item por vistoria (constraint UNIQUE)
- Observações opcionais

**Campos Principais:**
- `id`, `vistoria_id`, `checklist_item_id`, `resposta`, `observacao`

---

### 7. `fotos` - Evidências Fotográficas
**Regras de Negócio Relacionadas:**
- RN-FOTO-01 a RN-FOTO-06 (Fotos)
- RN-FINAL-02 (Quantidade Mínima de Fotos)

**Suporte às Funcionalidades:**
- Fotos georreferenciadas (GPS obrigatório)
- Limite máximo de 10 fotos por vistoria
- Mínimo de 3 fotos para finalizar
- Formatos aceitos: JPEG, PNG
- Tamanho máximo: 5MB por foto

**Campos Principais:**
- `id`, `vistoria_id`, `url`, `latitude`, `longitude`
- `timestamp`, `descricao`, `tamanho_bytes`, `formato`, `resolucao`

---

### 8. `audit_log` - Log de Auditoria Geral
**Regras de Negócio Relacionadas:**
- RN-APROV-04 (Auditoria de Decisões)
- RN-VAL-01 (Validação de Inputs)

**Suporte às Funcionalidades:**
- Rastreabilidade completa de todas as ações
- Log de INSERT, UPDATE, DELETE em tabelas principais
- Registro de IP, user agent, timestamp

**Campos Principais:**
- `id`, `table_name`, `record_id`, `action`
- `old_values` (JSONB), `new_values` (JSONB)
- `user_id`, `timestamp`, `ip_address`, `user_agent`

---

## 🆕 Tabelas Novas (Novo Módulo)

Estas tabelas foram **adicionadas recentemente** e **não estão cobertas** pelas regras de negócio em `REGRAS_NEGOCIO.md`. Elas têm regras próprias em `REGRAS_NEGOCIO_COMPLEMENTO_COMPLIANCE.md`.

### 9. `legislacoes` - Legislações e Normas Técnicas
**Regras de Negócio Relacionadas:**
- RN-COMP-01 (Gestão por Super Admin)
- RN-COMP-02 (Vigência)
- RN-COMP-03 (Versão Aplicável)

**Funcionalidade:**
- Catálogo de legislações aplicáveis (leis, normas técnicas, portarias, decretos, resoluções)
- Controle de vigência e revogação
- Versão atual de cada legislação

**Campos Principais:**
- `id`, `codigo` (UK), `titulo`, `descricao`
- `tipo`, `orgao_emissor`
- `data_publicacao`, `data_vigencia`, `data_revogacao`
- `versao_atual`, `ativo`

**Documentação Relacionada:**
- `docs/codex/COMPLIANCE_LEGISLACAO.md`
- `docs/codex/modelagem/DICIONARIO_DADOS_COMPLEMENTO_COMPLIANCE.md`

---

### 10. `legislacao_versoes` - Versões Históricas das Legislações
**Regras de Negócio Relacionadas:**
- RN-COMP-03 (Versão Aplicável)
- RN-COMP-05 (Auditoria)

**Funcionalidade:**
- Histórico completo de versões de cada legislação
- Controle de datas de publicação, vigência e revogação por versão
- Arquivo URL para cada versão

**Campos Principais:**
- `id`, `legislacao_id` (FK), `versao`
- `data_publicacao`, `data_vigencia`, `data_revogacao`
- `arquivo_url`, `observacoes`

**Constraint:**
- UNIQUE(legislacao_id, versao)

---

### 11. `checklist_item_legislacoes` - Vinculação Checklist-Legislação
**Regras de Negócio Relacionadas:**
- RN-COMP-01 (Gestão por Super Admin)
- RN-COMP-04 (Validação de Checklist)
- RN-COMP-05 (Auditoria)

**Funcionalidade:**
- Vínculo N:N entre itens de checklist e legislações
- Referência textual (artigo, parágrafo, inciso)
- Permite múltiplas legislações por item

**Campos Principais:**
- `id`, `checklist_item_id` (FK), `legislacao_id` (FK)
- `artigo`, `paragrafo`, `inciso`, `observacoes`

**Constraint:**
- UNIQUE(checklist_item_id, legislacao_id)

---

### 12. `compliance_audit` - Auditoria de Conformidade
**Regras de Negócio Relacionadas:**
- RN-COMP-05 (Auditoria)
- RN-COMP-06 (Relatórios)

**Funcionalidade:**
- Auditoria específica de compliance
- Registro de ações relacionadas a legislações
- Tipos: criação, atualização, exclusão, verificação, conformidade, não_conformidade

**Campos Principais:**
- `id`, `tabela_origem`, `registro_id`
- `legislacao_id` (FK), `tipo_acao`
- `usuario_id` (FK), `dados_anteriores` (JSONB), `dados_novos` (JSONB)
- `descricao`, `timestamp`

**Diferença do `audit_log`:**
- `audit_log`: Auditoria geral de todas as tabelas
- `compliance_audit`: Auditoria específica de compliance e legislações

---

### 13. `unidades` - Unidades Organizacionais CBMMT
**Regras de Negócio Relacionadas:**
- **Nenhuma regra específica documentada ainda** (novo módulo)

**Funcionalidade:**
- Gestão da estrutura organizacional do CBMMT
- Hierarquia de unidades (batalhão → companhia → pelotão → destacamento)
- Auto-relacionamento via `unidade_pai_id`

**Campos Principais:**
- `id`, `codigo` (UK), `nome`, `nome_completo`
- `tipo` (batalhão, companhia, pelotão, destacamento, outro)
- `cidade`, `endereco`, `telefone`, `email`
- `unidade_pai_id` (FK para auto-relacionamento)
- `ativo`

**Observação:**
- Esta tabela não está coberta por regras de negócio específicas ainda
- Pode estar relacionada a funcionalidades futuras de gestão organizacional

---

### 14. `unidade_responsaveis` - Responsáveis por Unidade
**Regras de Negócio Relacionadas:**
- **Nenhuma regra específica documentada ainda** (novo módulo)

**Funcionalidade:**
- Vinculação de usuários (responsáveis técnicos) a unidades organizacionais
- Controle de período de responsabilidade (data_inicio, data_fim)
- Histórico de responsáveis por unidade

**Campos Principais:**
- `id`, `unidade_id` (FK), `usuario_id` (FK)
- `cargo`, `data_inicio`, `data_fim`, `ativo`

**Constraint:**
- UNIQUE(unidade_id, usuario_id, data_inicio)

**Observação:**
- Esta tabela não está coberta por regras de negócio específicas ainda
- Pode estar relacionada a funcionalidades futuras de atribuição de vistorias por unidade

---

## 📋 Resumo Comparativo

| Categoria | Tabelas Existentes | Tabelas Novas | Total |
|-----------|-------------------|---------------|-------|
| **Módulo Básico** | 8 | 0 | 8 |
| **Compliance/Legislação** | 0 | 4 | 4 |
| **Unidades Organizacionais** | 0 | 2 | 2 |
| **TOTAL** | **8** | **6** | **14** |

---

## 🔍 Análise Detalhada

### Tabelas Existentes (8 tabelas)
✅ **Totalmente suportadas** pelas regras de negócio em `REGRAS_NEGOCIO.md`
✅ **Funcionalidades implementadas** e documentadas
✅ **Base do sistema** de Auto Vistoria Digital

**Cobertura de Regras:**
- Autenticação: ✅ RN-AUTH-01 a RN-AUTH-04
- Dashboard: ✅ RN-DASH-01 a RN-DASH-03
- Vistorias: ✅ RN-VIST-01 a RN-VIST-05
- Checklist: ✅ RN-CHECK-01 a RN-CHECK-05
- Fotos: ✅ RN-FOTO-01 a RN-FOTO-06
- Finalização: ✅ RN-FINAL-01 a RN-FINAL-05
- Aprovação: ✅ RN-APROV-01 a RN-APROV-04
- RTs: ✅ RN-RT-01 a RN-RT-05
- Atribuição: ✅ RN-ATRIB-01 a RN-ATRIB-04
- PSCIP: ✅ RN-PSCIP-01 a RN-PSCIP-02

---

### Tabelas Novas - Compliance/Legislação (4 tabelas)
🆕 **Novo módulo** com regras próprias em `REGRAS_NEGOCIO_COMPLEMENTO_COMPLIANCE.md`
🆕 **Funcionalidades planejadas** mas não totalmente implementadas
🆕 **Documentação complementar** disponível

**Cobertura de Regras:**
- Compliance: ✅ RN-COMP-01 a RN-COMP-06 (documentadas)
- **Status:** Regras documentadas, implementação em andamento

**Tabelas:**
1. `legislacoes` - Catálogo de legislações
2. `legislacao_versoes` - Histórico de versões
3. `checklist_item_legislacoes` - Vínculos N:N
4. `compliance_audit` - Auditoria específica

---

### Tabelas Novas - Unidades Organizacionais (2 tabelas)
🆕 **Novo módulo** sem regras de negócio específicas documentadas ainda
🆕 **Funcionalidades futuras** planejadas
⚠️ **Necessita documentação** de regras de negócio

**Cobertura de Regras:**
- **Nenhuma regra específica documentada**
- **Status:** Tabelas criadas, regras de negócio pendentes

**Tabelas:**
1. `unidades` - Estrutura organizacional
2. `unidade_responsaveis` - Responsáveis por unidade

**Recomendação:**
- Criar documento `REGRAS_NEGOCIO_UNIDADES.md`
- Documentar regras de negócio para gestão de unidades
- Definir relacionamento com vistorias e responsáveis técnicos

---

## 🎯 Conclusões

### O que já existia:
1. **8 tabelas** do módulo básico de vistorias
2. **Regras de negócio completas** e documentadas
3. **Funcionalidades implementadas** e testadas

### O que é novo:
1. **4 tabelas** de Compliance/Legislação (regras documentadas, implementação em andamento)
2. **2 tabelas** de Unidades Organizacionais (sem regras documentadas ainda)

### Próximos Passos Recomendados:
1. ✅ **Compliance/Legislação**: Completar implementação baseada nas regras já documentadas
2. ⚠️ **Unidades Organizacionais**: Documentar regras de negócio específicas
3. 📝 **Integração**: Definir como unidades se relacionam com vistorias e RTs
4. 🔄 **Atualização**: Atualizar `REGRAS_NEGOCIO.md` com regras de unidades quando documentadas

---

## 📚 Referências

- Regras de Negócio Básicas: `docs/codex/REGRAS_NEGOCIO.md`
- Regras de Compliance: `docs/codex/REGRAS_NEGOCIO_COMPLEMENTO_COMPLIANCE.md`
- Schema Completo: `database/schema.sql`
- DER Completo: `docs/codex/modelagem/DER.md`
- Dicionário de Dados: `docs/codex/modelagem/DICIONARIO_DADOS_COMPLETO.md`
- Compliance/Legislação: `docs/codex/COMPLIANCE_LEGISLACAO.md`
- Documentação Original: `docs/DOCUMENTACAO/` (SST_US_01 a SST_US_21)

