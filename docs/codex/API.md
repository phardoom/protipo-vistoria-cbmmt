# Documentação da API REST - Sistema de Auto Vistoria Digital CBMMT

## Visão Geral

Esta documentação apresenta a API REST completa do Sistema de Auto Vistoria Digital CBMMT, incluindo todos os endpoints, parâmetros, respostas e exemplos de uso.

## Informações Gerais

- **Base URL**: `http://localhost:3001/api`
- **Versão**: 1.0.0
- **Formato**: JSON
- **Autenticação**: JWT Bearer Token
- **Rate Limiting**: 100 req/min (global), 10 req/15min (login)

## Autenticação

### Como Autenticar

```http
Authorization: Bearer <jwt_token>
```

### Obter Token

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

## Endpoints da API

## 1. Autenticação

### POST /api/auth/login

Autentica usuário e retorna token JWT.

**Parâmetros:**
- `email` (string, obrigatório): Email do usuário
- `password` (string, obrigatório): Senha do usuário

**Request Body:**
```json
{
  "email": "admin@vistoria.com",
  "password": "123456"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "admin-001",
      "email": "admin@vistoria.com",
      "name": "Administrador Sistema",
      "role": "admin",
      "status": "ativo"
    }
  }
}
```

**Response (401 Unauthorized):**
```json
{
  "success": false,
  "error": "Credenciais inválidas"
}
```

**Response (429 Too Many Requests):**
```json
{
  "success": false,
  "error": "Muitas tentativas de login. Tente novamente em 15 minutos."
}
```

**Exemplo cURL:**
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@vistoria.com", "password": "123456"}'
```

---

### GET /api/auth/me

Retorna dados do usuário autenticado.

**Headers:**
- `Authorization: Bearer <token>` (obrigatório)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "admin-001",
    "email": "admin@vistoria.com",
    "name": "Administrador Sistema",
    "role": "admin",
    "crea": null,
    "telefone": "(65) 99999-9999",
    "status": "ativo",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Response (401 Unauthorized):**
```json
{
  "success": false,
  "error": "Token inválido ou expirado"
}
```

**Exemplo cURL:**
```bash
curl -X GET http://localhost:3001/api/auth/me \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

### POST /api/auth/logout

Finaliza sessão do usuário.

**Headers:**
- `Authorization: Bearer <token>` (obrigatório)

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Logout realizado com sucesso"
}
```

**Exemplo cURL:**
```bash
curl -X POST http://localhost:3001/api/auth/logout \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

## 2. Vistorias

### POST /api/vistorias

Cria nova vistoria a partir de processo PSCIP.

**Headers:**
- `Authorization: Bearer <token>` (obrigatório)

**Request Body:**
```json
{
  "pscipProcessId": "pscip-001",
  "observacoesGerais": "Vistoria iniciada conforme processo PSCIP"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "vistoria-001",
    "edificacao": {
      "id": "edif-001",
      "endereco": "Rua das Flores",
      "numero": "123",
      "bairro": "Centro",
      "cidade": "Cuiabá",
      "tipoOcupacao": "comercial"
    },
    "status": "aguardando_responsavel",
    "dataInicio": "2024-01-15T10:00:00.000Z",
    "responsavelTecnicoId": "rt-001",
    "checklist": [
      {
        "id": "check-001",
        "categoria": "Sistema de Detecção",
        "descricao": "O sistema de detecção de incêndio está funcionando?",
        "obrigatorio": true,
        "tipoResposta": "sim_nao"
      }
    ]
  }
}
```

**Response (400 Bad Request):**
```json
{
  "success": false,
  "error": "Processo PSCIP não encontrado ou não elegível"
}
```

**Exemplo cURL:**
```bash
curl -X POST http://localhost:3001/api/vistorias \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{"pscipProcessId": "pscip-001"}'
```

---

### GET /api/vistorias

Lista vistorias (admin vê todas, RT vê apenas as suas).

**Headers:**
- `Authorization: Bearer <token>` (obrigatório)

