# Casos de Uso - Sistema de Auto Vistoria Digital CBMMT

## Visão Geral

Este documento apresenta os casos de uso principais do Sistema de Auto Vistoria Digital, detalhando os fluxos de interação entre atores e o sistema para cada funcionalidade crítica.

## Atores do Sistema

### Atores Principais
- **Administrador**: Usuário com permissões administrativas completas
- **Responsável Técnico (RT)**: Profissional habilitado para executar vistorias

### Atores Secundários
- **Sistema**: Componentes automatizados do sistema
- **Processo PSCIP**: Sistema externo de processos aprovados

## Casos de Uso Detalhados

## UC01: Autenticação de Usuário

### Informações Básicas
- **ID**: UC01
- **Nome**: Autenticação de Usuário
- **Atores**: Usuário (Administrador ou RT)
- **Descrição**: Processo de login e autenticação no sistema

### Pré-condições
- Sistema está operacional
- Usuário possui credenciais válidas
- Navegador suporta JavaScript

### Fluxo Principal
1. Usuário acessa a página de login
2. Sistema exibe formulário de autenticação
3. Usuário insere email e senha
4. Sistema valida credenciais
5. Sistema gera token JWT
6. Sistema redireciona para dashboard
7. Sistema exibe dashboard conforme perfil do usuário

### Fluxos Alternativos

#### FA01.1: Credenciais Inválidas
1. Usuário insere credenciais incorretas
2. Sistema exibe mensagem de erro
3. Sistema mantém formulário preenchido
4. Usuário pode tentar novamente

#### FA01.2: Rate Limit Excedido
1. Usuário excede limite de tentativas de login
2. Sistema bloqueia tentativas por 15 minutos
3. Sistema exibe mensagem de bloqueio temporário

#### FA01.3: Token Expirado
1. Usuário com sessão expirada tenta acessar área protegida
2. Sistema redireciona para login
3. Sistema exibe mensagem de sessão expirada

### Pós-condições
- Usuário autenticado com sucesso
- Token JWT válido armazenado
- Dashboard carregado conforme perfil
- Sessão ativa por 24 horas

### Regras de Negócio Aplicáveis
- RN-AUTH-01: Credenciais são validadas contra dados mockados
- RN-AUTH-02: Token JWT tem validade de 24 horas
- RN-AUTH-03: Rate limiting de 10 tentativas por 15 minutos

---

## UC02: Visualizar Dashboard

### Informações Básicas
- **ID**: UC02
- **Nome**: Visualizar Dashboard
- **Atores**: Usuário autenticado (Administrador ou RT)
- **Descrição**: Exibição do painel principal com informações relevantes

### Pré-condições
- Usuário está autenticado
- Token JWT válido
- Sistema operacional

### Fluxo Principal

#### Para Administrador
1. Sistema carrega estatísticas gerais
2. Sistema exibe lista de responsáveis técnicos ativos
3. Sistema exibe todas as vistorias recentes
4. Sistema exibe processos PSCIP elegíveis
5. Sistema exibe ações administrativas disponíveis

#### Para Responsável Técnico
1. Sistema carrega estatísticas pessoais
2. Sistema exibe vistorias atribuídas ao RT
3. Sistema exibe processos PSCIP elegíveis para auto vistoria
4. Sistema exibe ações disponíveis para RT

### Fluxos Alternativos

#### FA02.1: Nenhuma Vistoria Encontrada
1. Sistema não encontra vistorias para exibir
2. Sistema exibe mensagem informativa
3. Sistema sugere próximas ações

#### FA02.2: Erro ao Carregar Dados
1. Sistema falha ao carregar dados do dashboard
2. Sistema exibe mensagem de erro
3. Sistema oferece opção de recarregar

### Pós-condições
- Dashboard carregado com dados atualizados
- Usuário pode navegar para outras funcionalidades
- Informações refletem estado atual do sistema

### Regras de Negócio Aplicáveis
- RN-DASH-01: Admin vê todas as vistorias, RT vê apenas as suas
- RN-DASH-02: Estatísticas são calculadas em tempo real
- RN-DASH-03: Processos PSCIP elegíveis são filtrados automaticamente

---

## UC03: Iniciar Auto Vistoria a partir de Processo PSCIP

### Informações Básicas
- **ID**: UC03
- **Nome**: Iniciar Auto Vistoria a partir de Processo PSCIP
- **Atores**: Responsável Técnico
- **Descrição**: Criação de vistoria baseada em processo PSCIP aprovado

