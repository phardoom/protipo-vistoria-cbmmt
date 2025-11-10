# Diagramas de Sequência da API - Sistema de Auto Vistoria Digital CBMMT

## Visão Geral

Este documento apresenta os diagramas de sequência das principais interações da API, mostrando o fluxo completo de requisições entre Frontend, Backend e Repository para cada operação crítica do sistema.

## Convenções dos Diagramas

- **Frontend**: Cliente React
- **Backend**: Servidor Node.js/Express
- **Repository**: Camada de acesso aos dados
- **Auth**: Middleware de autenticação
- **Validation**: Middleware de validação
- **Error**: Tratamento de erros

## 1. Fluxo de Autenticação

### Login de Usuário

```mermaid
sequenceDiagram
    participant Client as Frontend
    participant Auth as Auth Middleware
    participant Controller as AuthController
    participant Service as AuthService
    participant Repository as UserRepository
    participant JWT as JWT Service
    
    Client->>Auth: POST /api/auth/login
    Note over Auth: Rate limiting check
    Auth->>Controller: login(email, password)
    Controller->>Validation: validateLoginRequest()
    Validation-->>Controller: validation OK
    
    Controller->>Service: authenticateUser(email, password)
    Service->>Repository: findUserByEmail(email)
    Repository-->>Service: user data
    
    Service->>Service: validatePassword(password, hash)
    Service->>JWT: generateToken(user)
    JWT-->>Service: JWT token
    
    Service-->>Controller: { token, user }
    Controller-->>Auth: 200 OK + token
    Auth-->>Client: Login successful
    
    Note over Client: Store token in localStorage
    Note over Client: Redirect to dashboard
```

### Validação de Token

```mermaid
sequenceDiagram
    participant Client as Frontend
    participant Auth as Auth Middleware
    participant JWT as JWT Service
    participant Controller as Controller
    
    Client->>Auth: GET /api/vistorias
    Note over Client: Authorization: Bearer token
    
    Auth->>JWT: verifyToken(token)
    JWT->>JWT: decode and validate
    JWT-->>Auth: { valid: true, payload }
    
    Auth->>Auth: set user context
    Auth->>Controller: proceed with request
    Controller-->>Auth: response data
    Auth-->>Client: 200 OK + data
```

## 2. Fluxo de Criação de Vistoria

### Criar Vistoria a partir de Processo PSCIP

```mermaid
sequenceDiagram
    participant Client as Frontend
    participant Auth as Auth Middleware
    participant Controller as VistoriaController
    participant VistoriaService as VistoriaService
    participant PscipService as PscipService
    participant ChecklistService as ChecklistService
    participant VistoriaRepo as VistoriaRepository
    participant PscipRepo as PscipRepository
    participant ChecklistRepo as ChecklistRepository
    
    Client->>Auth: POST /api/vistorias
    Note over Client: { pscipProcessId }
    Auth->>Auth: validate token
    Auth->>Controller: createVistoria(data)
    
    Controller->>VistoriaService: createFromPscip(pscipProcessId)
    VistoriaService->>PscipService: getPscipProcess(pscipProcessId)
    PscipService->>PscipRepo: findById(pscipProcessId)
    PscipRepo-->>PscipService: pscip process
    PscipService-->>VistoriaService: process data
    
    VistoriaService->>VistoriaService: validateElegibilidade(process)
    VistoriaService->>ChecklistService: getChecklistByTipo(ocupacao)
    ChecklistService->>ChecklistRepo: findByTipoOcupacao(tipo)
    ChecklistRepo-->>ChecklistService: checklist items
    ChecklistService-->>VistoriaService: checklist data
    
    VistoriaService->>VistoriaService: createVistoriaObject()
    VistoriaService->>VistoriaRepo: save(vistoria)
    VistoriaRepo-->>VistoriaService: saved vistoria
    
    VistoriaService-->>Controller: vistoria + checklist
    Controller-->>Auth: 201 Created
    Auth-->>Client: Vistoria created successfully
```

## 3. Fluxo de Execução de Checklist

### Atualizar Respostas do Checklist