**Query Parameters:**
- `status` (string, opcional): Filtrar por status
- `page` (number, opcional): Página (padrão: 1)
- `limit` (number, opcional): Itens por página (padrão: 10)

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "vistoria-001",
      "edificacao": {
        "endereco": "Rua das Flores, 123",
        "bairro": "Centro",
        "cidade": "Cuiabá"
      },
      "status": "aguardando_responsavel",
      "protocolo": "VIST-2024-015-0001",
      "dataInicio": "2024-01-15T10:00:00.000Z",
      "responsavelTecnicoId": "rt-001"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "pages": 1
  }
}
```

**Exemplo cURL:**
```bash
curl -X GET "http://localhost:3001/api/vistorias?status=aguardando_responsavel&page=1&limit=10" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

### GET /api/vistorias/:id

Retorna detalhes de uma vistoria específica.

**Headers:**
- `Authorization: Bearer <token>` (obrigatório)

**Path Parameters:**
- `id` (string, obrigatório): ID da vistoria

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "vistoria-001",
    "edificacao": {
      "id": "edif-001",
      "endereco": "Rua das Flores",
      "numero": "123",
      "bairro": "Centro",
      "cidade": "Cuiabá",
      "cep": "78000-000",
      "tipoOcupacao": "comercial",
      "proprietario": {
        "nome": "Maria Santos",
        "cpf": "123.456.789-00",
        "telefone": "(65) 77777-7777"
      },
      "coordenadas": {
        "latitude": -15.6014,
        "longitude": -56.0979
      }
    },
    "checklist": [
      {
        "id": "check-001",
        "categoria": "Sistema de Detecção",
        "descricao": "O sistema de detecção de incêndio está funcionando?",
        "resposta": "sim",
        "observacao": "Sistema funcionando perfeitamente"
      }
    ],
    "fotos": [
      {
        "id": "foto-001",
        "url": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQ...",
        "latitude": -15.6014,
        "longitude": -56.0979,
        "timestamp": "2024-01-15T10:30:00.000Z",
        "descricao": "Sistema de detecção"
      }
    ],
    "status": "em_execucao",
    "protocolo": "VIST-2024-015-0001",
    "dataInicio": "2024-01-15T10:00:00.000Z",
    "observacoesGerais": "Vistoria em andamento"
  }
}
```

**Response (404 Not Found):**
```json
{
  "success": false,
  "error": "Vistoria não encontrada"
}
```

**Exemplo cURL:**
```bash
curl -X GET http://localhost:3001/api/vistorias/vistoria-001 \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

### PUT /api/vistorias/:id/checklist

Atualiza respostas do checklist.

**Headers:**
- `Authorization: Bearer <token>` (obrigatório)

**Path Parameters:**
- `id` (string, obrigatório): ID da vistoria

**Request Body:**
```json
{
  "responses": [
    {
      "checklistItemId": "check-001",
      "resposta": "sim",
      "observacao": "Sistema funcionando perfeitamente"
    },
    {
      "checklistItemId": "check-002",
      "resposta": "nao",
      "observacao": "Saída obstruída por equipamentos"
    }
  ]
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "progresso": 75,
    "totalItens": 4,
    "itensRespondidos": 3,
    "itensObrigatorios": 4,
    "itensObrigatoriosRespondidos": 3
  }
}
```

**Response (400 Bad Request):**
```json
{
  "success": false,
  "error": "Resposta inválida para item obrigatório"
}
```

**Exemplo cURL:**
```bash
curl -X PUT http://localhost:3001/api/vistorias/vistoria-001/checklist \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{"responses": [{"checklistItemId": "check-001", "resposta": "sim"}]}'
```

---

### POST /api/vistorias/:id/fotos

Anexa foto à vistoria.

**Headers:**
- `Authorization: Bearer <token>` (obrigatório)

**Path Parameters:**
- `id` (string, obrigatório): ID da vistoria

