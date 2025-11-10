# Documento de Requisitos (DRQ) - Sistema de Auto Vistoria Digital CBMMT

## 1. Requisitos Funcionais (RF)

### 1.1 Autenticação e Autorização

- **RF001**: O sistema deve permitir autenticação de usuários através de email e senha
- **RF002**: O sistema deve gerar token JWT válido por 24 horas após autenticação bem-sucedida
- **RF003**: O sistema deve implementar rate limiting de 10 tentativas de login por 15 minutos por IP
- **RF004**: O sistema deve validar token JWT em todas as rotas protegidas
- **RF005**: O sistema deve redirecionar usuários não autenticados para página de login
- **RF006**: O sistema deve permitir logout seguro invalidando a sessão
- **RF007**: O sistema deve diferenciar permissões entre Administrador e Responsável Técnico

### 1.2 Dashboard

- **RF008**: O sistema deve exibir dashboard personalizado conforme perfil do usuário
- **RF009**: O sistema deve exibir estatísticas gerais para administradores
- **RF010**: O sistema deve exibir estatísticas pessoais para responsáveis técnicos
- **RF011**: O sistema deve filtrar vistorias por perfil (admin vê todas, RT vê apenas as suas)
- **RF012**: O sistema deve exibir processos PSCIP elegíveis para auto vistoria
- **RF013**: O sistema deve calcular estatísticas em tempo real

### 1.3 Gestão de Vistorias

- **RF014**: O sistema deve permitir criação de vistoria a partir de processo PSCIP elegível
- **RF015**: O sistema deve atribuir automaticamente vistoria ao RT do processo PSCIP
- **RF016**: O sistema deve definir status inicial da vistoria como "aguardando_responsavel"
- **RF017**: O sistema deve permitir administrador atribuir vistoria manualmente a RT ativo
- **RF018**: O sistema deve permitir RT iniciar vistoria atribuída
- **RF019**: O sistema deve gerar protocolo único automaticamente ao finalizar vistoria
- **RF020**: O sistema deve permitir RT finalizar vistoria apenas com checklist completo e mínimo de 3 fotos
- **RF021**: O sistema deve atualizar status da vistoria conforme fluxo de trabalho

### 1.4 Checklist

- **RF022**: O sistema deve carregar checklist baseado no tipo de ocupação da edificação
- **RF023**: O sistema deve permitir RT responder itens do checklist
- **RF024**: O sistema deve validar que todos os itens obrigatórios foram respondidos
- **RF025**: O sistema deve calcular progresso do checklist automaticamente
- **RF026**: O sistema deve permitir adicionar observações aos itens do checklist
- **RF027**: O sistema deve salvar progresso do checklist automaticamente

### 1.5 Gestão de Fotos

- **RF028**: O sistema deve permitir captura de fotos durante vistoria
- **RF029**: O sistema deve capturar coordenadas GPS automaticamente para cada foto
- **RF030**: O sistema deve validar que GPS está disponível antes de capturar foto
- **RF031**: O sistema deve limitar máximo de 10 fotos por vistoria
- **RF032**: O sistema deve aceitar apenas formatos JPEG e PNG
- **RF033**: O sistema deve validar tamanho máximo de 5MB por foto
- **RF034**: O sistema deve permitir adicionar descrição opcional às fotos
- **RF035**: O sistema deve permitir remover fotos antes de finalizar vistoria
- **RF036**: O sistema deve exigir mínimo de 3 fotos para finalizar vistoria

### 1.6 Aprovação de Vistorias

- **RF037**: O sistema deve permitir apenas administradores aprovar/reprovar vistorias
- **RF038**: O sistema deve exigir comentários obrigatórios ao reprovar vistoria
- **RF039**: O sistema deve registrar data e autor da aprovação/reprovação
- **RF040**: O sistema deve atualizar status da vistoria conforme decisão
- **RF041**: O sistema deve manter histórico completo de aprovações/reprovações
- **RF042**: O sistema deve permitir administrador visualizar checklist e fotos antes de aprovar

### 1.7 Gestão de Responsáveis Técnicos

- **RF043**: O sistema deve permitir administrador criar responsável técnico
- **RF044**: O sistema deve validar que CREA é único no sistema
- **RF045**: O sistema deve validar que email é único no sistema
- **RF046**: O sistema deve validar formato de email válido
- **RF047**: O sistema deve definir status inicial como "pendente" para novos RTs
- **RF048**: O sistema deve permitir administrador ativar/desativar RTs
- **RF049**: O sistema deve permitir apenas RTs ativos fazer login
- **RF050**: O sistema deve permitir administrador atualizar dados de RTs
- **RF051**: O sistema deve permitir administrador remover RTs

### 1.8 Processos PSCIP

- **RF052**: O sistema deve exibir lista de processos PSCIP aprovados
- **RF053**: O sistema deve filtrar processos elegíveis para auto vistoria
- **RF054**: O sistema deve exibir detalhes completos do processo PSCIP
- **RF055**: O sistema deve exibir tags de risco, status e norma técnica
- **RF056**: O sistema deve exibir grade de ações esperadas do RT
- **RF057**: O sistema deve permitir filtrar processos por risco, status e cidade

