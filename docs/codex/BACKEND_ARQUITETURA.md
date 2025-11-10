# Arquitetura Backend - Sistema de Auto Vistoria Digital CBMMT

## Visão Geral

Este documento apresenta a arquitetura em camadas do backend, detalhando as responsabilidades de cada camada, fluxo de requisições, middlewares e padrões implementados. O backend segue uma arquitetura MVC (Model-View-Controller) com separação clara de responsabilidades.

## Arquitetura em Camadas

### Diagrama de Arquitetura

```mermaid
graph TB
    subgraph "Camada de Apresentação"
        Routes[Routes]
        Controllers[Controllers]
    end
    
    subgraph "Camada de Negócio"
        Services[Services]
        Validation[Validation]
    end
    
    subgraph "Camada de Dados"
        Repositories[Repositories]
        Models[Models/Interfaces]
    end
    
    subgraph "Camada de Infraestrutura"
        Middlewares[Middlewares]
        Security[Security]
        ErrorHandler[Error Handler]
    end
    
    Routes --> Controllers
    Controllers --> Services
    Services --> Repositories
    Repositories --> Models
    Middlewares --> Controllers
    Security --> Middlewares
    ErrorHandler --> Controllers
    
    style Routes fill:#e1f5fe
    style Services fill:#f3e5f5
    style Repositories fill:#fff3e0
    style Middlewares fill:#e8f5e8
```

## Camada de Apresentação

### Routes (Rotas)

**Localização**: `src/routes/`

**Responsabilidades**:
- Definir endpoints da API
- Mapear URLs para controllers
- Aplicar middlewares específicos
- Documentar rotas

**Estrutura**:
```typescript
// src/routes/vistoria.ts
import { Router } from 'express';
import { VistoriaController } from '../controllers/VistoriaController';
import { authMiddleware } from '../middlewares/auth';
import { validationMiddleware } from '../middlewares/validation';

const router = Router();
const vistoriaController = new VistoriaController();

// Middleware de autenticação para todas as rotas
router.use(authMiddleware);

// Rotas de vistoria
router.get('/', vistoriaController.getAll.bind(vistoriaController));
router.get('/:id', vistoriaController.getById.bind(vistoriaController));
router.post('/', vistoriaController.create.bind(vistoriaController));
router.put('/:id/checklist', vistoriaController.updateChecklist.bind(vistoriaController));
router.post('/:id/fotos', vistoriaController.addFoto.bind(vistoriaController));
router.post('/:id/finalizar', vistoriaController.finalizar.bind(vistoriaController));
router.post('/:id/aprovar', vistoriaController.aprovar.bind(vistoriaController));

export default router;
```

**Características**:
- Separação por domínio (auth, vistoria, checklist, etc.)
- Middlewares aplicados por rota
- Binding explícito de métodos do controller
- Documentação inline das rotas

### Controllers (Controladores)

**Localização**: `src/controllers/`

**Responsabilidades**:
- Receber requisições HTTP
- Validar dados de entrada
- Chamar services apropriados
- Formatar respostas
- Tratar erros HTTP