**Request Body (multipart/form-data):**
- `foto` (file, obrigatório): Arquivo de imagem
- `descricao` (string, opcional): Descrição da foto
- `latitude` (number, obrigatório): Latitude GPS
- `longitude` (number, obrigatório): Longitude GPS

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "foto-001",
    "url": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQ...",
    "latitude": -15.6014,
    "longitude": -56.0979,
    "timestamp": "2024-01-15T10:30:00.000Z",
    "descricao": "Sistema de detecção",
    "tamanhoBytes": 245760,
    "formato": "jpeg",
    "resolucao": "1920x1080"
  }
}
```

**Response (400 Bad Request):**
```json
{
  "success": false,
  "error": "Máximo de 10 fotos por vistoria atingido"
}
```

**Exemplo cURL:**
```bash
curl -X POST http://localhost:3001/api/vistorias/vistoria-001/fotos \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -F "foto=@/path/to/image.jpg" \
  -F "descricao=Sistema de detecção" \
  -F "latitude=-15.6014" \
  -F "longitude=-56.0979"
```

---

### DELETE /api/vistorias/:id/fotos/:fotoId

Remove foto da vistoria.

**Headers:**
- `Authorization: Bearer <token>` (obrigatório)

**Path Parameters:**
- `id` (string, obrigatório): ID da vistoria
- `fotoId` (string, obrigatório): ID da foto

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Foto removida com sucesso"
}
```

**Response (404 Not Found):**
```json
{
  "success": false,
  "error": "Foto não encontrada"
}
```

**Exemplo cURL:**
```bash
curl -X DELETE http://localhost:3001/api/vistorias/vistoria-001/fotos/foto-001 \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

### POST /api/vistorias/:id/finalizar

Finaliza vistoria e envia para aprovação.

**Headers:**
- `Authorization: Bearer <token>` (obrigatório)

**Path Parameters:**
- `id` (string, obrigatório): ID da vistoria

**Request Body:**
```json
{
  "observacoesGerais": "Vistoria concluída com sucesso. Todas as verificações foram realizadas."
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "vistoria-001",
    "status": "aguardando_aprovacao",
    "protocolo": "VIST-2024-015-0001",
    "dataConclusao": "2024-01-15T16:00:00.000Z",
    "observacoesGerais": "Vistoria concluída com sucesso..."
  }
}
```

**Response (400 Bad Request):**
```json
{
  "success": false,
  "error": "Checklist incompleto ou fotos insuficientes"
}
```

**Exemplo cURL:**
```bash
curl -X POST http://localhost:3001/api/vistorias/vistoria-001/finalizar \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{"observacoesGerais": "Vistoria concluída com sucesso"}'
```

---

### POST /api/vistorias/:id/iniciar

Marca vistoria como em execução.

**Headers:**
- `Authorization: Bearer <token>` (obrigatório)

**Path Parameters:**
- `id` (string, obrigatório): ID da vistoria

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "vistoria-001",
    "status": "em_execucao",
    "dataInicio": "2024-01-15T10:00:00.000Z"
  }
}
```

**Exemplo cURL:**
```bash
curl -X POST http://localhost:3001/api/vistorias/vistoria-001/iniciar \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

### POST /api/vistorias/:id/atribuir

Admin atribui vistoria a responsável técnico.

**Headers:**
- `Authorization: Bearer <token>` (obrigatório, admin)

**Path Parameters:**
- `id` (string, obrigatório): ID da vistoria

**Request Body:**
```json
{
  "responsavelTecnicoId": "rt-001"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "vistoria-001",
    "responsavelTecnicoId": "rt-001",
    "dataAtribuicao": "2024-01-15T09:00:00.000Z"
  }
}
```

**Response (403 Forbidden):**
```json
{
  "success": false,
  "error": "Apenas administradores podem atribuir vistorias"
}
```

**Exemplo cURL:**
```bash
curl -X POST http://localhost:3001/api/vistorias/vistoria-001/atribuir \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{"responsavelTecnicoId": "rt-001"}'
```

---

### POST /api/vistorias/:id/aprovar

Admin aprova ou reprova vistoria.

**Headers:**
- `Authorization: Bearer <token>` (obrigatório, admin)

**Path Parameters:**
- `id` (string, obrigatório): ID da vistoria

**Request Body:**
```json
{
  "aprovada": true,
  "comentarios": "Vistoria aprovada. Todas as verificações estão em conformidade."
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "vistoria-001",
    "status": "aprovada",
    "statusAprovacao": "aprovada",
    "comentariosAprovacao": "Vistoria aprovada...",
    "dataAprovacao": "2024-01-16T14:00:00.000Z",
    "aprovadoPor": "admin-001"
  }
}
```

**Exemplo cURL:**
```bash
curl -X POST http://localhost:3001/api/vistorias/vistoria-001/aprovar \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{"aprovada": true, "comentarios": "Vistoria aprovada"}'
```

---

### GET /api/vistorias/stats/dashboard

Retorna estatísticas para o dashboard.

**Headers:**
- `Authorization: Bearer <token>` (obrigatório)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "totalVistorias": 25,
    "vistoriasPendentes": 5,
    "vistoriasEmExecucao": 3,
    "vistoriasAguardandoAprovacao": 2,
    "vistoriasAprovadas": 12,
    "vistoriasReprovadas": 3,
    "vistoriasHoje": 2,
    "vistoriasSemana": 8,
    "vistoriasMes": 25
  }
}
```

