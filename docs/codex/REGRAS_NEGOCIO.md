# Regras de Negócio Consolidadas - Sistema de Auto Vistoria Digital CBMMT

Este documento consolida todas as regras de negócio do sistema, organizadas por módulo/funcionalidade. Para cada regra são apresentados: identificação, descrição, origem, prioridade, dependências e exceções.

## 1. Autenticação e Autorização

### RN-AUTH-01: Validação de Credenciais
- **Descrição**: Credenciais são validadas contra dados mockados (futuro: banco de dados)
- **Origem**: Código - `backend/src/services/AuthService.ts`
- **Prioridade**: Alta
- **Dependências**: Nenhuma
- **Exceções**: Nenhuma

### RN-AUTH-02: Validade do Token JWT
- **Descrição**: Token JWT tem validade de 24 horas após geração
- **Origem**: Código - `backend/src/services/AuthService.ts`
- **Prioridade**: Alta
- **Dependências**: RN-AUTH-01
- **Exceções**: Token pode ser renovado através de refresh token (futuro)

### RN-AUTH-03: Rate Limiting de Login
- **Descrição**: Sistema bloqueia tentativas de login após 10 tentativas falhadas em 15 minutos por IP
- **Origem**: Código - `backend/src/middlewares/auth.ts`
- **Prioridade**: Alta
- **Dependências**: Nenhuma
- **Exceções**: Bloqueio é temporário e expira após 15 minutos

### RN-AUTH-04: Validação de Senha (Futuro)
- **Descrição**: Senha deve ser validada com hash (implementação futura)
- **Origem**: Requisito de segurança
- **Prioridade**: Média
- **Dependências**: Migração para banco de dados
- **Exceções**: Nenhuma

## 2. Dashboard

### RN-DASH-01: Filtro de Vistorias por Perfil
- **Descrição**: Administrador vê todas as vistorias, Responsável Técnico vê apenas as suas
- **Origem**: Código - `backend/src/services/VistoriaService.ts`
- **Prioridade**: Alta
- **Dependências**: RN-AUTH-02
- **Exceções**: Nenhuma

### RN-DASH-02: Cálculo de Estatísticas
- **Descrição**: Estatísticas são calculadas em tempo real a cada requisição
- **Origem**: Código - `backend/src/services/VistoriaService.ts`
- **Prioridade**: Média
- **Dependências**: RN-DASH-01
- **Exceções**: Pode ser otimizado com cache (futuro)

### RN-DASH-03: Filtro de Processos PSCIP Elegíveis
- **Descrição**: Processos PSCIP elegíveis são filtrados automaticamente baseado em critérios de negócio
- **Origem**: Código - `backend/src/services/PscipService.ts`
- **Prioridade**: Alta
- **Dependências**: Nenhuma
- **Exceções**: Processos podem ser marcados manualmente como não elegíveis

## 3. Vistorias

### RN-VIST-01: Elegibilidade de Processos PSCIP
- **Descrição**: Apenas processos PSCIP elegíveis podem gerar vistorias
- **Origem**: Código - `backend/src/services/VistoriaService.ts`
- **Prioridade**: Alta
- **Dependências**: RN-DASH-03
- **Exceções**: Administrador pode criar vistoria manualmente (futuro)

### RN-VIST-02: Atribuição Automática ao RT
- **Descrição**: Vistoria é automaticamente atribuída ao RT do processo PSCIP ao ser criada
- **Origem**: Código - `backend/src/services/VistoriaService.ts`
- **Prioridade**: Alta
- **Dependências**: RN-VIST-01
- **Exceções**: Se RT não estiver ativo, vistoria fica sem atribuição

### RN-VIST-03: Checklist por Tipo de Ocupação
- **Descrição**: Checklist é carregado baseado no tipo de ocupação da edificação
- **Origem**: Código - `backend/src/services/ChecklistService.ts`
- **Prioridade**: Alta
- **Dependências**: Dados da edificação no processo PSCIP
- **Exceções**: Se tipo não encontrado, usa checklist padrão

### RN-VIST-04: Status Inicial da Vistoria
- **Descrição**: Status inicial da vistoria é sempre "aguardando_responsavel"
- **Origem**: Código - `backend/src/services/VistoriaService.ts`
- **Prioridade**: Alta
- **Dependências**: RN-VIST-01
- **Exceções**: Nenhuma

### RN-VIST-05: Transição de Status
- **Descrição**: Vistoria só pode transicionar entre status seguindo o fluxo definido:
  - `aguardando_responsavel` → `em_execucao` → `aguardando_aprovacao` → `aprovada`/`reprovada`