### 1.9 Relatórios

- **RF058**: O sistema deve permitir exportar relatórios em formato PDF
- **RF059**: O sistema deve permitir exportar relatórios em formato Excel
- **RF060**: O sistema deve aplicar filtros aos relatórios exportados
- **RF061**: O sistema deve gerar relatórios sob demanda

## 2. Requisitos Não Funcionais (RNF)

### 2.1 Desempenho

- **RNF001**: O sistema deve responder a 95% das requisições em menos de 500ms
- **RNF002**: O sistema deve suportar até 100 requisições por minuto por IP (rate limiting global)
- **RNF003**: O sistema deve processar upload de fotos em menos de 5 segundos
- **RNF004**: O sistema deve carregar dashboard em menos de 2 segundos
- **RNF005**: O sistema deve implementar paginação para listas com mais de 20 itens

### 2.2 Segurança

- **RNF006**: O sistema deve usar HTTPS em produção
- **RNF007**: O sistema deve implementar autenticação JWT com secret configurável
- **RNF008**: O sistema deve validar e sanitizar todos os inputs do usuário
- **RNF009**: O sistema deve implementar CORS configurável por origem
- **RNF010**: O sistema deve usar Helmet para headers de segurança HTTP
- **RNF011**: O sistema deve proteger contra ataques XSS e CSRF
- **RNF012**: O sistema deve criptografar dados sensíveis em trânsito
- **RNF013**: O sistema deve implementar rate limiting específico para login

### 2.3 Disponibilidade

- **RNF014**: O sistema deve ter disponibilidade de 99% durante horário comercial
- **RNF015**: O sistema deve implementar tratamento de erros robusto
- **RNF016**: O sistema deve exibir mensagens de erro amigáveis ao usuário
- **RNF017**: O sistema deve registrar logs de erros para análise

### 2.4 Usabilidade

- **RNF018**: O sistema deve seguir padrões de acessibilidade WCAG AA
- **RNF019**: O sistema deve ser responsivo para dispositivos móveis, tablets e desktops
- **RNF020**: O sistema deve fornecer feedback visual para todas as ações do usuário
- **RNF021**: O sistema deve exibir mensagens de sucesso/erro claras e objetivas
- **RNF022**: O sistema deve implementar loading states durante operações assíncronas

### 2.5 Manutenibilidade

- **RNF023**: O sistema deve seguir padrões de código TypeScript/React estabelecidos
- **RNF024**: O sistema deve ter cobertura de testes acima de 70%
- **RNF025**: O sistema deve ter documentação técnica completa
- **RNF026**: O sistema deve usar arquitetura em camadas (Controller -> Service -> Repository)

### 2.6 Escalabilidade

- **RNF027**: O sistema deve ser preparado para migração de dados em memória para banco de dados
- **RNF028**: O sistema deve suportar múltiplas instâncias do backend (stateless)
- **RNF029**: O sistema deve ser preparado para integração com sistemas externos

### 2.7 Compatibilidade

- **RNF030**: O sistema deve funcionar em navegadores modernos (Chrome, Firefox, Safari, Edge)
- **RNF031**: O sistema deve funcionar em dispositivos móveis iOS e Android
- **RNF032**: O sistema deve usar Node.js 18 ou superior

## 3. Requisitos de Interface

### 3.1 Padrões de UI

- **RI001**: O sistema deve seguir padrão Atomic Design para componentes
- **RI002**: O sistema deve usar Tailwind CSS para estilos utilitários
- **RI003**: O sistema deve implementar tema consistente em toda aplicação
- **RI004**: O sistema deve usar ícones da biblioteca Lucide React
- **RI005**: O sistema deve implementar componentes Angular Material Design quando aplicável

### 3.2 Navegabilidade

- **RI006**: O sistema deve implementar navegação clara e intuitiva
- **RI007**: O sistema deve exibir breadcrumbs em páginas aninhadas
- **RI008**: O sistema deve implementar menu de navegação responsivo
- **RI009**: O sistema deve permitir navegação por teclado (acessibilidade)

### 3.3 Responsividade

- **RI010**: O sistema deve adaptar layout para telas de 320px a 2560px
- **RI011**: O sistema deve otimizar imagens para diferentes densidades de tela
- **RI012**: O sistema deve usar breakpoints do Tailwind CSS

### 3.4 Acessibilidade

- **RI013**: O sistema deve seguir padrões WCAG AA
- **RI014**: O sistema deve fornecer labels descritivos para todos os campos
- **RI015**: O sistema deve implementar ARIA attributes apropriados
- **RI016**: O sistema deve suportar navegação por teclado
- **RI017**: O sistema deve ter contraste de cores adequado (mínimo 4.5:1)

## 4. Requisitos de Segurança

### 4.1 Autenticação e Autorização