**Exemplo cURL:**
```bash
curl -X GET http://localhost:3001/api/vistorias/stats/dashboard \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

## 3. Checklists

### GET /api/checklists

Lista tipos de ocupação suportados.

**Headers:**
- `Authorization: Bearer <token>` (obrigatório)

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "tipo": "comercial",
      "nome": "Comercial",
      "descricao": "Edificações comerciais",
      "totalItens": 15
    },
    {
      "tipo": "industrial",
      "nome": "Industrial",
      "descricao": "Edificações industriais",
      "totalItens": 20
    },
    {
      "tipo": "residencial",
      "nome": "Residencial",
      "descricao": "Edificações residenciais",
      "totalItens": 12
    }
  ]
}
```

**Exemplo cURL:**
```bash
curl -X GET http://localhost:3001/api/checklists \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

### GET /api/checklists/:tipo

Retorna itens do checklist por tipo de ocupação.

**Headers:**
- `Authorization: Bearer <token>` (obrigatório)

**Path Parameters:**
- `tipo` (string, obrigatório): Tipo de ocupação

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "check-001",
      "categoria": "Sistema de Detecção",
      "descricao": "O sistema de detecção de incêndio está funcionando?",
      "obrigatorio": true,
      "tipoResposta": "sim_nao",
      "ordem": 1
    },
    {
      "id": "check-002",
      "categoria": "Saídas de Emergência",
      "descricao": "As saídas de emergência estão desobstruídas?",
      "obrigatorio": true,
      "tipoResposta": "sim_nao",
      "ordem": 2
    }
  ]
}
```

