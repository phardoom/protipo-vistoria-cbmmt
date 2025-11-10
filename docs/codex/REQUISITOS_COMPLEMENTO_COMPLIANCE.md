 # Complemento de Requisitos – Compliance/Legislação

 ## Requisitos Funcionais

 - RF200: O sistema deve permitir a criação/edição de legislações (apenas Super Admin)
 - RF201: O sistema deve manter histórico de versões de cada legislação
 - RF202: O sistema deve vincular legislações a itens do checklist (N:N) com versão aplicável e referência textual
 - RF203: O sistema deve validar vistorias contra legislações vigentes na data da vistoria
 - RF204: O sistema deve exibir legislações vinculadas em cada item do checklist
 - RF205: O sistema deve gerar relatório de compliance por vistoria
 - RF206: O sistema deve listar logs de auditoria de compliance (apenas Super Admin)

 ## Requisitos de Segurança

 - RS200: Apenas usuários com role `super_admin` podem criar/atualizar/revogar legislações e gerenciar vínculos
 - RS201: Todas as ações relevantes de compliance devem ser registradas em `compliance_audit`