### Pré-condições
- RT está autenticado
- Processo PSCIP está elegível para auto vistoria
- RT tem permissão para executar vistorias

### Fluxo Principal
1. RT visualiza lista de processos PSCIP elegíveis
2. RT seleciona processo específico
3. Sistema valida elegibilidade do processo
4. Sistema cria nova vistoria automaticamente
5. Sistema carrega checklist baseado no tipo de ocupação
6. Sistema atribui vistoria ao RT
7. Sistema redireciona para página do checklist
8. RT pode iniciar preenchimento do checklist

### Fluxos Alternativos

#### FA03.1: Processo Não Elegível
1. RT tenta iniciar vistoria em processo não elegível
2. Sistema exibe mensagem de erro
3. Sistema mantém lista de processos elegíveis

#### FA03.2: Erro na Criação da Vistoria
1. Sistema falha ao criar vistoria
2. Sistema exibe mensagem de erro
3. Sistema registra erro para análise
4. RT pode tentar novamente

### Pós-condições
- Vistoria criada com status "aguardando_responsavel"
- Checklist carregado e disponível
- RT pode executar vistoria
- Processo PSCIP vinculado à vistoria

### Regras de Negócio Aplicáveis
- RN-VIST-01: Apenas processos PSCIP elegíveis podem gerar vistorias
- RN-VIST-02: Vistoria é automaticamente atribuída ao RT do processo
- RN-VIST-03: Checklist é carregado baseado no tipo de ocupação
- RN-VIST-04: Status inicial é sempre "aguardando_responsavel"

---

## UC04: Executar Checklist de Vistoria

### Informações Básicas
- **ID**: UC04
- **Nome**: Executar Checklist de Vistoria
- **Atores**: Responsável Técnico
- **Descrição**: Preenchimento do checklist de vistoria com validações

### Pré-condições
- RT está autenticado
- Vistoria existe e está atribuída ao RT
- Vistoria está em status "aguardando_responsavel" ou "em_execucao"

### Fluxo Principal
1. RT acessa página do checklist
2. Sistema carrega itens do checklist baseado no tipo de ocupação
3. Sistema exibe respostas já preenchidas (se houver)
4. RT preenche itens obrigatórios
5. RT adiciona observações (opcional)
6. Sistema valida respostas em tempo real
7. Sistema calcula progresso automaticamente
8. RT salva progresso
9. Sistema atualiza status da vistoria

### Fluxos Alternativos

#### FA04.1: Item Obrigatório Não Preenchido
1. RT tenta salvar sem preencher item obrigatório
2. Sistema exibe mensagem de validação
3. Sistema destaca campo obrigatório
4. RT deve preencher antes de continuar

#### FA04.2: Perda de Conexão
1. Conexão é perdida durante preenchimento
2. Sistema detecta perda de conexão
3. Sistema salva automaticamente progresso local
4. Sistema oferece opção de sincronizar quando conexão retornar

#### FA04.3: Checklist Já Completo
1. RT acessa checklist já 100% completo
2. Sistema exibe checklist em modo somente leitura
3. Sistema oferece opção de editar se necessário

### Pós-condições
- Checklist atualizado com novas respostas
- Progresso calculado e atualizado
- Vistoria pode avançar para próxima etapa
- Dados salvos permanentemente

### Regras de Negócio Aplicáveis
- RN-CHECK-01: Checklist é específico por tipo de ocupação
- RN-CHECK-02: Progresso é calculado automaticamente
- RN-CHECK-03: Todas as questões obrigatórias devem ser respondidas
- RN-CHECK-04: Observações são opcionais mas recomendadas

---

## UC05: Capturar Fotos com Geolocalização

### Informações Básicas
- **ID**: UC05
- **Nome**: Capturar Fotos com Geolocalização
- **Atores**: Responsável Técnico
- **Descrição**: Captura e anexo de fotos georreferenciadas durante vistoria

### Pré-condições
- RT está autenticado
- Vistoria está em execução
- Dispositivo tem câmera e GPS disponíveis
- Permissões de câmera e localização concedidas

### Fluxo Principal
1. RT solicita captura de foto
2. Sistema solicita permissão de câmera
3. Sistema solicita permissão de localização GPS
4. Sistema obtém coordenadas GPS atuais
5. RT captura foto
6. Sistema processa imagem e metadados
7. Sistema anexa foto à vistoria
8. Sistema exibe foto na galeria
9. RT pode adicionar descrição (opcional)

### Fluxos Alternativos