```mermaid
sequenceDiagram
    participant Client as Frontend
    participant Auth as Auth Middleware
    participant Controller as VistoriaController
    participant VistoriaService as VistoriaService
    participant ChecklistService as ChecklistService
    participant VistoriaRepo as VistoriaRepository
    participant ResponseRepo as ChecklistResponseRepository
    
    Client->>Auth: PUT /api/vistorias/:id/checklist
    Note over Client: { responses: [...] }
    Auth->>Auth: validate token
    Auth->>Controller: updateChecklist(id, data)
    
    Controller->>VistoriaService: updateChecklist(id, responses)
    VistoriaService->>VistoriaRepo: findById(id)
    VistoriaRepo-->>VistoriaService: vistoria data
    
    VistoriaService->>VistoriaService: validateVistoriaAccess(vistoria, user)
    VistoriaService->>ChecklistService: validateResponses(responses)
    ChecklistService->>ChecklistService: validateRequiredItems()
    ChecklistService->>ChecklistService: validateResponseTypes()
    ChecklistService-->>VistoriaService: validation result
    
    loop For each response
        VistoriaService->>ResponseRepo: upsert(response)
        ResponseRepo-->>VistoriaService: saved response
    end
    
    VistoriaService->>ChecklistService: calculateProgress(vistoriaId)
    ChecklistService->>ResponseRepo: countByVistoria(id)
    ResponseRepo-->>ChecklistService: response count
    ChecklistService-->>VistoriaService: progress data
    
    VistoriaService-->>Controller: progress + validation
    Controller-->>Auth: 200 OK
    Auth-->>Client: Checklist updated successfully
```

## 4. Fluxo de Captura de Fotos

### Anexar Foto à Vistoria

```mermaid
sequenceDiagram
    participant Client as Frontend
    participant Auth as Auth Middleware
    participant Controller as VistoriaController
    participant VistoriaService as VistoriaService
    participant PhotoService as PhotoService
    participant VistoriaRepo as VistoriaRepository
    participant PhotoRepo as PhotoRepository
    participant Storage as File Storage
    
    Client->>Auth: POST /api/vistorias/:id/fotos
    Note over Client: multipart/form-data
    Auth->>Auth: validate token
    Auth->>Controller: addPhoto(id, file, metadata)
    
    Controller->>VistoriaService: addPhoto(id, photoData)
    VistoriaService->>VistoriaRepo: findById(id)
    VistoriaRepo-->>VistoriaService: vistoria data
    
    VistoriaService->>VistoriaService: validateVistoriaAccess(vistoria, user)
    VistoriaService->>PhotoService: validatePhoto(file, metadata)
    PhotoService->>PhotoService: validateFileSize(file)
    PhotoService->>PhotoService: validateFileFormat(file)
    PhotoService->>PhotoService: validateGPS(metadata)
    PhotoService-->>VistoriaService: validation OK
    
    VistoriaService->>PhotoRepo: countByVistoria(id)
    PhotoRepo-->>VistoriaService: current count
    VistoriaService->>VistoriaService: validatePhotoLimit(count)
    
    VistoriaService->>PhotoService: processPhoto(file)
    PhotoService->>Storage: saveFile(file)
    Storage-->>PhotoService: file URL
    
    PhotoService->>PhotoService: extractMetadata(file)
    PhotoService-->>VistoriaService: processed photo
    
    VistoriaService->>PhotoRepo: save(photo)
    PhotoRepo-->>VistoriaService: saved photo
    
    VistoriaService-->>Controller: photo data
    Controller-->>Auth: 201 Created
    Auth-->>Client: Photo added successfully
```

## 5. Fluxo de Finalização de Vistoria

### Finalizar Vistoria

```mermaid
sequenceDiagram
    participant Client as Frontend
    participant Auth as Auth Middleware
    participant Controller as VistoriaController
    participant VistoriaService as VistoriaService
    participant ChecklistService as ChecklistService
    participant PhotoService as PhotoService
    participant ProtocolService as ProtocolService
    participant VistoriaRepo as VistoriaRepository
    
    Client->>Auth: POST /api/vistorias/:id/finalizar
    Note over Client: { observacoesGerais }
    Auth->>Auth: validate token
    Auth->>Controller: finalizeVistoria(id, data)
    
    Controller->>VistoriaService: finalizeVistoria(id, observacoes)
    VistoriaService->>VistoriaRepo: findById(id)
    VistoriaRepo-->>VistoriaService: vistoria data
    
    VistoriaService->>VistoriaService: validateVistoriaAccess(vistoria, user)
    VistoriaService->>VistoriaService: validateStatusTransition(vistoria)
    
    VistoriaService->>ChecklistService: validateCompleteness(id)
    ChecklistService->>ChecklistService: checkRequiredItems()
    ChecklistService-->>VistoriaService: completeness OK
    
    VistoriaService->>PhotoService: validatePhotoCount(id)
    PhotoService->>PhotoService: countPhotos(id)
    PhotoService-->>VistoriaService: count >= 3
    
    VistoriaService->>ProtocolService: generateProtocol()
    ProtocolService->>ProtocolService: createUniqueProtocol()
    ProtocolService-->>VistoriaService: protocol number
    
    VistoriaService->>VistoriaService: updateVistoriaStatus()
    VistoriaService->>VistoriaRepo: update(id, finalizationData)
    VistoriaRepo-->>VistoriaService: updated vistoria
    
    VistoriaService-->>Controller: finalization result
    Controller-->>Auth: 200 OK
    Auth-->>Client: Vistoria finalized successfully
```

