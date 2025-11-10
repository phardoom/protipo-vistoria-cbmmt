# Sistema de Compliance e Legislação

Este documento descreve o sistema de Compliance/Legislação que rastreia legislações/normativas vinculadas aos itens do checklist, com histórico de versões e rastreabilidade completa.

## Objetivos

- Catálogo de legislações aplicáveis (leis, normas técnicas, portarias etc.)
- Versões com conteúdo e alterações
- Vínculo N:N legislação ↔ item do checklist (com versão e referência textual – artigo/parágrafo)
- Auditoria e rastreabilidade de todas as ações
- Validações automáticas de compliance nas vistorias

## Modelagem de Dados (resumo)

- Tabela `legislacoes`: metadados + status/versão atual
- Tabela `legislacao_versoes`: histórico de versões por legislação
- Tabela `checklist_item_legislacoes`: vínculos N:N com versão aplicável e referência (artigo/parágrafo)
- Tabela `compliance_audit`: logs de criação/atualização/vínculo/validação

Ver complemento ao dicionário: `docs/codex/modelagem/DICIONARIO_DADOS_COMPLEMENTO_COMPLIANCE.md`

## Fluxos Principais

1. Criar legislação (Super Admin)
2. Criar nova versão de legislação (Super Admin)
3. Vincular legislação a item do checklist (Super Admin)
4. Validar vistoria: verifica vigência e conformidade dos itens em relação às legislações aplicáveis na data
5. Gerar relatório de compliance por vistoria

## Regras de Negócio (resumo)

- Apenas `super_admin` pode criar/atualizar/revogar legislações e gerenciar vínculos
- Validação considera vigência/ revogação e versão aplicável
- Toda ação relevante é registrada em `compliance_audit`

## Endpoints

- `GET /api/legislacoes` – listar (com `?vigentes=true`)
- `POST /api/legislacoes` – criar (super_admin)
- `PUT /api/legislacoes/:id` – atualizar (super_admin)
- `POST /api/legislacoes/:id/versoes` – criar nova versão (super_admin)
- `GET /api/legislacoes/:id/versoes` – histórico de versões
- `POST /api/legislacoes/:id/vincular-item` – vincular item (super_admin)
- `DELETE /api/legislacoes/:id/desvincular-item/:itemId` – desvincular item (super_admin)
- `POST /api/legislacoes/:id/revogar` – revogar legislação (super_admin)

- `GET /api/compliance/audit` – logs de auditoria (super_admin)
- `GET /api/compliance/relatorio/:vistoriaId` – relatório por vistoria (super_admin)
- `POST /api/compliance/validar-vistoria/:id` – valida vistoria
- `GET /api/compliance/validar-legislacao/:id` – valida vigência de legislação

## Frontend

- Página `GestaoLegislacoesPage` (super_admin)
  - lista, cria e gerencia versões
  - (opcional) vínculos de itens por ID
- Página `ComplianceAuditPage` (super_admin)
  - lista auditoria, gera relatório e valida legislações
- Componentes: `LegislacaoCard`, `LegislacaoVersaoHistory`, `ComplianceBadge`, `ChecklistItemCompliance`
- Checklist exibe legislações vinculadas em cada item

## Observações

- Este módulo está implementado sobre repositórios em memória; preparar migração para banco de dados em próxima fase.
- Verificar encoding dos documentos existentes; foi criado um complemento ao dicionário para evitar conflitos de caracteres.

