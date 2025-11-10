# Fluxos de Negócio - Sistema de Auto Vistoria Digital CBMMT

## Visão Geral dos Fluxos

Este documento descreve os principais fluxos de negócio do Sistema de Auto Vistoria Digital, incluindo diagramas de sequência e estados para cada processo crítico.

## 1. Fluxo de Autenticação

### Descrição
Processo de login e autenticação de usuários no sistema, incluindo validação de credenciais e geração de token JWT.

### Diagrama de Sequência

```mermaid
sequenceDiagram
    participant User as Usuário
    participant Frontend as Frontend
    participant Backend as Backend
    participant AuthService as AuthService
    participant Repository as Repository
    
    User->>Frontend: Inserir credenciais
    Frontend->>Backend: POST /api/auth/login
    Backend->>AuthService: validateCredentials()
    AuthService->>Repository: findUserByEmail()
    Repository-->>AuthService: User data
    AuthService->>AuthService: validatePassword()
    AuthService->>AuthService: generateJWT()
    AuthService-->>Backend: Token + User
    Backend-->>Frontend: 200 OK + Token
    Frontend->>Frontend: Store token in localStorage
    Frontend->>Frontend: Redirect to dashboard
    Frontend-->>User: Dashboard carregado
```

### Estados do Usuário

```mermaid
stateDiagram-v2
    [*] --> NãoAutenticado
    NãoAutenticado --> Autenticando: Login
    Autenticando --> Autenticado: Sucesso
    Autenticando --> NãoAutenticado: Falha
    Autenticado --> NãoAutenticado: Logout
    Autenticado --> NãoAutenticado: Token expirado
```

### Regras de Negócio
- **RN-AUTH-01**: Credenciais são validadas contra dados mockados
- **RN-AUTH-02**: Token JWT tem validade de 24 horas
- **RN-AUTH-03**: Rate limiting de 10 tentativas por 15 minutos
- **RN-AUTH-04**: Senha deve ser validada com hash (futuro)

## 2. Fluxo de Criação de Vistoria a partir de Processo PSCIP

### Descrição
Processo pelo qual um responsável técnico inicia uma auto vistoria baseada em um processo PSCIP aprovado e elegível.

### Diagrama de Sequência

```mermaid
sequenceDiagram
    participant RT as Responsável Técnico
    participant Frontend as Frontend
    participant Backend as Backend
    participant VistoriaService as VistoriaService
    participant PscipService as PscipService
    participant Repository as Repository
    
    RT->>Frontend: Selecionar processo PSCIP elegível
    Frontend->>Backend: POST /api/vistorias
    Backend->>VistoriaService: createFromPscip()
    VistoriaService->>PscipService: getPscipProcess()
    PscipService->>Repository: findById()
    Repository-->>PscipService: Processo PSCIP
    PscipService-->>VistoriaService: Processo válido
    VistoriaService->>VistoriaService: Criar vistoria
    VistoriaService->>Repository: save()
    Repository-->>VistoriaService: Vistoria criada
    VistoriaService-->>Backend: Vistoria + Checklist
    Backend-->>Frontend: 201 Created + Vistoria
    Frontend->>Frontend: Redirect to checklist
    Frontend-->>RT: Checklist carregado
```

### Estados da Vistoria

```mermaid
stateDiagram-v2
    [*] --> AguardandoResponsavel
    AguardandoResponsavel --> EmExecucao: RT inicia
    EmExecucao --> AguardandoAprovacao: RT finaliza
    AguardandoAprovacao --> Aprovada: Admin aprova
    AguardandoAprovacao --> Reprovada: Admin reprova
    Reprovada --> EmExecucao: RT corrige
    Aprovada --> [*]
```

### Regras de Negócio
- **RN-VIST-01**: Apenas processos PSCIP elegíveis podem gerar vistorias
- **RN-VIST-02**: Vistoria é automaticamente atribuída ao RT do processo
- **RN-VIST-03**: Checklist é carregado baseado no tipo de ocupação
- **RN-VIST-04**: Status inicial é sempre "aguardando_responsavel"

## 3. Fluxo de Execução de Checklist

### Descrição
Processo de preenchimento do checklist de vistoria pelo responsável técnico, incluindo validações e progresso.

### Diagrama de Sequência