**Estrutura**:
```typescript
// src/controllers/VistoriaController.ts
import { Request, Response } from 'express';
import { VistoriaService } from '../services/VistoriaService';
import { ChecklistService } from '../services/ChecklistService';

export class VistoriaController {
  private vistoriaService: VistoriaService;
  private checklistService: ChecklistService;

  constructor() {
    this.vistoriaService = new VistoriaService();
    this.checklistService = new ChecklistService();
  }

  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const { status, page = 1, limit = 10 } = req.query;
      const userId = req.user?.id;
      const userRole = req.user?.role;

      const vistorias = await this.vistoriaService.getAll({
        status: status as string,
        page: Number(page),
        limit: Number(limit),
        userId,
        userRole
      });

      res.json({
        success: true,
        data: vistorias,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total: vistorias.length
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.id;
      const userRole = req.user?.role;

      const vistoria = await this.vistoriaService.getById(id, userId, userRole);

      if (!vistoria) {
        res.status(404).json({
          success: false,
          error: 'Vistoria não encontrada'
        });
        return;
      }

      res.json({
        success: true,
        data: vistoria
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async create(req: Request, res: Response): Promise<void> {
    try {
      const { pscipProcessId, observacoesGerais } = req.body;
      const userId = req.user?.id;

      const vistoria = await this.vistoriaService.createFromPscip(
        pscipProcessId,
        userId,
        observacoesGerais
      );

      res.status(201).json({
        success: true,
        data: vistoria
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async updateChecklist(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { responses } = req.body;
      const userId = req.user?.id;

      const result = await this.vistoriaService.updateChecklist(id, responses, userId);

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async addFoto(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { foto, descricao, latitude, longitude } = req.body;
      const userId = req.user?.id;

      const fotoData = await this.vistoriaService.addFoto(id, {
        url: foto,
        descricao,
        latitude,
        longitude,
        timestamp: new Date()
      }, userId);

      res.status(201).json({
        success: true,
        data: fotoData
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async finalizar(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { observacoesGerais } = req.body;
      const userId = req.user?.id;

      const vistoria = await this.vistoriaService.finalizar(id, observacoesGerais, userId);

      res.json({
        success: true,
        data: vistoria
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async aprovar(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { aprovada, comentarios } = req.body;
      const userId = req.user?.id;

      const vistoria = await this.vistoriaService.aprovar(id, aprovada, comentarios, userId);

      res.json({
        success: true,
        data: vistoria
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }
}
```

**Características**:
- Métodos assíncronos para operações de I/O
- Tratamento de erros consistente
- Validação de parâmetros
- Formatação padronizada de respostas
- Acesso controlado por usuário e role

## Camada de Negócio

### Services (Serviços)

**Localização**: `src/services/`

**Responsabilidades**:
- Implementar lógica de negócio
- Orquestrar operações complexas
- Validar regras de negócio
- Coordenar múltiplos repositories