#### FA05.1: Permissão de Câmera Negada
1. RT nega permissão de câmera
2. Sistema exibe mensagem explicativa
3. Sistema oferece instruções para habilitar permissão
4. RT deve conceder permissão para continuar

#### FA05.2: GPS Indisponível
1. Sistema não consegue obter coordenadas GPS
2. Sistema exibe aviso sobre GPS indisponível
3. Sistema permite captura sem GPS (com aviso)
4. RT pode tentar novamente em local com melhor sinal

#### FA05.3: Limite de Fotos Excedido
1. RT tenta adicionar mais de 10 fotos
2. Sistema exibe mensagem de limite atingido
3. Sistema oferece opção de remover foto existente
4. RT deve remover foto antes de adicionar nova

#### FA05.4: Erro no Upload
1. Sistema falha ao fazer upload da foto
2. Sistema exibe mensagem de erro
3. Sistema mantém foto localmente
4. RT pode tentar upload novamente

### Pós-condições
- Foto capturada e anexada à vistoria
- Coordenadas GPS registradas
- Foto disponível na galeria da vistoria
- Metadados salvos (timestamp, localização, descrição)

### Regras de Negócio Aplicáveis
- RN-FOTO-01: GPS é obrigatório para todas as fotos
- RN-FOTO-02: Máximo de 10 fotos por vistoria
- RN-FOTO-03: Formato aceito: JPEG, PNG
- RN-FOTO-04: Tamanho máximo: 5MB por foto
- RN-FOTO-05: Descrição é opcional mas recomendada

---

## UC06: Finalizar Vistoria

### Informações Básicas
- **ID**: UC06
- **Nome**: Finalizar Vistoria
- **Atores**: Responsável Técnico
- **Descrição**: Finalização da vistoria e envio para aprovação

### Pré-condições
- RT está autenticado
- Vistoria está atribuída ao RT
- Checklist está 100% completo
- Pelo menos 3 fotos foram capturadas
- Vistoria está em status "em_execucao"

### Fluxo Principal
1. RT acessa página de finalização
2. Sistema valida completude do checklist
3. Sistema valida quantidade mínima de fotos
4. Sistema exibe resumo da vistoria
5. RT adiciona observações gerais (opcional)
6. RT confirma finalização
7. Sistema gera protocolo automaticamente
8. Sistema atualiza status para "aguardando_aprovacao"
9. Sistema notifica administradores
10. Sistema exibe confirmação de finalização

### Fluxos Alternativos

#### FA06.1: Checklist Incompleto
1. RT tenta finalizar com checklist incompleto
2. Sistema exibe lista de itens pendentes
3. Sistema redireciona para checklist
4. RT deve completar todos os itens obrigatórios

#### FA06.2: Fotos Insuficientes
1. RT tenta finalizar com menos de 3 fotos
2. Sistema exibe mensagem sobre quantidade mínima
3. Sistema oferece opção de capturar mais fotos
4. RT deve capturar fotos adicionais

#### FA06.3: Erro na Geração do Protocolo
1. Sistema falha ao gerar protocolo
2. Sistema exibe mensagem de erro
3. Sistema registra erro para análise
4. RT pode tentar finalizar novamente

### Pós-condições
- Vistoria finalizada e enviada para aprovação
- Protocolo gerado e associado à vistoria
- Status atualizado para "aguardando_aprovacao"
- Administradores notificados sobre nova vistoria

### Regras de Negócio Aplicáveis
- RN-FINAL-01: Checklist deve estar 100% completo
- RN-FINAL-02: Pelo menos 3 fotos são obrigatórias
- RN-FINAL-03: Observações gerais são opcionais
- RN-FINAL-04: Protocolo é gerado automaticamente
- RN-FINAL-05: Status muda para "aguardando_aprovacao"

---

## UC07: Aprovar/Reprovar Vistoria

### Informações Básicas
- **ID**: UC07
- **Nome**: Aprovar/Reprovar Vistoria
- **Atores**: Administrador
- **Descrição**: Aprovação ou reprovação de vistoria finalizada

### Pré-condições
- Administrador está autenticado
- Vistoria está em status "aguardando_aprovacao"
- Administrador tem permissões de aprovação

### Fluxo Principal
1. Administrador visualiza lista de vistorias pendentes
2. Administrador seleciona vistoria específica
3. Sistema exibe dados completos da vistoria
4. Sistema exibe checklist preenchido
5. Sistema exibe galeria de fotos
6. Administrador analisa evidências
7. Administrador decide aprovar ou reprovar
8. Sistema solicita comentários (obrigatório para reprovação)
9. Sistema atualiza status da vistoria
10. Sistema registra decisão e comentários
11. Sistema notifica RT sobre decisão