```mermaid
sequenceDiagram
    participant RT as Responsável Técnico
    participant Frontend as Frontend
    participant Backend as Backend
    participant ChecklistService as ChecklistService
    participant VistoriaService as VistoriaService
    participant Repository as Repository
    
    RT->>Frontend: Acessar checklist
    Frontend->>Backend: GET /api/vistorias/:id/checklist
    Backend->>ChecklistService: getChecklistByTipo()
    ChecklistService->>Repository: findChecklistItems()
    Repository-->>ChecklistService: Itens do checklist
    ChecklistService-->>Backend: Checklist completo
    Backend-->>Frontend: Checklist + respostas existentes
    
    RT->>Frontend: Preencher itens
    Frontend->>Backend: PUT /api/vistorias/:id/checklist
    Backend->>VistoriaService: updateChecklist()
    VistoriaService->>VistoriaService: Validar respostas
    VistoriaService->>Repository: update()
    Repository-->>VistoriaService: Atualizado
    VistoriaService-->>Backend: Progresso calculado
    Backend-->>Frontend: 200 OK + Progresso
    Frontend-->>RT: Progresso atualizado
```

### Estados do Checklist

```mermaid
stateDiagram-v2
    [*] --> NãoIniciado
    NãoIniciado --> EmAndamento: Primeira resposta
    EmAndamento --> EmAndamento: Mais respostas
    EmAndamento --> Completo: Todas respondidas
    Completo --> EmAndamento: Correção necessária
    Completo --> [*]: Vistoria finalizada
```

### Regras de Negócio
- **RN-CHECK-01**: Checklist é específico por tipo de ocupação
- **RN-CHECK-02**: Progresso é calculado automaticamente
- **RN-CHECK-03**: Todas as questões obrigatórias devem ser respondidas
- **RN-CHECK-04**: Observações são opcionais mas recomendadas

## 4. Fluxo de Captura de Fotos Georreferenciadas

### Descrição
Processo de captura e anexo de fotos com geolocalização GPS durante a vistoria.

### Diagrama de Sequência

```mermaid
sequenceDiagram
    participant RT as Responsável Técnico
    participant Frontend as Frontend
    participant Camera as Câmera/GPS
    participant Backend as Backend
    participant VistoriaService as VistoriaService
    participant Repository as Repository
    
    RT->>Frontend: Solicitar captura de foto
    Frontend->>Camera: Solicitar permissão câmera
    Camera-->>Frontend: Permissão concedida
    Frontend->>Camera: Solicitar localização GPS
    Camera-->>Frontend: Coordenadas GPS
    RT->>Frontend: Capturar foto
    Camera-->>Frontend: Foto + Metadados
    Frontend->>Frontend: Processar imagem
    Frontend->>Backend: POST /api/vistorias/:id/fotos
    Backend->>VistoriaService: addFoto()
    VistoriaService->>VistoriaService: Validar dados
    VistoriaService->>Repository: save()
    Repository-->>VistoriaService: Foto salva
    VistoriaService-->>Backend: Foto anexada
    Backend-->>Frontend: 201 Created + Foto
    Frontend-->>RT: Foto adicionada à galeria
```

### Estados da Foto

```mermaid
stateDiagram-v2
    [*] --> Capturando
    Capturando --> Processando: Foto capturada
    Processando --> Validando: Metadados extraídos
    Validando --> Salva: Validação OK
    Validando --> Erro: Validação falhou
    Erro --> Capturando: Tentar novamente
    Salva --> [*]
```

### Regras de Negócio
- **RN-FOTO-01**: GPS é obrigatório para todas as fotos
- **RN-FOTO-02**: Máximo de 10 fotos por vistoria
- **RN-FOTO-03**: Formato aceito: JPEG, PNG
- **RN-FOTO-04**: Tamanho máximo: 5MB por foto
- **RN-FOTO-05**: Descrição é opcional mas recomendada

## 5. Fluxo de Finalização e Aprovação de Vistoria

### Descrição
Processo completo de finalização da vistoria pelo RT e subsequente aprovação/reprovação pelo administrador.

### Diagrama de Sequência

```mermaid
sequenceDiagram
    participant RT as Responsável Técnico
    participant Admin as Administrador
    participant Frontend as Frontend
    participant Backend as Backend
    participant VistoriaService as VistoriaService
    participant Repository as Repository
    
    Note over RT: Finalização pelo RT
    RT->>Frontend: Finalizar vistoria
    Frontend->>Backend: POST /api/vistorias/:id/finalizar
    Backend->>VistoriaService: finalizarVistoria()
    VistoriaService->>VistoriaService: Validar completude
    VistoriaService->>Repository: updateStatus()
    Repository-->>VistoriaService: Status atualizado
    VistoriaService-->>Backend: Vistoria finalizada
    Backend-->>Frontend: 200 OK
    Frontend-->>RT: Vistoria enviada para aprovação
    
    Note over Admin: Aprovação pelo Admin
    Admin->>Frontend: Visualizar vistoria pendente
    Frontend->>Backend: GET /api/vistorias/:id
    Backend-->>Frontend: Dados completos da vistoria
    Admin->>Frontend: Aprovar/Reprovar
    Frontend->>Backend: POST /api/vistorias/:id/aprovar
    Backend->>VistoriaService: aprovarVistoria()
    VistoriaService->>Repository: updateStatus()
    Repository-->>VistoriaService: Status atualizado
    VistoriaService-->>Backend: Vistoria aprovada
    Backend-->>Frontend: 200 OK
    Frontend-->>Admin: Status atualizado
```

