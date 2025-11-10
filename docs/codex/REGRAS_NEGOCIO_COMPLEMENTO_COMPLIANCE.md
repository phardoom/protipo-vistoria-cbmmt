 # Complemento – Regras de Negócio (Compliance/Legislação)

 ## RN-COMP-01: Gestão por Super Admin
 - Apenas usuários com role `super_admin` podem criar/editar/revogar legislações e gerenciar vínculos com itens do checklist.

 ## RN-COMP-02: Vigência
 - Uma legislação é considerada vigente quando `ativo = true`, `data_vigencia <= data_referencia` e `data_revogacao` não definida ou posterior à `data_referencia`.

 ## RN-COMP-03: Versão Aplicável
 - O vínculo registro em `checklist_item_legislacoes.versao_aplicavel` é comparado com `legislacoes.versao_atual` para alertas de atualização.

 ## RN-COMP-04: Validação de Checklist
 - Para itens obrigatórios com legislação vigente, conformidade do item não pode ser `nao`.

 ## RN-COMP-05: Auditoria
 - Toda criação/atualização/versão/vínculo/desvínculo/validação deve gerar um registro em `compliance_audit` com `tabela_origem`, `registro_id`, `usuario_id`, `tipo_acao` e `timestamp`.

 ## RN-COMP-06: Relatórios
 - Relatório de compliance por vistoria deve listar legislações aplicáveis, erros e avisos, além de contagem de itens conformes/não conformes.