### Fluxos Alternativos

#### FA07.1: Reprovação com Correções
1. Administrador reprova vistoria
2. Sistema solicita comentários detalhados
3. Sistema atualiza status para "reprovada"
4. Sistema permite RT corrigir e reenviar
5. RT pode fazer correções e finalizar novamente

#### FA07.2: Aprovação Condicional
1. Administrador aprova com observações
2. Sistema permite adicionar comentários
3. Sistema atualiza status para "aprovada"
4. Sistema registra comentários adicionais

#### FA07.3: Vistoria Não Encontrada
1. Administrador tenta acessar vistoria inexistente
2. Sistema exibe mensagem de erro 404
3. Sistema redireciona para lista de vistorias

### Pós-condições
- Vistoria aprovada ou reprovada
- Status atualizado conforme decisão
- Comentários registrados no histórico
- RT notificado sobre decisão
- Auditoria completa da ação

### Regras de Negócio Aplicáveis
- RN-APROV-01: Apenas administradores podem aprovar/reprovar
- RN-APROV-02: Reprovação deve incluir justificativa
- RN-APROV-03: Aprovação é definitiva
- RN-APROV-04: Todas as decisões são auditadas

---

## UC08: Gerenciar Responsáveis Técnicos

### Informações Básicas
- **ID**: UC08
- **Nome**: Gerenciar Responsáveis Técnicos
- **Atores**: Administrador
- **Descrição**: Criação, atualização e gerenciamento de RTs

### Pré-condições
- Administrador está autenticado
- Administrador tem permissões de gestão de usuários

### Fluxo Principal
1. Administrador acessa página de gestão de RTs
2. Sistema exibe lista de todos os RTs
3. Administrador pode criar novo RT
4. Sistema exibe formulário de criação
5. Administrador preenche dados do RT
6. Sistema valida dados (CREA único, email único)
7. Sistema cria RT com status "pendente"
8. Sistema exibe confirmação de criação
9. Administrador pode ativar/desativar RTs existentes
10. Sistema atualiza status conforme ação

### Fluxos Alternativos

#### FA08.1: CREA Duplicado
1. Administrador tenta criar RT com CREA existente
2. Sistema exibe mensagem de erro
3. Sistema destaca campo CREA
4. Administrador deve usar CREA único

#### FA08.2: Email Duplicado
1. Administrador tenta criar RT com email existente
2. Sistema exibe mensagem de erro
3. Sistema destaca campo email
4. Administrador deve usar email único

#### FA08.3: Dados Inválidos
1. Administrador preenche dados inválidos
2. Sistema exibe mensagens de validação
3. Sistema destaca campos com erro
4. Administrador deve corrigir dados

### Pós-condições
- RT criado ou atualizado
- Status refletido na lista
- RT pode fazer login (se ativo)
- Dados validados e salvos

### Regras de Negócio Aplicáveis
- RN-RT-01: CREA é obrigatório e único
- RN-RT-02: Email deve ser válido e único
- RN-RT-03: Status inicial é sempre "pendente"
- RN-RT-04: Apenas RTs ativos podem fazer login

---

## UC09: Atribuir Vistoria a RT

### Informações Básicas
- **ID**: UC09
- **Nome**: Atribuir Vistoria a RT
- **Atores**: Administrador
- **Descrição**: Atribuição manual de vistoria a responsável técnico específico

### Pré-condições
- Administrador está autenticado
- Vistoria existe e está em status "aguardando_responsavel"
- RTs ativos estão disponíveis

### Fluxo Principal
1. Administrador visualiza vistorias não atribuídas
2. Administrador seleciona vistoria específica
3. Sistema exibe detalhes da vistoria
4. Sistema exibe lista de RTs ativos
5. Administrador seleciona RT para atribuição
6. Sistema confirma atribuição
7. Sistema atualiza vistoria com RT selecionado
8. Sistema registra data de atribuição
9. Sistema notifica RT sobre nova atribuição
10. Sistema exibe confirmação de atribuição

### Fluxos Alternativos

#### FA09.1: RT Não Disponível
1. Administrador tenta atribuir a RT inativo
2. Sistema exibe mensagem de erro
3. Sistema atualiza lista apenas com RTs ativos
4. Administrador deve selecionar RT ativo