### Estados de Aprovação

```mermaid
stateDiagram-v2
    [*] --> Pendente
    Pendente --> Aprovada: Admin aprova
    Pendente --> Reprovada: Admin reprova
    Reprovada --> Pendente: RT corrige
    Aprovada --> [*]
```

### Regras de Negócio
- **RN-FINAL-01**: Checklist deve estar 100% completo
- **RN-FINAL-02**: Pelo menos 3 fotos são obrigatórias
- **RN-FINAL-03**: Observações gerais são opcionais
- **RN-FINAL-04**: Protocolo é gerado automaticamente
- **RN-FINAL-05**: Admin pode aprovar ou reprovar
- **RN-FINAL-06**: Reprovação deve incluir justificativa

## 6. Fluxo de Gestão de Responsáveis Técnicos

### Descrição
Processo de criação, atualização e gerenciamento de responsáveis técnicos pelo administrador.

### Diagrama de Sequência

```mermaid
sequenceDiagram
    participant Admin as Administrador
    participant Frontend as Frontend
    participant Backend as Backend
    participant RTService as ResponsavelTecnicoService
    participant Repository as Repository
    
    Admin->>Frontend: Criar novo RT
    Frontend->>Backend: POST /api/responsaveis
    Backend->>RTService: createResponsavel()
    RTService->>RTService: Validar dados
    RTService->>Repository: save()
    Repository-->>RTService: RT criado
    RTService-->>Backend: RT criado
    Backend-->>Frontend: 201 Created + RT
    Frontend-->>Admin: RT adicionado à lista
    
    Admin->>Frontend: Atualizar RT existente
    Frontend->>Backend: PUT /api/responsaveis/:id
    Backend->>RTService: updateResponsavel()
    RTService->>Repository: update()
    Repository-->>RTService: RT atualizado
    RTService-->>Backend: RT atualizado
    Backend-->>Frontend: 200 OK + RT
    Frontend-->>Admin: Dados atualizados
```

### Estados do Responsável Técnico

```mermaid
stateDiagram-v2
    [*] --> Pendente
    Pendente --> Ativo: Admin ativa
    Pendente --> Inativo: Admin rejeita
    Ativo --> Inativo: Admin desativa
    Inativo --> Ativo: Admin reativa
    Ativo --> [*]: Admin remove
    Inativo --> [*]: Admin remove
```

### Regras de Negócio
- **RN-RT-01**: CREA é obrigatório e único
- **RN-RT-02**: Email deve ser válido e único
- **RN-RT-03**: Status inicial é sempre "pendente"
- **RN-RT-04**: Apenas RTs ativos podem fazer login
- **RN-RT-05**: RTs inativos não aparecem em atribuições

## 7. Fluxo de Atribuição de Vistoria

### Descrição
Processo pelo qual um administrador atribui uma vistoria a um responsável técnico específico.

### Diagrama de Sequência

```mermaid
sequenceDiagram
    participant Admin as Administrador
    participant Frontend as Frontend
    participant Backend as Backend
    participant VistoriaService as VistoriaService
    participant RTService as ResponsavelTecnicoService
    participant Repository as Repository
    
    Admin->>Frontend: Selecionar vistoria
    Frontend->>Backend: GET /api/vistorias/:id
    Backend-->>Frontend: Dados da vistoria
    Admin->>Frontend: Selecionar RT
    Frontend->>Backend: GET /api/responsaveis/ativos
    Backend-->>Frontend: Lista de RTs ativos
    Admin->>Frontend: Confirmar atribuição
    Frontend->>Backend: POST /api/vistorias/:id/atribuir
    Backend->>VistoriaService: atribuirVistoria()
    VistoriaService->>RTService: validateRT()
    RTService-->>VistoriaService: RT válido
    VistoriaService->>Repository: update()
    Repository-->>VistoriaService: Atribuição salva
    VistoriaService-->>Backend: Vistoria atribuída
    Backend-->>Frontend: 200 OK
    Frontend-->>Admin: Atribuição confirmada
```