- **Origem**: Código - `backend/src/services/VistoriaService.ts`
- **Prioridade**: Alta
- **Dependências**: RN-VIST-04
- **Exceções**: Administrador pode alterar status manualmente (futuro)

## 4. Checklist

### RN-CHECK-01: Checklist Específico por Tipo
- **Descrição**: Checklist é específico por tipo de ocupação (comercial, industrial, residencial)
- **Origem**: Código - `backend/src/services/ChecklistService.ts`
- **Prioridade**: Alta
- **Dependências**: RN-VIST-03
- **Exceções**: Checklist padrão usado se tipo não encontrado

### RN-CHECK-02: Cálculo Automático de Progresso
- **Descrição**: Progresso do checklist é calculado automaticamente baseado em itens respondidos vs total
- **Origem**: Código - `backend/src/services/ChecklistService.ts`
- **Prioridade**: Alta
- **Dependências**: RN-CHECK-01
- **Exceções**: Itens não aplicáveis não contam no cálculo

### RN-CHECK-03: Validação de Itens Obrigatórios
- **Descrição**: Todas as questões obrigatórias devem ser respondidas antes de finalizar vistoria
- **Origem**: Código - `backend/src/services/ChecklistService.ts`
- **Prioridade**: Alta
- **Dependências**: RN-CHECK-01
- **Exceções**: Itens marcados como "não aplicável" são considerados respondidos

### RN-CHECK-04: Observações Opcionais
- **Descrição**: Observações são opcionais mas recomendadas para melhor documentação
- **Origem**: UX/Requisito
- **Prioridade**: Baixa
- **Dependências**: RN-CHECK-01
- **Exceções**: Nenhuma

### RN-CHECK-05: Salvamento Automático
- **Descrição**: Progresso do checklist é salvo automaticamente a cada alteração
- **Origem**: Código - `backend/src/services/ChecklistService.ts`
- **Prioridade**: Média
- **Dependências**: RN-CHECK-02
- **Exceções**: Em caso de erro, progresso pode ser perdido (futuro: implementar retry)

## 5. Fotos

### RN-FOTO-01: GPS Obrigatório
- **Descrição**: GPS é obrigatório para todas as fotos capturadas durante vistoria
- **Origem**: Código - `frontend/src/hooks/useGeolocation.ts`
- **Prioridade**: Alta
- **Dependências**: Permissão de localização do navegador
- **Exceções**: Foto pode ser capturada sem GPS com aviso ao usuário (não recomendado)

### RN-FOTO-02: Limite Máximo de Fotos
- **Descrição**: Máximo de 10 fotos por vistoria
- **Origem**: Código - `backend/src/services/VistoriaService.ts`
- **Prioridade**: Alta
- **Dependências**: Nenhuma
- **Exceções**: Administrador pode aumentar limite (futuro)

### RN-FOTO-03: Formatos Aceitos
- **Descrição**: Apenas formatos JPEG e PNG são aceitos para upload de fotos
- **Origem**: Código - `backend/src/services/VistoriaService.ts`
- **Prioridade**: Alta
- **Dependências**: Nenhuma
- **Exceções**: Nenhuma

### RN-FOTO-04: Tamanho Máximo por Foto
- **Descrição**: Tamanho máximo de 5MB por foto
- **Origem**: Código - `backend/src/middlewares/validation.ts`
- **Prioridade**: Alta
- **Dependências**: Nenhuma
- **Exceções**: Sistema pode comprimir automaticamente (futuro)

### RN-FOTO-05: Descrição Opcional
- **Descrição**: Descrição é opcional mas recomendada para melhor documentação
- **Origem**: UX/Requisito
- **Prioridade**: Baixa
- **Dependências**: RN-FOTO-01
- **Exceções**: Nenhuma

### RN-FOTO-06: Mínimo de Fotos para Finalizar
- **Descrição**: Pelo menos 3 fotos são obrigatórias para finalizar vistoria
- **Origem**: Código - `backend/src/services/VistoriaService.ts`
- **Prioridade**: Alta
- **Dependências**: RN-FOTO-02
- **Exceções**: Administrador pode aprovar com menos fotos (futuro)

## 6. Finalização de Vistoria