#### FA09.2: Vistoria Já Atribuída
1. Administrador tenta atribuir vistoria já atribuída
2. Sistema exibe mensagem informativa
3. Sistema oferece opção de reatribuir
4. Administrador pode confirmar reatribuição

### Pós-condições
- Vistoria atribuída ao RT selecionado
- Data de atribuição registrada
- RT notificado sobre nova atribuição
- Vistoria aparece no dashboard do RT

### Regras de Negócio Aplicáveis
- RN-ATRIB-01: Apenas administradores podem atribuir vistorias
- RN-ATRIB-02: RT deve estar ativo para receber atribuição
- RN-ATRIB-03: Vistoria deve estar em status "aguardando_responsavel"
- RN-ATRIB-04: Data de atribuição é registrada automaticamente

---

## UC10: Exportar Relatórios

### Informações Básicas
- **ID**: UC10
- **Nome**: Exportar Relatórios
- **Atores**: Usuário autenticado (Administrador ou RT)
- **Descrição**: Geração e exportação de relatórios em diferentes formatos

### Pré-condições
- Usuário está autenticado
- Sistema está operacional
- Dados estão disponíveis para exportação

### Fluxo Principal
1. Usuário acessa página de relatórios
2. Sistema exibe opções de filtros
3. Usuário define critérios de filtro
4. Usuário seleciona formato de exportação (PDF/Excel)
5. Sistema processa dados conforme filtros
6. Sistema gera arquivo de relatório
7. Sistema disponibiliza download
8. Usuário baixa arquivo gerado

### Fluxos Alternativos

#### FA10.1: Nenhum Dado Encontrado
1. Filtros aplicados não retornam dados
2. Sistema exibe mensagem informativa
3. Sistema sugere ajustar filtros
4. Usuário pode modificar critérios

#### FA10.2: Erro na Geração
1. Sistema falha ao gerar relatório
2. Sistema exibe mensagem de erro
3. Sistema registra erro para análise
4. Usuário pode tentar novamente

#### FA10.3: Arquivo Muito Grande
1. Relatório gerado excede limite de tamanho
2. Sistema exibe aviso sobre tamanho
3. Sistema sugere aplicar filtros mais restritivos
4. Usuário deve ajustar critérios

### Pós-condições
- Relatório gerado no formato solicitado
- Arquivo disponível para download
- Dados filtrados conforme critérios
- Exportação registrada no log

### Regras de Negócio Aplicáveis
- RN-REL-01: Apenas usuários autenticados podem exportar
- RN-REL-02: Formatos suportados: PDF, Excel
- RN-REL-03: Relatórios incluem dados filtrados
- RN-REL-04: Arquivo é gerado sob demanda

## Matriz de Rastreabilidade

| Caso de Uso | Funcionalidade | Regras de Negócio | Requisitos |
|-------------|----------------|-------------------|------------|
| UC01 | Autenticação | RN-AUTH-01 a RN-AUTH-04 | RF001, RF002 |
| UC02 | Dashboard | RN-DASH-01 a RN-DASH-03 | RF003, RF004 |
| UC03 | Criar Vistoria | RN-VIST-01 a RN-VIST-04 | RF005, RF006 |
| UC04 | Executar Checklist | RN-CHECK-01 a RN-CHECK-04 | RF007, RF008 |
| UC05 | Capturar Fotos | RN-FOTO-01 a RN-FOTO-05 | RF009, RF010 |
| UC06 | Finalizar Vistoria | RN-FINAL-01 a RN-FINAL-05 | RF011, RF012 |
| UC07 | Aprovar Vistoria | RN-APROV-01 a RN-APROV-04 | RF013, RF014 |
| UC08 | Gerenciar RTs | RN-RT-01 a RN-RT-04 | RF015, RF016 |
| UC09 | Atribuir Vistoria | RN-ATRIB-01 a RN-ATRIB-04 | RF017, RF018 |
| UC10 | Exportar Relatórios | RN-REL-01 a RN-REL-04 | RF019, RF020 |

## Conclusão

Os casos de uso documentados acima cobrem todas as funcionalidades principais do Sistema de Auto Vistoria Digital CBMMT. Cada caso de uso foi detalhado com:

- **Fluxos principais**: Sequência normal de interação
- **Fluxos alternativos**: Tratamento de exceções e erros
- **Regras de negócio**: Restrições e validações aplicáveis
- **Pré e pós-condições**: Estados necessários antes e após execução

Esta documentação serve como base para:
- Desenvolvimento de testes de aceitação
- Validação de requisitos funcionais
- Treinamento de usuários
- Manutenção e evolução do sistema