## 6. Fluxo de Aprovação de Vistoria

### Aprovar/Reprovar Vistoria

```mermaid
sequenceDiagram
    participant Client as Frontend
    participant Auth as Auth Middleware
    participant Controller as VistoriaController
    participant VistoriaService as VistoriaService
    participant AuditService as AuditService
    participant VistoriaRepo as VistoriaRepository
    participant AuditRepo as AuditRepository
    
    Client->>Auth: POST /api/vistorias/:id/aprovar
    Note over Client: { aprovada, comentarios }
    Auth->>Auth: validate token + admin role
    Auth->>Controller: approveVistoria(id, data)
    
    Controller->>VistoriaService: approveVistoria(id, decision)
    VistoriaService->>VistoriaRepo: findById(id)
    VistoriaRepo-->>VistoriaService: vistoria data
    
    VistoriaService->>VistoriaService: validateAdminAccess(user)
    VistoriaService->>VistoriaService: validateApprovalStatus(vistoria)
    
    VistoriaService->>VistoriaService: prepareApprovalData()
    VistoriaService->>AuditService: logApprovalAction()
    AuditService->>AuditRepo: save(auditLog)
    AuditRepo-->>AuditService: audit saved
    
    VistoriaService->>VistoriaRepo: update(id, approvalData)
    VistoriaRepo-->>VistoriaService: updated vistoria
    
    VistoriaService-->>Controller: approval result
    Controller-->>Auth: 200 OK
    Auth-->>Client: Vistoria approved/rejected
```

## 7. Fluxo de Gestão de Responsáveis Técnicos

### Criar Responsável Técnico

```mermaid
sequenceDiagram
    participant Client as Frontend
    participant Auth as Auth Middleware
    participant Controller as RTController
    participant RTService as ResponsavelTecnicoService
    participant ValidationService as ValidationService
    participant UserRepo as UserRepository
    
    Client->>Auth: POST /api/responsaveis
    Note over Client: { email, name, crea, telefone }
    Auth->>Auth: validate token + admin role
    Auth->>Controller: createResponsavel(data)
    
    Controller->>RTService: createResponsavel(data)
    RTService->>ValidationService: validateRTData(data)
    ValidationService->>ValidationService: validateEmail(data.email)
    ValidationService->>ValidationService: validateCREA(data.crea)
    ValidationService-->>RTService: validation OK
    
    RTService->>UserRepo: findUserByEmail(email)
    UserRepo-->>RTService: null (not found)
    RTService->>UserRepo: findUserByCREA(crea)
    UserRepo-->>RTService: null (not found)
    
    RTService->>RTService: createUserObject()
    RTService->>UserRepo: save(user)
    UserRepo-->>RTService: saved user
    
    RTService-->>Controller: created user
    Controller-->>Auth: 201 Created
    Auth-->>Client: RT created successfully
```

## 8. Fluxo de Busca e Filtros

### Buscar Vistorias com Filtros

```mermaid
sequenceDiagram
    participant Client as Frontend
    participant Auth as Auth Middleware
    participant Controller as VistoriaController
    participant VistoriaService as VistoriaService
    participant FilterService as FilterService
    participant VistoriaRepo as VistoriaRepository
    
    Client->>Auth: GET /api/vistorias?status=ativo&page=1
    Auth->>Auth: validate token
    Auth->>Controller: getVistorias(query)
    
    Controller->>VistoriaService: getVistorias(filters, pagination)
    VistoriaService->>FilterService: buildQuery(filters)
    FilterService->>FilterService: applyStatusFilter()
    FilterService->>FilterService: applyUserFilter(user)
    FilterService-->>VistoriaService: query built
    
    VistoriaService->>VistoriaRepo: findWithFilters(query, pagination)
    VistoriaRepo-->>VistoriaService: filtered results
    
    VistoriaService->>VistoriaRepo: countWithFilters(query)
    VistoriaRepo-->>VistoriaService: total count
    
    VistoriaService->>VistoriaService: buildPaginationData()
    VistoriaService-->>Controller: results + pagination
    Controller-->>Auth: 200 OK
    Auth-->>Client: Filtered vistorias
```

## 9. Fluxo de Tratamento de Erros

### Tratamento de Erro Genérico