**Estrutura**:
```typescript
// src/services/VistoriaService.ts
import { VistoriaRepository } from '../repositories/VistoriaRepository';
import { PscipService } from './PscipService';
import { ChecklistService } from './ChecklistService';
import { Vistoria, ChecklistResponse } from '../types';

export class VistoriaService {
  private vistoriaRepository: VistoriaRepository;
  private pscipService: PscipService;
  private checklistService: ChecklistService;

  constructor() {
    this.vistoriaRepository = new VistoriaRepository();
    this.pscipService = new PscipService();
    this.checklistService = new ChecklistService();
  }

  async getAll(filters: {
    status?: string;
    page: number;
    limit: number;
    userId: string;
    userRole: string;
  }): Promise<Vistoria[]> {
    // Aplicar filtros baseados no role do usuário
    const queryFilters = { ...filters };
    
    if (filters.userRole === 'responsavel_tecnico') {
      // RT só vê suas próprias vistorias
      queryFilters.responsavelTecnicoId = filters.userId;
    }

    return await this.vistoriaRepository.findAll(queryFilters);
  }

  async getById(id: string, userId: string, userRole: string): Promise<Vistoria | null> {
    const vistoria = await this.vistoriaRepository.findById(id);
    
    if (!vistoria) {
      return null;
    }

    // Verificar permissão de acesso
    if (userRole === 'responsavel_tecnico' && 
        vistoria.responsavelTecnicoId !== userId) {
      throw new Error('Acesso negado');
    }

    return vistoria;
  }

  async createFromPscip(
    pscipProcessId: string, 
    userId: string, 
    observacoesGerais?: string
  ): Promise<Vistoria> {
    // Validar processo PSCIP
    const pscipProcess = await this.pscipService.getById(pscipProcessId);
    
    if (!pscipProcess) {
      throw new Error('Processo PSCIP não encontrado');
    }

    if (!pscipProcess.autoVistoriaElegivel) {
      throw new Error('Processo PSCIP não elegível para auto vistoria');
    }

    if (pscipProcess.status !== 'aprovado') {
      throw new Error('Processo PSCIP não está aprovado');
    }

    // Obter checklist baseado no tipo de ocupação
    const checklist = await this.checklistService.getByTipoOcupacao(
      pscipProcess.edificacao.tipoOcupacao
    );

    // Criar vistoria
    const vistoriaData: Omit<Vistoria, 'id'> = {
      edificacao: pscipProcess.edificacao,
      checklist: [],
      fotos: [],
      status: 'aguardando_responsavel',
      dataInicio: new Date(),
      observacoesGerais,
      responsavelTecnicoId: userId,
      prazoVencimento: this.calculatePrazoVencimento(),
      dataAtribuicao: new Date()
    };

    const vistoria = await this.vistoriaRepository.create(vistoriaData);

    // Adicionar checklist à vistoria
    vistoria.checklist = checklist.map(item => ({
      id: generateId(),
      checklistItemId: item.id,
      resposta: '',
      observacao: '',
      dataResposta: new Date()
    }));

    return vistoria;
  }

  async updateChecklist(
    vistoriaId: string, 
    responses: ChecklistResponse[], 
    userId: string
  ): Promise<{ progresso: number; totalItens: number; itensRespondidos: number }> {
    const vistoria = await this.vistoriaRepository.findById(vistoriaId);
    
    if (!vistoria) {
      throw new Error('Vistoria não encontrada');
    }

    // Verificar permissão
    if (vistoria.responsavelTecnicoId !== userId) {
      throw new Error('Acesso negado');
    }

    // Validar respostas
    await this.checklistService.validateResponses(responses);

    // Atualizar respostas
    for (const response of responses) {
      await this.vistoriaRepository.updateChecklistResponse(vistoriaId, response);
    }

    // Calcular progresso
    const progresso = await this.calculateProgress(vistoriaId);

    return progresso;
  }

  async addFoto(
    vistoriaId: string, 
    fotoData: Omit<Foto, 'id'>, 
    userId: string
  ): Promise<Foto> {
    const vistoria = await this.vistoriaRepository.findById(vistoriaId);
    
    if (!vistoria) {
      throw new Error('Vistoria não encontrada');
    }

    // Verificar permissão
    if (vistoria.responsavelTecnicoId !== userId) {
      throw new Error('Acesso negado');
    }

    // Verificar limite de fotos
    const fotoCount = await this.vistoriaRepository.countFotos(vistoriaId);
    if (fotoCount >= 10) {
      throw new Error('Máximo de 10 fotos por vistoria');
    }

    // Validar GPS
    if (!fotoData.latitude || !fotoData.longitude) {
      throw new Error('Coordenadas GPS são obrigatórias');
    }

    const foto: Foto = {
      id: generateId(),
      ...fotoData
    };

    await this.vistoriaRepository.addFoto(vistoriaId, foto);

    return foto;
  }

  async finalizar(
    vistoriaId: string, 
    observacoesGerais: string, 
    userId: string
  ): Promise<Vistoria> {
    const vistoria = await this.vistoriaRepository.findById(vistoriaId);
    
    if (!vistoria) {
      throw new Error('Vistoria não encontrada');
    }

    // Verificar permissão
    if (vistoria.responsavelTecnicoId !== userId) {
      throw new Error('Acesso negado');
    }

    // Validar completude
    const progresso = await this.calculateProgress(vistoriaId);
    if (progresso.progresso < 100) {
      throw new Error('Checklist deve estar 100% completo');
    }

    // Verificar fotos mínimas
    const fotoCount = await this.vistoriaRepository.countFotos(vistoriaId);
    if (fotoCount < 3) {
      throw new Error('Mínimo de 3 fotos obrigatório');
    }

    // Gerar protocolo
    const protocolo = await this.generateProtocolo();

    // Atualizar vistoria
    const updatedVistoria = await this.vistoriaRepository.update(vistoriaId, {
      status: 'aguardando_aprovacao',
      protocolo,
      observacoesGerais,
      dataConclusao: new Date()
    });

    return updatedVistoria;
  }

  async aprovar(
    vistoriaId: string, 
    aprovada: boolean, 
    comentarios: string, 
    userId: string
  ): Promise<Vistoria> {
    const vistoria = await this.vistoriaRepository.findById(vistoriaId);
    
    if (!vistoria) {
      throw new Error('Vistoria não encontrada');
    }

    // Verificar se é admin
    const user = await this.userRepository.findById(userId);
    if (user?.role !== 'admin') {
      throw new Error('Apenas administradores podem aprovar vistorias');
    }

    // Atualizar status
    const status = aprovada ? 'aprovada' : 'reprovada';
    const statusAprovacao = aprovada ? 'aprovada' : 'reprovada';

    const updatedVistoria = await this.vistoriaRepository.update(vistoriaId, {
      status,
      statusAprovacao,
      comentariosAprovacao: comentarios,
      dataAprovacao: new Date(),
      aprovadoPor: userId
    });

    return updatedVistoria;
  }

  private async calculateProgress(vistoriaId: string): Promise<{
    progresso: number;
    totalItens: number;
    itensRespondidos: number;
  }> {
    const vistoria = await this.vistoriaRepository.findById(vistoriaId);
    const checklist = await this.checklistService.getByTipoOcupacao(
      vistoria.edificacao.tipoOcupacao
    );

    const itensObrigatorios = checklist.filter(item => item.obrigatorio);
    const respostas = await this.vistoriaRepository.getChecklistResponses(vistoriaId);
    
    const itensRespondidos = respostas.filter(response => 
      itensObrigatorios.some(item => item.id === response.checklistItemId)
    );

    const progresso = itensObrigatorios.length > 0 
      ? Math.round((itensRespondidos.length / itensObrigatorios.length) * 100)
      : 0;

    return {
      progresso,
      totalItens: checklist.length,
      itensRespondidos: respostas.length
    };
  }

  private calculatePrazoVencimento(): Date {
    const prazo = new Date();
    prazo.setDate(prazo.getDate() + 30); // 30 dias
    return prazo;
  }

  private async generateProtocolo(): Promise<string> {
    const now = new Date();
    const year = now.getFullYear();
    const dayOfYear = Math.floor((now.getTime() - new Date(year, 0, 0).getTime()) / 86400000);
    const sequence = await this.vistoriaRepository.getNextSequence();
    
    return `VIST-${year}-${dayOfYear.toString().padStart(3, '0')}-${sequence.toString().padStart(4, '0')}`;
  }
}
```