### Regras de Negócio
- **RN-ATRIB-01**: Apenas administradores podem atribuir vistorias
- **RN-ATRIB-02**: RT deve estar ativo para receber atribuição
- **RN-ATRIB-03**: Vistoria deve estar em status "aguardando_responsavel"
- **RN-ATRIB-04**: Data de atribuição é registrada automaticamente

## 8. Fluxo de Exportação de Relatórios

### Descrição
Processo de geração e exportação de relatórios em diferentes formatos (PDF, Excel).

### Diagrama de Sequência

```mermaid
sequenceDiagram
    participant User as Usuário
    participant Frontend as Frontend
    participant Backend as Backend
    participant ReportService as ReportService
    participant Repository as Repository
    
    User->>Frontend: Solicitar relatório
    Frontend->>Backend: POST /api/relatorios/export
    Backend->>ReportService: generateReport()
    ReportService->>Repository: getData()
    Repository-->>ReportService: Dados para relatório
    ReportService->>ReportService: Processar dados
    ReportService->>ReportService: Gerar arquivo
    ReportService-->>Backend: Arquivo gerado
    Backend-->>Frontend: 200 OK + Download URL
    Frontend-->>User: Download iniciado
```

### Regras de Negócio
- **RN-REL-01**: Apenas usuários autenticados podem exportar
- **RN-REL-02**: Formatos suportados: PDF, Excel
- **RN-REL-03**: Relatórios incluem dados filtrados
- **RN-REL-04**: Arquivo é gerado sob demanda

## 9. Diagramas de Estado Consolidados

### Estado Geral do Sistema

```mermaid
stateDiagram-v2
    [*] --> SistemaIniciado
    SistemaIniciado --> UsuarioAutenticado: Login
    UsuarioAutenticado --> DashboardCarregado: Acesso
    DashboardCarregado --> VistoriaEmAndamento: Iniciar vistoria
    VistoriaEmAndamento --> VistoriaFinalizada: Completar checklist
    VistoriaFinalizada --> VistoriaAprovada: Admin aprova
    VistoriaFinalizada --> VistoriaReprovada: Admin reprova
    VistoriaReprovada --> VistoriaEmAndamento: Correções
    VistoriaAprovada --> [*]
    UsuarioAutenticado --> [*]: Logout
```

### Estados de Permissão

```mermaid
stateDiagram-v2
    [*] --> SemPermissao
    SemPermissao --> Admin: Login como admin
    SemPermissao --> RT: Login como RT
    Admin --> AdminDashboard: Acesso dashboard
    RT --> RTDashboard: Acesso dashboard
    AdminDashboard --> GerenciarRT: Ação admin
    AdminDashboard --> AprovarVistoria: Ação admin
    RTDashboard --> ExecutarVistoria: Ação RT
    RTDashboard --> CapturarFotos: Ação RT
```

## 10. Fluxos de Erro e Exceções

### Tratamento de Erros Comum

```mermaid
sequenceDiagram
    participant Client as Cliente
    participant Frontend as Frontend
    participant Backend as Backend
    participant ErrorHandler as ErrorHandler
    
    Client->>Frontend: Ação que gera erro
    Frontend->>Backend: Requisição
    Backend->>Backend: Erro ocorre
    Backend->>ErrorHandler: Capturar erro
    ErrorHandler->>ErrorHandler: Log erro
    ErrorHandler->>ErrorHandler: Formatar resposta
    ErrorHandler-->>Backend: Erro formatado
    Backend-->>Frontend: HTTP Error + Mensagem
    Frontend->>Frontend: Exibir toast de erro
    Frontend-->>Client: Feedback visual
```

### Tipos de Erro Tratados
- **401 Unauthorized**: Token inválido ou expirado
- **403 Forbidden**: Permissão insuficiente
- **404 Not Found**: Recurso não encontrado
- **422 Unprocessable Entity**: Dados inválidos
- **429 Too Many Requests**: Rate limit excedido
- **500 Internal Server Error**: Erro interno do servidor

## Conclusão

Os fluxos documentados acima representam o ciclo completo de vida das vistorias no sistema, desde a autenticação até a aprovação final. Cada fluxo foi projetado para ser:

- **Claro**: Passos bem definidos e sequenciais
- **Auditável**: Rastreamento completo de ações
- **Seguro**: Validações em múltiplas camadas
- **Eficiente**: Minimização de passos desnecessários
- **Flexível**: Adaptável a diferentes cenários

A implementação desses fluxos garante a integridade dos dados e a conformidade com as normas técnicas exigidas pelo CBMMT.