### RN-FINAL-01: Checklist Completo
- **Descrição**: Checklist deve estar 100% completo (todos os itens obrigatórios respondidos) para finalizar
- **Origem**: Código - `backend/src/services/VistoriaService.ts`
- **Prioridade**: Alta
- **Dependências**: RN-CHECK-03
- **Exceções**: Nenhuma

### RN-FINAL-02: Quantidade Mínima de Fotos
- **Descrição**: Pelo menos 3 fotos são obrigatórias para finalizar vistoria
- **Origem**: Código - `backend/src/services/VistoriaService.ts`
- **Prioridade**: Alta
- **Dependências**: RN-FOTO-06
- **Exceções**: Nenhuma

### RN-FINAL-03: Observações Gerais Opcionais
- **Descrição**: Observações gerais são opcionais mas recomendadas
- **Origem**: UX/Requisito
- **Prioridade**: Baixa
- **Dependências**: RN-FINAL-01, RN-FINAL-02
- **Exceções**: Nenhuma

### RN-FINAL-04: Geração Automática de Protocolo
- **Descrição**: Protocolo único é gerado automaticamente ao finalizar vistoria
- **Origem**: Código - `backend/src/services/VistoriaService.ts`
- **Prioridade**: Alta
- **Dependências**: RN-FINAL-01, RN-FINAL-02
- **Exceções**: Protocolo deve ser único no sistema

### RN-FINAL-05: Mudança de Status
- **Descrição**: Status muda automaticamente para "aguardando_aprovacao" ao finalizar
- **Origem**: Código - `backend/src/services/VistoriaService.ts`
- **Prioridade**: Alta
- **Dependências**: RN-FINAL-01, RN-FINAL-02, RN-FINAL-04
- **Exceções**: Nenhuma

## 7. Aprovação de Vistorias

### RN-APROV-01: Permissão de Aprovação
- **Descrição**: Apenas administradores podem aprovar/reprovar vistorias
- **Origem**: Código - `backend/src/middlewares/auth.ts`
- **Prioridade**: Alta
- **Dependências**: RN-AUTH-02
- **Exceções**: Nenhuma

### RN-APROV-02: Justificativa de Reprovação
- **Descrição**: Reprovação deve incluir comentários obrigatórios explicando o motivo
- **Origem**: Código - `backend/src/services/VistoriaService.ts`
- **Prioridade**: Alta
- **Dependências**: RN-APROV-01
- **Exceções**: Aprovação não requer comentários

### RN-APROV-03: Aprovação Definitiva
- **Descrição**: Aprovação é definitiva e não pode ser revertida (exceto por administrador)
- **Origem**: Regra de negócio
- **Prioridade**: Alta
- **Dependências**: RN-APROV-01
- **Exceções**: Administrador pode reprovar vistoria aprovada (futuro)

### RN-APROV-04: Auditoria de Decisões
- **Descrição**: Todas as decisões de aprovação/reprovação são auditadas com data, autor e comentários
- **Origem**: Código - `backend/src/services/VistoriaService.ts`
- **Prioridade**: Alta
- **Dependências**: RN-APROV-01
- **Exceções**: Nenhuma

## 8. Responsáveis Técnicos

### RN-RT-01: CREA Obrigatório e Único
- **Descrição**: CREA é obrigatório e deve ser único no sistema
- **Origem**: Código - `backend/src/services/ResponsavelTecnicoService.ts`
- **Prioridade**: Alta
- **Dependências**: Nenhuma
- **Exceções**: Nenhuma

### RN-RT-02: Email Válido e Único
- **Descrição**: Email deve ser válido e único no sistema
- **Origem**: Código - `backend/src/services/ResponsavelTecnicoService.ts`
- **Prioridade**: Alta
- **Dependências**: Nenhuma
- **Exceções**: Nenhuma

### RN-RT-03: Status Inicial Pendente
- **Descrição**: Status inicial de novo RT é sempre "pendente"
- **Origem**: Código - `backend/src/services/ResponsavelTecnicoService.ts`
- **Prioridade**: Alta
- **Dependências**: RN-RT-01, RN-RT-02
- **Exceções**: Administrador pode criar RT já ativo (futuro)

### RN-RT-04: Login Apenas para Ativos
- **Descrição**: Apenas RTs com status "ativo" podem fazer login no sistema
- **Origem**: Código - `backend/src/services/AuthService.ts`
- **Prioridade**: Alta
- **Dependências**: RN-RT-03
- **Exceções**: Administrador sempre pode fazer login