**Exemplo cURL:**
```bash
curl -X GET http://localhost:3001/api/checklists/comercial \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

### POST /api/checklists/validate

Valida respostas do checklist.

**Headers:**
- `Authorization: Bearer <token>` (obrigatório)

**Request Body:**
```json
{
  "tipoOcupacao": "comercial",
  "responses": [
    {
      "checklistItemId": "check-001",
      "resposta": "sim"
    },
    {
      "checklistItemId": "check-002",
      "resposta": "nao"
    }
  ]
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "valido": true,
    "erros": [],
    "progresso": 100,
    "totalItens": 2,
    "itensRespondidos": 2,
    "itensObrigatorios": 2,
    "itensObrigatoriosRespondidos": 2
  }
}
```

**Response (400 Bad Request):**
```json
{
  "success": false,
  "data": {
    "valido": false,
    "erros": [
      {
        "checklistItemId": "check-001",
        "erro": "Resposta obrigatória não fornecida"
      }
    ]
  }
}
```

**Exemplo cURL:**
```bash
curl -X POST http://localhost:3001/api/checklists/validate \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{"tipoOcupacao": "comercial", "responses": [{"checklistItemId": "check-001", "resposta": "sim"}]}'
```

---

### POST /api/checklists/progress

Calcula progresso do checklist.

**Headers:**
- `Authorization: Bearer <token>` (obrigatório)

**Request Body:**
```json
{
  "vistoriaId": "vistoria-001"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "progresso": 75,
    "totalItens": 4,
    "itensRespondidos": 3,
    "itensObrigatorios": 4,
    "itensObrigatoriosRespondidos": 3,
    "porcentagem": 75
  }
}
```

**Exemplo cURL:**
```bash
curl -X POST http://localhost:3001/api/checklists/progress \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{"vistoriaId": "vistoria-001"}'
```

---

### POST /api/checklists/summary

Gera resumo quantitativo do checklist.

**Headers:**
- `Authorization: Bearer <token>` (obrigatório)

**Request Body:**
```json
{
  "vistoriaId": "vistoria-001"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "totalItens": 4,
    "itensRespondidos": 4,
    "respostasPositivas": 3,
    "respostasNegativas": 1,
    "itensComObservacao": 2,
    "categorias": [
      {
        "categoria": "Sistema de Detecção",
        "total": 2,
        "positivas": 2,
        "negativas": 0
      },
      {
        "categoria": "Saídas de Emergência",
        "total": 2,
        "positivas": 1,
        "negativas": 1
      }
    ]
  }
}
```

**Exemplo cURL:**
```bash
curl -X POST http://localhost:3001/api/checklists/summary \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{"vistoriaId": "vistoria-001"}'
```

## 4. Processos PSCIP

### GET /api/pscips

Lista todos os processos PSCIP.

**Headers:**
- `Authorization: Bearer <token>` (obrigatório)

**Query Parameters:**
- `status` (string, opcional): Filtrar por status
- `risco` (string, opcional): Filtrar por risco
- `cidade` (string, opcional): Filtrar por cidade
- `page` (number, opcional): Página (padrão: 1)
- `limit` (number, opcional): Itens por página (padrão: 10)

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "pscip-001",
      "numeroProcesso": "PSCIP-2024-001",
      "edificacao": {
        "endereco": "Rua das Flores, 123",
        "bairro": "Centro",
        "cidade": "Cuiabá",
        "tipoOcupacao": "comercial"
      },
      "status": "aprovado",
      "dataAprovacao": "2024-01-10T00:00:00.000Z",
      "normaTecnica": "NBR 9077",
      "risco": "medio",
      "autoVistoriaElegivel": true,
      "observacoes": "Processo aprovado com ressalvas"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "pages": 1
  }
}
```

**Exemplo cURL:**
```bash
curl -X GET "http://localhost:3001/api/pscips?status=aprovado&risco=medio" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

### GET /api/pscips/elegiveis

Lista processos PSCIP elegíveis para auto vistoria.

**Headers:**
- `Authorization: Bearer <token>` (obrigatório)

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "pscip-001",
      "numeroProcesso": "PSCIP-2024-001",
      "edificacao": {
        "endereco": "Rua das Flores, 123",
        "bairro": "Centro",
        "cidade": "Cuiabá",
        "tipoOcupacao": "comercial"
      },
      "responsavelTecnico": {
        "nome": "João Silva",
        "crea": "123456",
        "telefone": "(65) 88888-8888",
        "email": "rt@vistoria.com"
      },
      "status": "aprovado",
      "dataAprovacao": "2024-01-10T00:00:00.000Z",
      "normaTecnica": "NBR 9077",
      "risco": "medio",
      "autoVistoriaElegivel": true,
      "observacoes": "Processo aprovado com ressalvas"
    }
  ]
}
```

**Exemplo cURL:**
```bash
curl -X GET http://localhost:3001/api/pscips/elegiveis \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

### GET /api/pscips/:id

Retorna detalhes de um processo PSCIP específico.

**Headers:**
- `Authorization: Bearer <token>` (obrigatório)

**Path Parameters:**
- `id` (string, obrigatório): ID do processo PSCIP

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "pscip-001",
    "numeroProcesso": "PSCIP-2024-001",
    "edificacao": {
      "id": "edif-001",
      "endereco": "Rua das Flores",
      "numero": "123",
      "bairro": "Centro",
      "cidade": "Cuiabá",
      "cep": "78000-000",
      "tipoOcupacao": "comercial",
      "proprietario": {
        "nome": "Maria Santos",
        "cpf": "123.456.789-00",
        "telefone": "(65) 77777-7777"
      },
      "coordenadas": {
        "latitude": -15.6014,
        "longitude": -56.0979
      }
    },
    "responsavelTecnico": {
      "nome": "João Silva",
      "crea": "123456",
      "telefone": "(65) 88888-8888",
      "email": "rt@vistoria.com"
    },
    "status": "aprovado",
    "dataAprovacao": "2024-01-10T00:00:00.000Z",
    "normaTecnica": "NBR 9077",
    "risco": "medio",
    "autoVistoriaElegivel": true,
    "observacoes": "Processo aprovado com ressalvas"
  }
}
```