**Características**:
- Lógica de negócio centralizada
- Validações de regras de negócio
- Orquestração de múltiplos repositories
- Cálculos e transformações de dados
- Geração de protocolos e códigos

## Camada de Dados

### Repositories (Repositórios)

**Localização**: `src/repositories/`

**Responsabilidades**:
- Abstrair acesso aos dados
- Implementar operações CRUD
- Executar queries específicas
- Gerenciar transações

**Estrutura**:
```typescript
// src/repositories/VistoriaRepository.ts
import { Vistoria, ChecklistResponse, Foto } from '../types';

export class VistoriaRepository {
  private vistorias: Vistoria[] = [];

  async findAll(filters: {
    status?: string;
    responsavelTecnicoId?: string;
    page: number;
    limit: number;
  }): Promise<Vistoria[]> {
    let filteredVistorias = [...this.vistorias];

    // Aplicar filtros
    if (filters.status) {
      filteredVistorias = filteredVistorias.filter(v => v.status === filters.status);
    }

    if (filters.responsavelTecnicoId) {
      filteredVistorias = filteredVistorias.filter(
        v => v.responsavelTecnicoId === filters.responsavelTecnicoId
      );
    }

    // Aplicar paginação
    const startIndex = (filters.page - 1) * filters.limit;
    const endIndex = startIndex + filters.limit;

    return filteredVistorias.slice(startIndex, endIndex);
  }

  async findById(id: string): Promise<Vistoria | null> {
    return this.vistorias.find(v => v.id === id) || null;
  }

  async create(data: Omit<Vistoria, 'id'>): Promise<Vistoria> {
    const vistoria: Vistoria = {
      id: generateId(),
      ...data
    };

    this.vistorias.push(vistoria);
    return vistoria;
  }

  async update(id: string, data: Partial<Vistoria>): Promise<Vistoria> {
    const index = this.vistorias.findIndex(v => v.id === id);
    
    if (index === -1) {
      throw new Error('Vistoria não encontrada');
    }

    this.vistorias[index] = { ...this.vistorias[index], ...data };
    return this.vistorias[index];
  }

  async delete(id: string): Promise<boolean> {
    const index = this.vistorias.findIndex(v => v.id === id);
    
    if (index === -1) {
      return false;
    }

    this.vistorias.splice(index, 1);
    return true;
  }

  async updateChecklistResponse(
    vistoriaId: string, 
    response: ChecklistResponse
  ): Promise<void> {
    const vistoria = await this.findById(vistoriaId);
    
    if (!vistoria) {
      throw new Error('Vistoria não encontrada');
    }

    const existingIndex = vistoria.checklist.findIndex(
      r => r.checklistItemId === response.checklistItemId
    );

    if (existingIndex >= 0) {
      vistoria.checklist[existingIndex] = response;
    } else {
      vistoria.checklist.push(response);
    }
  }

  async addFoto(vistoriaId: string, foto: Foto): Promise<void> {
    const vistoria = await this.findById(vistoriaId);
    
    if (!vistoria) {
      throw new Error('Vistoria não encontrada');
    }

    vistoria.fotos.push(foto);
  }

  async removeFoto(vistoriaId: string, fotoId: string): Promise<void> {
    const vistoria = await this.findById(vistoriaId);
    
    if (!vistoria) {
      throw new Error('Vistoria não encontrada');
    }

    vistoria.fotos = vistoria.fotos.filter(f => f.id !== fotoId);
  }

  async countFotos(vistoriaId: string): Promise<number> {
    const vistoria = await this.findById(vistoriaId);
    return vistoria?.fotos.length || 0;
  }

  async getChecklistResponses(vistoriaId: string): Promise<ChecklistResponse[]> {
    const vistoria = await this.findById(vistoriaId);
    return vistoria?.checklist || [];
  }

  async getNextSequence(): Promise<number> {
    // Em implementação real, isso seria uma query ao banco
    return this.vistorias.length + 1;
  }
}
```