- **RS001**: O sistema deve implementar autenticação JWT com expiração de 24 horas
- **RS002**: O sistema deve validar token em todas as rotas protegidas
- **RS003**: O sistema deve diferenciar permissões por role (admin, responsavel_tecnico)
- **RS004**: O sistema deve implementar middleware de autenticação reutilizável

### 4.2 Proteção de Dados

- **RS005**: O sistema deve proteger dados pessoais conforme LGPD
- **RS006**: O sistema deve criptografar dados sensíveis em trânsito (HTTPS)
- **RS007**: O sistema deve validar e sanitizar todos os inputs
- **RS008**: O sistema deve proteger contra SQL Injection (quando usar banco de dados)
- **RS009**: O sistema deve proteger contra XSS (Cross-Site Scripting)

### 4.3 Auditoria

- **RS010**: O sistema deve registrar logs de todas as ações críticas
- **RS011**: O sistema deve manter histórico de aprovações/reprovações
- **RS012**: O sistema deve registrar data e autor de alterações importantes

## 5. Requisitos de Performance

### 5.1 Tempo de Resposta

- **RP001**: O sistema deve responder a 95% das requisições em menos de 500ms
- **RP002**: O sistema deve carregar página inicial em menos de 2 segundos
- **RP003**: O sistema deve processar upload de fotos em menos de 5 segundos
- **RP004**: O sistema deve calcular estatísticas em menos de 1 segundo

### 5.2 Limites e Restrições

- **RP005**: O sistema deve limitar tamanho máximo de foto a 5MB
- **RP006**: O sistema deve limitar máximo de 10 fotos por vistoria
- **RP007**: O sistema deve limitar tamanho de requisição JSON a 10MB
- **RP008**: O sistema deve implementar paginação com máximo de 50 itens por página

## 6. Restrições e Dependências

### 6.1 Restrições Técnicas

- **RT001**: O sistema deve usar Node.js 18 ou superior
- **RT002**: O sistema deve usar React 18 ou superior
- **RT003**: O sistema deve funcionar apenas em ambientes com JavaScript habilitado
- **RT004**: O sistema requer câmera e GPS para funcionalidade completa de fotos

### 6.2 Dependências

- **RD001**: O sistema depende de integração futura com sistema PSCIP
- **RD002**: O sistema depende de serviços de geolocalização do navegador
- **RD003**: O sistema depende de permissões de câmera e localização do usuário
- **RD004**: O sistema requer conexão com internet para funcionamento completo

### 6.3 Restrições de Infraestrutura

- **RI001**: Backend deve rodar na porta 3001 (configurável via variável de ambiente)
- **RI002**: Frontend deve rodar na porta 5173 (configurável pelo Vite)
- **RI003**: Sistema requer variável de ambiente JWT_SECRET em produção
- **RI004**: Sistema requer variável de ambiente FRONTEND_URL para CORS

## 7. Requisitos de Integração

### 7.1 Integração com PSCIP (Futuro)

- **RINT001**: O sistema deve integrar com API do sistema PSCIP
- **RINT002**: O sistema deve sincronizar processos PSCIP aprovados
- **RINT003**: O sistema deve validar dados recebidos do sistema PSCIP
- **RINT004**: O sistema deve tratar erros de integração adequadamente

### 7.2 Integrações Futuras

- **RINT005**: O sistema deve integrar com Gov.br para autenticação (futuro)
- **RINT006**: O sistema deve integrar com assinatura digital ICP-Brasil (futuro)
- **RINT007**: O sistema deve integrar com serviços de notificação email/SMS (futuro)

## 8. Matriz de Rastreabilidade

| Requisito | Caso de Uso | Regra de Negócio | Prioridade |
|-----------|-------------|------------------|------------|
| RF001-RF007 | UC01 | RN-AUTH-01 a RN-AUTH-03 | Alta |
| RF008-RF013 | UC02 | RN-DASH-01 a RN-DASH-03 | Alta |
| RF014-RF021 | UC03, UC09 | RN-VIST-01 a RN-VIST-04, RN-ATRIB-01 a RN-ATRIB-04 | Alta |
| RF022-RF027 | UC04 | RN-CHECK-01 a RN-CHECK-04 | Alta |
| RF028-RF036 | UC05 | RN-FOTO-01 a RN-FOTO-05 | Alta |
| RF037-RF042 | UC07 | RN-APROV-01 a RN-APROV-04 | Alta |
| RF043-RF051 | UC08 | RN-RT-01 a RN-RT-04 | Alta |
| RF052-RF057 | UC02, UC03 | RN-DASH-03, RN-VIST-01 | Média |
| RF058-RF061 | UC10 | RN-REL-01 a RN-REL-04 | Média |

## 9. Referências

- Casos de Uso: `docs/codex/CASOS_DE_USO.md`
- Regras de Negócio: `docs/codex/REGRAS_NEGOCIO.md`
- Arquitetura: `docs/codex/ARQUITETURA.md`
- Segurança: `docs/codex/BACKEND_SEGURANCA.md`