**Exemplo cURL:**
```bash
curl -X GET http://localhost:3001/api/pscips/pscip-001 \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

## 5. Responsáveis Técnicos

### GET /api/responsaveis

Lista todos os responsáveis técnicos.

**Headers:**
- `Authorization: Bearer <token>` (obrigatório, admin)

**Query Parameters:**
- `status` (string, opcional): Filtrar por status
- `page` (number, opcional): Página (padrão: 1)
- `limit` (number, opcional): Itens por página (padrão: 10)

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "rt-001",
      "email": "rt@vistoria.com",
      "name": "João Silva",
      "role": "responsavel_tecnico",
      "crea": "123456",
      "telefone": "(65) 88888-8888",
      "status": "ativo",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "pages": 1
  }
}
```

**Exemplo cURL:**
```bash
curl -X GET "http://localhost:3001/api/responsaveis?status=ativo" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

### GET /api/responsaveis/:id

Retorna dados de um responsável técnico específico.

**Headers:**
- `Authorization: Bearer <token>` (obrigatório, admin)

**Path Parameters:**
- `id` (string, obrigatório): ID do responsável técnico

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "rt-001",
    "email": "rt@vistoria.com",
    "name": "João Silva",
    "role": "responsavel_tecnico",
    "crea": "123456",
    "telefone": "(65) 88888-8888",
    "status": "ativo",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Exemplo cURL:**
```bash
curl -X GET http://localhost:3001/api/responsaveis/rt-001 \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

### POST /api/responsaveis

Cria novo responsável técnico.

**Headers:**
- `Authorization: Bearer <token>` (obrigatório, admin)

**Request Body:**
```json
{
  "email": "novo.rt@vistoria.com",
  "name": "Maria Santos",
  "crea": "789012",
  "telefone": "(65) 77777-7777"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "rt-002",
    "email": "novo.rt@vistoria.com",
    "name": "Maria Santos",
    "role": "responsavel_tecnico",
    "crea": "789012",
    "telefone": "(65) 77777-7777",
    "status": "pendente",
    "createdAt": "2024-01-15T10:00:00.000Z"
  }
}
```

**Response (400 Bad Request):**
```json
{
  "success": false,
  "error": "Email ou CREA já existem"
}
```

**Exemplo cURL:**
```bash
curl -X POST http://localhost:3001/api/responsaveis \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{"email": "novo.rt@vistoria.com", "name": "Maria Santos", "crea": "789012"}'
```

---

### PUT /api/responsaveis/:id

Atualiza dados de um responsável técnico.

**Headers:**
- `Authorization: Bearer <token>` (obrigatório, admin)

**Path Parameters:**
- `id` (string, obrigatório): ID do responsável técnico

**Request Body:**
```json
{
  "name": "João Silva Santos",
  "telefone": "(65) 99999-9999",
  "status": "ativo"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "rt-001",
    "email": "rt@vistoria.com",
    "name": "João Silva Santos",
    "role": "responsavel_tecnico",
    "crea": "123456",
    "telefone": "(65) 99999-9999",
    "status": "ativo",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Exemplo cURL:**
```bash
curl -X PUT http://localhost:3001/api/responsaveis/rt-001 \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{"name": "João Silva Santos", "status": "ativo"}'
```

---

### DELETE /api/responsaveis/:id

Remove responsável técnico.

**Headers:**
- `Authorization: Bearer <token>` (obrigatório, admin)

**Path Parameters:**
- `id` (string, obrigatório): ID do responsável técnico

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Responsável técnico removido com sucesso"
}
```

**Response (400 Bad Request):**
```json
{
  "success": false,
  "error": "Não é possível remover RT com vistorias ativas"
}
```