**Características**:
- Interface consistente para acesso aos dados
- Operações CRUD padronizadas
- Filtros e paginação
- Operações específicas do domínio
- Abstração da fonte de dados

### Models/Interfaces (Modelos)

**Localização**: `src/types/`

**Responsabilidades**:
- Definir estruturas de dados
- Validação de tipos
- Documentação de entidades
- Contratos de API

**Estrutura**:
```typescript
// src/types/index.ts
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'responsavel_tecnico';
  crea?: string;
  telefone?: string;
  status: 'ativo' | 'inativo' | 'pendente';
  createdAt: Date;
}

export interface Vistoria {
  id: string;
  edificacao: Edificacao;
  checklist: ChecklistResponse[];
  fotos: Foto[];
  status: 'aguardando_responsavel' | 'em_execucao' | 'aguardando_aprovacao' | 'aprovada' | 'reprovada';
  protocolo?: string;
  dataInicio: Date;
  dataConclusao?: Date;
  observacoesGerais?: string;
  responsavelTecnicoId?: string;
  prazoVencimento?: Date;
  dataAtribuicao?: Date;
  statusAprovacao?: 'pendente' | 'aprovada' | 'reprovada' | 'correcao_solicitada';
  comentariosAprovacao?: string;
  dataAprovacao?: Date;
  aprovadoPor?: string;
}

export interface ChecklistResponse {
  id: string;
  checklistItemId: string;
  resposta: string;
  observacao?: string;
  dataResposta: Date;
}

export interface Foto {
  id: string;
  url: string;
  latitude: number;
  longitude: number;
  timestamp: Date;
  descricao?: string;
}

// ... outras interfaces
```