### RN-RT-05: Ativação/Desativação
- **Descrição**: Apenas administradores podem ativar/desativar RTs
- **Origem**: Código - `backend/src/services/ResponsavelTecnicoService.ts`
- **Prioridade**: Alta
- **Dependências**: RN-APROV-01
- **Exceções**: Nenhuma

## 9. Atribuição de Vistorias

### RN-ATRIB-01: Permissão de Atribuição
- **Descrição**: Apenas administradores podem atribuir vistorias a responsáveis técnicos
- **Origem**: Código - `backend/src/services/VistoriaService.ts`
- **Prioridade**: Alta
- **Dependências**: RN-APROV-01
- **Exceções**: Vistoria pode ser atribuída automaticamente ao criar

### RN-ATRIB-02: RT Deve Estar Ativo
- **Descrição**: RT deve estar ativo para receber atribuição de vistoria
- **Origem**: Código - `backend/src/services/VistoriaService.ts`
- **Prioridade**: Alta
- **Dependências**: RN-RT-04, RN-ATRIB-01
- **Exceções**: Nenhuma

### RN-ATRIB-03: Status da Vistoria
- **Descrição**: Vistoria deve estar em status "aguardando_responsavel" para ser atribuída
- **Origem**: Código - `backend/src/services/VistoriaService.ts`
- **Prioridade**: Alta
- **Dependências**: RN-VIST-04, RN-ATRIB-01
- **Exceções**: Administrador pode reatribuir vistoria em execução (futuro)

### RN-ATRIB-04: Registro de Data de Atribuição
- **Descrição**: Data de atribuição é registrada automaticamente ao atribuir vistoria
- **Origem**: Código - `backend/src/services/VistoriaService.ts`
- **Prioridade**: Média
- **Dependências**: RN-ATRIB-01
- **Exceções**: Nenhuma

## 10. Relatórios

### RN-REL-01: Autenticação Obrigatória
- **Descrição**: Apenas usuários autenticados podem exportar relatórios
- **Origem**: Código - `backend/src/middlewares/auth.ts`
- **Prioridade**: Alta
- **Dependências**: RN-AUTH-02
- **Exceções**: Nenhuma

### RN-REL-02: Formatos Suportados
- **Descrição**: Formatos suportados para exportação: PDF e Excel
- **Origem**: Requisito
- **Prioridade**: Média
- **Dependências**: RN-REL-01
- **Exceções**: Outros formatos podem ser adicionados (futuro)

### RN-REL-03: Aplicação de Filtros
- **Descrição**: Relatórios incluem apenas dados filtrados conforme critérios do usuário
- **Origem**: Requisito
- **Prioridade**: Média
- **Dependências**: RN-REL-01
- **Exceções**: Nenhuma

### RN-REL-04: Geração Sob Demanda
- **Descrição**: Arquivo de relatório é gerado sob demanda a cada requisição
- **Origem**: Requisito
- **Prioridade**: Média
- **Dependências**: RN-REL-01
- **Exceções**: Relatórios podem ser agendados (futuro)

## 11. Processos PSCIP

### RN-PSCIP-01: Elegibilidade Automática
- **Descrição**: Processos PSCIP são marcados como elegíveis automaticamente baseado em critérios de negócio
- **Origem**: Código - `backend/src/services/PscipService.ts`
- **Prioridade**: Alta
- **Dependências**: Dados do processo PSCIP
- **Exceções**: Administrador pode marcar manualmente (futuro)

### RN-PSCIP-02: Filtros Disponíveis
- **Descrição**: Processos podem ser filtrados por risco, status, cidade e norma técnica
- **Origem**: Código - `backend/src/services/PscipService.ts`
- **Prioridade**: Média
- **Dependências**: RN-PSCIP-01
- **Exceções**: Nenhuma

## 12. Validações Gerais

### RN-VAL-01: Validação de Inputs
- **Descrição**: Todos os inputs do usuário devem ser validados e sanitizados
- **Origem**: Código - `backend/src/middlewares/validation.ts`
- **Prioridade**: Alta
- **Dependências**: Nenhuma
- **Exceções**: Nenhuma

### RN-VAL-02: Mensagens de Erro
- **Descrição**: Mensagens de erro devem ser claras e orientar o usuário
- **Origem**: UX/Requisito
- **Prioridade**: Média
- **Dependências**: RN-VAL-01
- **Exceções**: Nenhuma

## 13. Referências

- Casos de Uso: `docs/codex/CASOS_DE_USO.md`
- Requisitos: `docs/codex/REQUISITOS.md`
- Arquitetura: `docs/codex/ARQUITETURA.md`