**Exemplo cURL:**
```bash
curl -X DELETE http://localhost:3001/api/responsaveis/rt-001 \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

### GET /api/responsaveis/ativos/list

Lista apenas responsáveis técnicos ativos.

**Headers:**
- `Authorization: Bearer <token>` (obrigatório)

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "rt-001",
      "name": "João Silva",
      "crea": "123456",
      "telefone": "(65) 88888-8888",
      "email": "rt@vistoria.com"
    }
  ]
}
```

**Exemplo cURL:**
```bash
curl -X GET http://localhost:3001/api/responsaveis/ativos/list \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

## Códigos de Status HTTP

### Sucesso
- **200 OK**: Requisição processada com sucesso
- **201 Created**: Recurso criado com sucesso
- **204 No Content**: Requisição processada sem retornar conteúdo

### Erro do Cliente
- **400 Bad Request**: Dados inválidos na requisição
- **401 Unauthorized**: Token inválido ou expirado
- **403 Forbidden**: Permissão insuficiente
- **404 Not Found**: Recurso não encontrado
- **409 Conflict**: Conflito com estado atual
- **422 Unprocessable Entity**: Dados válidos mas não processáveis
- **429 Too Many Requests**: Rate limit excedido

### Erro do Servidor
- **500 Internal Server Error**: Erro interno do servidor
- **502 Bad Gateway**: Erro de gateway
- **503 Service Unavailable**: Serviço indisponível

## Tratamento de Erros

### Formato Padrão de Erro

```json
{
  "success": false,
  "error": "Mensagem de erro",
  "code": "ERROR_CODE",
  "details": {
    "field": "Campo específico com erro",
    "value": "Valor inválido"
  }
}
```

### Códigos de Erro Comuns

| Código | Descrição |
|--------|-----------|
| `INVALID_CREDENTIALS` | Credenciais inválidas |
| `TOKEN_EXPIRED` | Token expirado |
| `INSUFFICIENT_PERMISSIONS` | Permissão insuficiente |
| `RESOURCE_NOT_FOUND` | Recurso não encontrado |
| `VALIDATION_ERROR` | Erro de validação |
| `DUPLICATE_RESOURCE` | Recurso duplicado |
| `RATE_LIMIT_EXCEEDED` | Rate limit excedido |
| `INTERNAL_ERROR` | Erro interno |

## Rate Limiting

### Limites Aplicados

- **Global**: 100 requisições por minuto por IP
- **Login**: 10 tentativas por 15 minutos por IP
- **Upload**: 20 uploads por hora por usuário

### Headers de Rate Limiting

```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
```

## Exemplos de Integração

### JavaScript/Fetch

```javascript
// Login
const login = async (email, password) => {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ email, password })
  });
  
  const data = await response.json();
  if (data.success) {
    localStorage.setItem('token', data.data.token);
    return data.data.user;
  }
  throw new Error(data.error);
};

// Requisição autenticada
const getVistorias = async () => {
  const token = localStorage.getItem('token');
  const response = await fetch('/api/vistorias', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  
  const data = await response.json();
  if (data.success) {
    return data.data;
  }
  throw new Error(data.error);
};
```

### Python/Requests

```python
import requests

# Login
def login(email, password):
    response = requests.post('http://localhost:3001/api/auth/login', json={
        'email': email,
        'password': password
    })
    
    data = response.json()
    if data['success']:
        return data['data']['token']
    raise Exception(data['error'])

# Requisição autenticada
def get_vistorias(token):
    headers = {'Authorization': f'Bearer {token}'}
    response = requests.get('http://localhost:3001/api/vistorias', headers=headers)
    
    data = response.json()
    if data['success']:
        return data['data']
    raise Exception(data['error'])
```

## Conclusão

Esta documentação da API REST fornece todas as informações necessárias para integrar com o Sistema de Auto Vistoria Digital CBMMT. A API segue padrões REST e inclui:

- **Autenticação JWT** para segurança
- **Rate limiting** para proteção
- **Validação robusta** de dados
- **Tratamento consistente** de erros
- **Paginação** para listas grandes
- **Filtros** para consultas específicas

Para dúvidas ou suporte técnico, consulte a equipe de desenvolvimento do CBMMT.