## Camada de Infraestrutura

### Middlewares

**Localização**: `src/middlewares/`

**Responsabilidades**:
- Interceptar requisições
- Aplicar validações
- Gerenciar autenticação
- Tratar erros

#### Auth Middleware

```typescript
// src/middlewares/auth.ts
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

export const authMiddleware = (
  req: AuthenticatedRequest, 
  res: Response, 
  next: NextFunction
): void => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      res.status(401).json({
        success: false,
        error: 'Token de acesso necessário'
      });
      return;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    req.user = decoded;
    
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      error: 'Token inválido'
    });
  }
};
```

#### Validation Middleware

```typescript
// src/middlewares/validation.ts
import { Request, Response, NextFunction } from 'express';

export const validationMiddleware = (schema: any) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const { error } = schema.validate(req.body);
      
      if (error) {
        res.status(400).json({
          success: false,
          error: error.details[0].message
        });
        return;
      }
      
      next();
    } catch (err) {
      res.status(500).json({
        success: false,
        error: 'Erro de validação'
      });
    }
  };
};
```

#### Error Handler

```typescript
// src/middlewares/errorHandler.ts
import { Request, Response, NextFunction } from 'express';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error('Error:', err);

  // Erro de validação
  if (err.name === 'ValidationError') {
    res.status(400).json({
      success: false,
      error: err.message
    });
    return;
  }

  // Erro de autorização
  if (err.name === 'UnauthorizedError') {
    res.status(401).json({
      success: false,
      error: 'Não autorizado'
    });
    return;
  }

  // Erro genérico
  res.status(500).json({
    success: false,
    error: 'Erro interno do servidor'
  });
};
```

### Security

**Configurações de Segurança**:

```typescript
// src/middlewares/security.ts
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';

// Helmet para headers de segurança
export const helmetConfig = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
});

// CORS configurado
export const corsConfig = cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});

// Rate limiting
export const rateLimitConfig = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // máximo 100 requisições por IP
  message: {
    success: false,
    error: 'Muitas requisições, tente novamente em 15 minutos'
  }
});

// Rate limiting para login
export const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 10, // máximo 10 tentativas de login
  message: {
    success: false,
    error: 'Muitas tentativas de login, tente novamente em 15 minutos'
  }
});
```

## Fluxo de Requisição Completo

### Diagrama de Sequência

```mermaid
sequenceDiagram
    participant Client as Cliente
    participant Middleware as Middleware
    participant Route as Route
    participant Controller as Controller
    participant Service as Service
    participant Repository as Repository
    participant Data as Dados
    
    Client->>Middleware: Requisição HTTP
    Middleware->>Middleware: Rate Limiting
    Middleware->>Middleware: CORS Check
    Middleware->>Middleware: Helmet Headers
    Middleware->>Middleware: Auth Validation
    Middleware->>Route: Requisição Validada
    
    Route->>Controller: Chamada do Método
    Controller->>Controller: Input Validation
    Controller->>Service: Business Logic Call
    Service->>Service: Business Rules
    Service->>Repository: Data Operation
    Repository->>Data: Query/Update
    Data-->>Repository: Result
    Repository-->>Service: Processed Data
    Service-->>Controller: Business Result
    Controller-->>Route: Formatted Response
    Route-->>Middleware: HTTP Response
    Middleware-->>Client: Final Response
```