```mermaid
sequenceDiagram
    participant Client as Frontend
    participant Auth as Auth Middleware
    participant Controller as Controller
    participant Service as Service
    participant ErrorHandler as Error Handler
    participant Logger as Logger
    
    Client->>Auth: API Request
    Auth->>Controller: process request
    
    Controller->>Service: business logic
    Service->>Service: error occurs
    Service-->>Controller: throw Error
    
    Controller->>ErrorHandler: catch error
    ErrorHandler->>Logger: log error
    Logger-->>ErrorHandler: logged
    
    ErrorHandler->>ErrorHandler: format error response
    ErrorHandler-->>Controller: formatted error
    
    Controller-->>Auth: error response
    Auth-->>Client: HTTP Error + message
    
    Note over Client: Display error to user
```

## 10. Fluxo de Validação de Dados

### Validação de Request

```mermaid
sequenceDiagram
    participant Client as Frontend
    participant Auth as Auth Middleware
    participant Validation as Validation Middleware
    participant Controller as Controller
    
    Client->>Auth: POST /api/vistorias
    Note over Client: Invalid data
    Auth->>Auth: validate token
    Auth->>Validation: validate request body
    
    Validation->>Validation: check required fields
    Validation->>Validation: validate field types
    Validation->>Validation: validate field formats
    Validation-->>Auth: validation failed
    
    Auth-->>Client: 400 Bad Request + errors
    
    Note over Client: Display validation errors
```

## 11. Fluxo de Paginação

### Implementação de Paginação

```mermaid
sequenceDiagram
    participant Client as Frontend
    participant Auth as Auth Middleware
    participant Controller as Controller
    participant Service as Service
    participant Repository as Repository
    
    Client->>Auth: GET /api/vistorias?page=2&limit=10
    Auth->>Auth: validate token
    Auth->>Controller: getVistorias(query)
    
    Controller->>Service: getVistorias(page, limit)
    Service->>Service: calculate offset
    Note over Service: offset = (page - 1) * limit
    
    Service->>Repository: findWithPagination(query, limit, offset)
    Repository-->>Service: paginated results
    
    Service->>Repository: countTotal(query)
    Repository-->>Service: total count
    
    Service->>Service: calculate pagination metadata
    Note over Service: pages = Math.ceil(total / limit)
    
    Service-->>Controller: results + pagination
    Controller-->>Auth: 200 OK
    Auth-->>Client: Paginated response
```

## 12. Fluxo de Auditoria

### Log de Auditoria Automático

```mermaid
sequenceDiagram
    participant Controller as Controller
    participant Service as Service
    participant AuditTrigger as Audit Trigger
    participant AuditRepo as Audit Repository
    
    Controller->>Service: updateVistoria(id, data)
    Service->>Service: perform update
    Service->>AuditTrigger: trigger audit
    
    AuditTrigger->>AuditTrigger: capture old values
    AuditTrigger->>AuditTrigger: capture new values
    AuditTrigger->>AuditTrigger: capture user context
    
    AuditTrigger->>AuditRepo: save audit log
    AuditRepo-->>AuditTrigger: audit saved
    
    AuditTrigger-->>Service: audit complete
    Service-->>Controller: operation complete
```

## Considerações de Performance

### 1. Otimizações de Consulta

```mermaid
sequenceDiagram
    participant Service as Service
    participant Repository as Repository
    participant Cache as Cache Layer
    participant Database as Database
    
    Service->>Repository: getVistorias()
    Repository->>Cache: check cache
    Cache-->>Repository: cache miss
    
    Repository->>Database: execute query
    Database-->>Repository: query results
    
    Repository->>Cache: store in cache
    Repository-->>Service: results
    
    Note over Service: Subsequent requests use cache
```

### 2. Lazy Loading

```mermaid
sequenceDiagram
    participant Service as Service
    participant Repository as Repository
    participant Database as Database
    
    Service->>Repository: getVistoria(id)
    Repository->>Database: SELECT vistoria
    Database-->>Repository: vistoria data
    
    Service->>Service: check if checklist needed
    Service->>Repository: getChecklist(vistoriaId)
    Repository->>Database: SELECT checklist
    Database-->>Repository: checklist data
    
    Service->>Service: check if photos needed
    Service->>Repository: getPhotos(vistoriaId)
    Repository->>Database: SELECT photos
    Database-->>Service: photos data
```

## Conclusão

Os diagramas de sequência apresentados mostram o fluxo completo das principais operações da API, incluindo:

- **Autenticação e autorização** em todas as requisições
- **Validação de dados** em múltiplas camadas
- **Tratamento de erros** consistente
- **Auditoria automática** de operações
- **Otimizações de performance** com cache e paginação

Estes fluxos garantem:

- **Segurança**: Validação de permissões em cada operação
- **Integridade**: Validação de dados e regras de negócio
- **Rastreabilidade**: Log completo de todas as operações
- **Performance**: Otimizações para consultas eficientes
- **Manutenibilidade**: Separação clara de responsabilidades

A implementação desses fluxos assegura um sistema robusto, seguro e eficiente para o gerenciamento de vistorias digitais.