### Exemplo de Fluxo Completo

```typescript
// 1. Cliente faz requisição
POST /api/vistorias/123/checklist
Authorization: Bearer <token>
Content-Type: application/json
{
  "responses": [
    {
      "checklistItemId": "check-001",
      "resposta": "sim",
      "observacao": "Sistema funcionando"
    }
  ]
}

// 2. Middlewares processam
// - Rate limiting: OK
// - CORS: OK
// - Helmet: Headers aplicados
// - Auth: Token válido, user extraído

// 3. Route mapeia para controller
router.put('/:id/checklist', vistoriaController.updateChecklist);

// 4. Controller processa
async updateChecklist(req: Request, res: Response) {
  const { id } = req.params;
  const { responses } = req.body;
  const userId = req.user?.id;
  
  const result = await this.vistoriaService.updateChecklist(id, responses, userId);
  res.json({ success: true, data: result });
}

// 5. Service executa lógica de negócio
async updateChecklist(vistoriaId, responses, userId) {
  // Validar vistoria
  const vistoria = await this.vistoriaRepository.findById(vistoriaId);
  
  // Verificar permissão
  if (vistoria.responsavelTecnicoId !== userId) {
    throw new Error('Acesso negado');
  }
  
  // Validar respostas
  await this.checklistService.validateResponses(responses);
  
  // Atualizar dados
  for (const response of responses) {
    await this.vistoriaRepository.updateChecklistResponse(vistoriaId, response);
  }
  
  // Calcular progresso
  const progresso = await this.calculateProgress(vistoriaId);
  return progresso;
}

// 6. Repository atualiza dados
async updateChecklistResponse(vistoriaId, response) {
  const vistoria = await this.findById(vistoriaId);
  const existingIndex = vistoria.checklist.findIndex(
    r => r.checklistItemId === response.checklistItemId
  );
  
  if (existingIndex >= 0) {
    vistoria.checklist[existingIndex] = response;
  } else {
    vistoria.checklist.push(response);
  }
}

// 7. Resposta formatada
{
  "success": true,
  "data": {
    "progresso": 75,
    "totalItens": 4,
    "itensRespondidos": 3
  }
}
```

## Padrões Implementados

### 1. Repository Pattern

```typescript
// Interface base para repositories
interface Repository<T> {
  findAll(filters?: any): Promise<T[]>;
  findById(id: string): Promise<T | null>;
  create(data: Omit<T, 'id'>): Promise<T>;
  update(id: string, data: Partial<T>): Promise<T>;
  delete(id: string): Promise<boolean>;
}
```

### 2. Service Layer Pattern

```typescript
// Services encapsulam lógica de negócio
class VistoriaService {
  // Orquestra múltiplos repositories
  // Aplica regras de negócio
  // Valida dados
  // Coordena operações complexas
}
```

### 3. Dependency Injection

```typescript
// Controllers recebem services via construtor
class VistoriaController {
  constructor(
    private vistoriaService: VistoriaService,
    private checklistService: ChecklistService
  ) {}
}
```

### 4. Error Handling

```typescript
// Tratamento consistente de erros
try {
  const result = await service.operation();
  res.json({ success: true, data: result });
} catch (error) {
  res.status(400).json({
    success: false,
    error: error.message
  });
}
```

## Conclusão

A arquitetura em camadas do backend fornece:

- **Separação de Responsabilidades**: Cada camada tem função específica
- **Manutenibilidade**: Código organizado e bem estruturado
- **Testabilidade**: Componentes isolados e testáveis
- **Escalabilidade**: Fácil adição de novas funcionalidades
- **Segurança**: Múltiplas camadas de proteção
- **Performance**: Otimizações em cada camada

Esta arquitetura garante um sistema robusto, seguro e eficiente para o gerenciamento de vistorias digitais.
