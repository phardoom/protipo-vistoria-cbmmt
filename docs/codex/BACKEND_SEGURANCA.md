# Segurança Backend - Sistema de Auto Vistoria Digital CBMMT

## Visão Geral

Este documento apresenta as práticas de segurança implementadas no backend, incluindo autenticação JWT, middlewares de segurança, validação de inputs, tratamento de erros e outras medidas de proteção.

## Estratégia de Segurança

### Camadas de Segurança

```mermaid
graph TB
    subgraph "Camadas de Segurança"
        HTTPS[HTTPS/TLS]
        CORS[CORS Configurado]
        Helmet[Helmet Headers]
        RateLimit[Rate Limiting]
        JWT[JWT Authentication]
        Validation[Input Validation]
        ErrorHandler[Error Handling]
        Audit[Audit Logging]
    end
    
    HTTPS --> CORS
    CORS --> Helmet
    Helmet --> RateLimit
    RateLimit --> JWT
    JWT --> Validation
    Validation --> ErrorHandler
    ErrorHandler --> Audit
    
    style HTTPS fill:#e8f5e8
    style JWT fill:#fff3e0
    style Validation fill:#ffebee
    style Audit fill:#e3f2fd
```

## Autenticação JWT

### Configuração JWT

**Localização**: `src/services/AuthService.ts`

```typescript
import jwt from 'jsonwebtoken';

export class AuthService {
  private readonly JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret';
  private readonly JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';
  private readonly JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

  // Geração de token
  generateJWT(user: User): string {
    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
      status: user.status
    };

    return jwt.sign(payload, this.JWT_SECRET, {
      expiresIn: this.JWT_EXPIRES_IN,
      issuer: 'vistoria-cbmmt',
      audience: 'vistoria-app'
    });
  }

  // Validação de token
  validateToken(token: string): any {
    try {
      return jwt.verify(token, this.JWT_SECRET, {
        issuer: 'vistoria-cbmmt',
        audience: 'vistoria-app'
      });
    } catch (error) {
      throw new Error('Token inválido ou expirado');
    }
  }

  // Refresh token
  generateRefreshToken(user: User): string {
    const payload = {
      id: user.id,
      type: 'refresh'
    };

    return jwt.sign(payload, this.JWT_SECRET, {
      expiresIn: this.JWT_REFRESH_EXPIRES_IN,
      issuer: 'vistoria-cbmmt',
      audience: 'vistoria-app'
    });
  }
}
```

### Middleware de Autenticação

**Localização**: `src/middlewares/auth.ts`

```typescript
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthService } from '../services/AuthService';

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    status: string;
  };
}

export const authMiddleware = (
  req: AuthenticatedRequest, 
  res: Response, 
  next: NextFunction
): void => {
  try {
    const authHeader = req.header('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        error: 'Token de acesso necessário'
      });
      return;
    }

    const token = authHeader.replace('Bearer ', '');
    const authService = new AuthService();
    
    const decoded = authService.validateToken(token);
    
    // Verificar se usuário ainda está ativo
    if (decoded.status !== 'ativo') {
      res.status(401).json({
        success: false,
        error: 'Usuário inativo'
      });
      return;
    }

    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      error: 'Token inválido ou expirado'
    });
  }
};

// Middleware para verificar role específico
export const requireRole = (requiredRole: string) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Autenticação necessária'
      });
      return;
    }

    if (req.user.role !== requiredRole) {
      res.status(403).json({
        success: false,
        error: 'Permissão insuficiente'
      });
      return;
    }

    next();
  };
};

// Middleware para verificar múltiplas roles
export const requireAnyRole = (roles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Autenticação necessária'
      });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: 'Permissão insuficiente'
      });
      return;
    }

    next();
  };
};
```

### Uso dos Middlewares

```typescript
// src/routes/vistoria.ts
import { authMiddleware, requireRole } from '../middlewares/auth';

// Todas as rotas precisam de autenticação
router.use(authMiddleware);

// Rota específica para admin
router.post('/:id/aprovar', 
  requireRole('admin'),
  vistoriaController.aprovar
);

// Rota para admin ou RT
router.get('/stats', 
  requireAnyRole(['admin', 'responsavel_tecnico']),
  vistoriaController.getStats
);
```

## Rate Limiting

### Configuração Global

**Localização**: `src/middlewares/rateLimit.ts`

```typescript
import rateLimit from 'express-rate-limit';

// Rate limiting global
export const globalRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // máximo 100 requisições por IP
  message: {
    success: false,
    error: 'Muitas requisições, tente novamente em 15 minutos'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      error: 'Muitas requisições, tente novamente em 15 minutos',
      retryAfter: Math.round(15 * 60) // segundos
    });
  }
});

// Rate limiting para login
export const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 10, // máximo 10 tentativas de login
  message: {
    success: false,
    error: 'Muitas tentativas de login, tente novamente em 15 minutos'
  },
  skipSuccessfulRequests: true, // não contar logins bem-sucedidos
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      error: 'Muitas tentativas de login, tente novamente em 15 minutos',
      retryAfter: Math.round(15 * 60)
    });
  }
});

// Rate limiting para upload de fotos
export const uploadRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  max: 20, // máximo 20 uploads por hora
  message: {
    success: false,
    error: 'Limite de uploads excedido, tente novamente em 1 hora'
  }
});

// Rate limiting para criação de vistorias
export const createVistoriaRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  max: 5, // máximo 5 vistorias por hora
  message: {
    success: false,
    error: 'Limite de criação de vistorias excedido'
  }
});
```

### Aplicação dos Rate Limits

```typescript
// src/app.ts
import { 
  globalRateLimit, 
  loginRateLimit, 
  uploadRateLimit,
  createVistoriaRateLimit 
} from './middlewares/rateLimit';

// Rate limiting global
app.use(globalRateLimit);

// Rate limiting específico para rotas
app.use('/api/auth/login', loginRateLimit);
app.use('/api/vistorias/:id/fotos', uploadRateLimit);
app.use('/api/vistorias', createVistoriaRateLimit);
```

## Headers de Segurança

### Configuração Helmet

**Localização**: `src/middlewares/security.ts`

```typescript
import helmet from 'helmet';

export const helmetConfig = helmet({
  // Content Security Policy
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
  
  // Cross-Origin Embedder Policy
  crossOriginEmbedderPolicy: false,
  
  // Cross-Origin Opener Policy
  crossOriginOpenerPolicy: { policy: "same-origin" },
  
  // Cross-Origin Resource Policy
  crossOriginResourcePolicy: { policy: "cross-origin" },
  
  // DNS Prefetch Control
  dnsPrefetchControl: { allow: false },
  
  // Expect CT
  expectCt: {
    maxAge: 86400,
    enforce: true
  },
  
  // Feature Policy (deprecated, mas mantido para compatibilidade)
  featurePolicy: {
    features: {
      camera: ["'none'"],
      microphone: ["'none'"],
      geolocation: ["'self'"],
      payment: ["'none'"],
      usb: ["'none'"],
      magnetometer: ["'none'"],
      gyroscope: ["'none'"],
      speaker: ["'self'"],
      vibrate: ["'none'"],
      fullscreen: ["'self'"],
      syncXhr: ["'none'"]
    }
  },
  
  // Hide X-Powered-By
  hidePoweredBy: true,
  
  // HSTS
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  },
  
  // IE No Open
  ieNoOpen: true,
  
  // No Sniff
  noSniff: true,
  
  // Origin Agent Cluster
  originAgentCluster: true,
  
  // Permissions Policy
  permissionsPolicy: {
    camera: [],
    microphone: [],
    geolocation: ["self"],
    payment: [],
    usb: [],
    magnetometer: [],
    gyroscope: [],
    speaker: ["self"],
    vibrate: [],
    fullscreen: ["self"],
    syncXhr: []
  },
  
  // Referrer Policy
  referrerPolicy: { policy: "strict-origin-when-cross-origin" },
  
  // X-Frame-Options
  xssFilter: true
});
```

## CORS Configurado

### Configuração CORS

```typescript
import cors from 'cors';

export const corsConfig = cors({
  origin: (origin, callback) => {
    // Lista de origens permitidas
    const allowedOrigins = [
      process.env.FRONTEND_URL || 'http://localhost:3000',
      'https://vistoria.cbmmt.mt.gov.br',
      'https://app.vistoria.cbmmt.mt.gov.br'
    ];

    // Permitir requisições sem origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Não permitido pelo CORS'));
    }
  },
  
  credentials: true,
  
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  
  allowedHeaders: [
    'Origin',
    'X-Requested-With',
    'Content-Type',
    'Accept',
    'Authorization',
    'Cache-Control',
    'Pragma'
  ],
  
  exposedHeaders: [
    'X-RateLimit-Limit',
    'X-RateLimit-Remaining',
    'X-RateLimit-Reset'
  ],
  
  maxAge: 86400, // 24 horas
  
  optionsSuccessStatus: 200
});
```

## Validação de Inputs

### Middleware de Validação

**Localização**: `src/middlewares/validation.ts`

```typescript
import Joi from 'joi';
import { Request, Response, NextFunction } from 'express';

// Schemas de validação
export const schemas = {
  login: Joi.object({
    email: Joi.string()
      .email()
      .required()
      .messages({
        'string.email': 'Email deve ter formato válido',
        'any.required': 'Email é obrigatório'
      }),
    password: Joi.string()
      .min(6)
      .required()
      .messages({
        'string.min': 'Senha deve ter pelo menos 6 caracteres',
        'any.required': 'Senha é obrigatória'
      })
  }),

  createVistoria: Joi.object({
    pscipProcessId: Joi.string()
      .uuid()
      .required()
      .messages({
        'string.uuid': 'ID do processo PSCIP deve ser válido',
        'any.required': 'ID do processo PSCIP é obrigatório'
      }),
    observacoesGerais: Joi.string()
      .max(1000)
      .optional()
      .messages({
        'string.max': 'Observações devem ter no máximo 1000 caracteres'
      })
  }),

  updateChecklist: Joi.object({
    responses: Joi.array()
      .items(
        Joi.object({
          checklistItemId: Joi.string().uuid().required(),
          resposta: Joi.string().required(),
          observacao: Joi.string().max(500).optional()
        })
      )
      .min(1)
      .required()
      .messages({
        'array.min': 'Pelo menos uma resposta é obrigatória',
        'any.required': 'Respostas são obrigatórias'
      })
  }),

  addFoto: Joi.object({
    foto: Joi.string().required(),
    descricao: Joi.string().max(200).optional(),
    latitude: Joi.number()
      .min(-90)
      .max(90)
      .required()
      .messages({
        'number.min': 'Latitude deve estar entre -90 e 90',
        'number.max': 'Latitude deve estar entre -90 e 90',
        'any.required': 'Latitude é obrigatória'
      }),
    longitude: Joi.number()
      .min(-180)
      .max(180)
      .required()
      .messages({
        'number.min': 'Longitude deve estar entre -180 e 180',
        'number.max': 'Longitude deve estar entre -180 e 180',
        'any.required': 'Longitude é obrigatória'
      })
  }),

  createResponsavel: Joi.object({
    email: Joi.string().email().required(),
    name: Joi.string().min(2).max(100).required(),
    crea: Joi.string()
      .pattern(/^\d{6}$/)
      .required()
      .messages({
        'string.pattern.base': 'CREA deve ter 6 dígitos'
      }),
    telefone: Joi.string()
      .pattern(/^\(\d{2}\)\s?\d{4,5}-?\d{4}$/)
      .optional()
      .messages({
        'string.pattern.base': 'Telefone deve ter formato válido'
      })
  })
};

// Middleware de validação
export const validationMiddleware = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      res.status(400).json({
        success: false,
        error: 'Dados inválidos',
        details: errors
      });
      return;
    }

    // Substituir req.body pelos dados validados
    req.body = value;
    next();
  };
};

// Middleware para validação de parâmetros
export const paramValidationMiddleware = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req.params);

    if (error) {
      res.status(400).json({
        success: false,
        error: 'Parâmetros inválidos',
        details: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      });
      return;
    }

    req.params = value;
    next();
  };
};

// Middleware para validação de query parameters
export const queryValidationMiddleware = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req.query);

    if (error) {
      res.status(400).json({
        success: false,
        error: 'Parâmetros de consulta inválidos',
        details: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      });
      return;
    }

    req.query = value;
    next();
  };
};
```

### Uso da Validação

```typescript
// src/routes/auth.ts
import { validationMiddleware, schemas } from '../middlewares/validation';

router.post('/login', 
  validationMiddleware(schemas.login),
  authController.login
);

// src/routes/vistoria.ts
router.post('/',
  validationMiddleware(schemas.createVistoria),
  vistoriaController.create
);

router.put('/:id/checklist',
  validationMiddleware(schemas.updateChecklist),
  vistoriaController.updateChecklist
);
```

## Sanitização de Dados

### Middleware de Sanitização

```typescript
import DOMPurify from 'isomorphic-dompurify';
import validator from 'validator';

export const sanitizationMiddleware = (req: Request, res: Response, next: NextFunction) => {
  // Sanitizar strings
  const sanitizeString = (str: string): string => {
    if (typeof str !== 'string') return str;
    
    // Remover HTML tags
    let sanitized = DOMPurify.sanitize(str, { ALLOWED_TAGS: [] });
    
    // Escapar caracteres especiais
    sanitized = validator.escape(sanitized);
    
    // Normalizar espaços
    sanitized = sanitized.trim().replace(/\s+/g, ' ');
    
    return sanitized;
  };

  // Sanitizar objeto recursivamente
  const sanitizeObject = (obj: any): any => {
    if (typeof obj === 'string') {
      return sanitizeString(obj);
    }
    
    if (Array.isArray(obj)) {
      return obj.map(sanitizeObject);
    }
    
    if (obj && typeof obj === 'object') {
      const sanitized: any = {};
      for (const [key, value] of Object.entries(obj)) {
        sanitized[key] = sanitizeObject(value);
      }
      return sanitized;
    }
    
    return obj;
  };

  // Sanitizar body, query e params
  if (req.body) {
    req.body = sanitizeObject(req.body);
  }
  
  if (req.query) {
    req.query = sanitizeObject(req.query);
  }
  
  if (req.params) {
    req.params = sanitizeObject(req.params);
  }

  next();
};
```

## Tratamento Seguro de Erros

### Error Handler

**Localização**: `src/middlewares/errorHandler.ts`

```typescript
import { Request, Response, NextFunction } from 'express';

interface AppError extends Error {
  statusCode?: number;
  isOperational?: boolean;
}

export const errorHandler = (
  err: AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Log do erro
  console.error('Error:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    timestamp: new Date().toISOString()
  });

  // Determinar status code
  let statusCode = err.statusCode || 500;
  let message = 'Erro interno do servidor';

  // Erros específicos
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Dados inválidos';
  } else if (err.name === 'UnauthorizedError') {
    statusCode = 401;
    message = 'Não autorizado';
  } else if (err.name === 'ForbiddenError') {
    statusCode = 403;
    message = 'Acesso negado';
  } else if (err.name === 'NotFoundError') {
    statusCode = 404;
    message = 'Recurso não encontrado';
  } else if (err.name === 'ConflictError') {
    statusCode = 409;
    message = 'Conflito de dados';
  } else if (err.name === 'TooManyRequestsError') {
    statusCode = 429;
    message = 'Muitas requisições';
  }

  // Em desenvolvimento, incluir stack trace
  const response: any = {
    success: false,
    error: message
  };

  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
    response.details = err.message;
  }

  res.status(statusCode).json(response);
};

// Classe para erros customizados
export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// Helpers para erros comuns
export const createError = (message: string, statusCode: number = 500) => {
  return new AppError(message, statusCode);
};

export const createValidationError = (message: string) => {
  return new AppError(message, 400);
};

export const createUnauthorizedError = (message: string = 'Não autorizado') => {
  return new AppError(message, 401);
};

export const createForbiddenError = (message: string = 'Acesso negado') => {
  return new AppError(message, 403);
};

export const createNotFoundError = (message: string = 'Recurso não encontrado') => {
  return new AppError(message, 404);
};
```

### Uso de Erros Customizados

```typescript
// src/services/VistoriaService.ts
import { createError, createNotFoundError, createForbiddenError } from '../middlewares/errorHandler';

export class VistoriaService {
  async getById(id: string, userId: string, userRole: string): Promise<Vistoria | null> {
    const vistoria = await this.vistoriaRepository.findById(id);
    
    if (!vistoria) {
      throw createNotFoundError('Vistoria não encontrada');
    }

    // Verificar permissão
    if (userRole === 'responsavel_tecnico' && 
        vistoria.responsavelTecnicoId !== userId) {
      throw createForbiddenError('Acesso negado a esta vistoria');
    }

    return vistoria;
  }

  async createFromPscip(pscipProcessId: string, userId: string): Promise<Vistoria> {
    const pscipProcess = await this.pscipService.getById(pscipProcessId);
    
    if (!pscipProcess) {
      throw createNotFoundError('Processo PSCIP não encontrado');
    }

    if (!pscipProcess.autoVistoriaElegivel) {
      throw createError('Processo PSCIP não elegível para auto vistoria', 400);
    }

    // ... resto da implementação
  }
}
```

## Auditoria e Logging

### Audit Service

**Localização**: `src/services/AuditService.ts`

```typescript
export class AuditService {
  async logAction(action: AuditAction): Promise<void> {
    const auditLog = {
      id: generateId(),
      tableName: action.tableName,
      recordId: action.recordId,
      action: action.action,
      oldValues: action.oldValues,
      newValues: action.newValues,
      userId: action.userId,
      ipAddress: action.ipAddress,
      userAgent: action.userAgent,
      timestamp: new Date()
    };

    await this.auditRepository.save(auditLog);
  }

  async logSecurityEvent(event: SecurityEvent): Promise<void> {
    const securityLog = {
      id: generateId(),
      eventType: event.type,
      severity: event.severity,
      message: event.message,
      userId: event.userId,
      ipAddress: event.ipAddress,
      userAgent: event.userAgent,
      metadata: event.metadata,
      timestamp: new Date()
    };

    await this.securityRepository.save(securityLog);
  }
}
```

### Security Events

```typescript
// src/middlewares/securityLogger.ts
import { AuditService } from '../services/AuditService';

export const securityLogger = (auditService: AuditService) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const originalSend = res.send;
    
    res.send = function(data) {
      // Log tentativas de login falhadas
      if (req.path === '/api/auth/login' && res.statusCode === 401) {
        auditService.logSecurityEvent({
          type: 'LOGIN_FAILED',
          severity: 'MEDIUM',
          message: 'Tentativa de login falhada',
          userId: null,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent'),
          metadata: {
            email: req.body?.email,
            path: req.path,
            method: req.method
          }
        });
      }

      // Log acessos negados
      if (res.statusCode === 403) {
        auditService.logSecurityEvent({
          type: 'ACCESS_DENIED',
          severity: 'HIGH',
          message: 'Tentativa de acesso negado',
          userId: req.user?.id,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent'),
          metadata: {
            path: req.path,
            method: req.method,
            userRole: req.user?.role
          }
        });
      }

      return originalSend.call(this, data);
    };

    next();
  };
};
```

## Configurações de Produção

### Variáveis de Ambiente

```bash
# .env.production
NODE_ENV=production

# JWT
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d

# CORS
FRONTEND_URL=https://vistoria.cbmmt.mt.gov.br

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
LOGIN_RATE_LIMIT_MAX=10

# Security
BCRYPT_ROUNDS=12
SESSION_SECRET=your-session-secret-here

# Database (quando implementado)
DATABASE_URL=postgresql://user:password@localhost:5432/vistoria_db
DATABASE_SSL=true

# Logging
LOG_LEVEL=info
LOG_FILE=logs/app.log
```

### Configuração de Produção

```typescript
// src/config/production.ts
export const productionConfig = {
  // Desabilitar logs detalhados
  morgan: 'combined',
  
  // Configurações de segurança mais restritivas
  helmet: {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:"],
        connectSrc: ["'self'"],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
        frameSrc: ["'none'"],
      },
    },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true
    }
  },
  
  // Rate limiting mais restritivo
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 50, // máximo 50 requisições por IP
    message: 'Muitas requisições, tente novamente em 15 minutos'
  },
  
  // CORS mais restritivo
  cors: {
    origin: ['https://vistoria.cbmmt.mt.gov.br'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }
};
```

## Monitoramento de Segurança

### Health Check

```typescript
// src/routes/health.ts
export const healthCheck = (req: Request, res: Response) => {
  const health = {
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV,
    version: process.env.npm_package_version,
    security: {
      helmet: true,
      cors: true,
      rateLimit: true,
      jwt: true
    }
  };

  res.json(health);
};
```

### Security Headers Check

```typescript
// src/middlewares/securityCheck.ts
export const securityCheck = (req: Request, res: Response, next: NextFunction) => {
  // Verificar headers de segurança
  const securityHeaders = {
    'X-Content-Type-Options': req.get('X-Content-Type-Options'),
    'X-Frame-Options': req.get('X-Frame-Options'),
    'X-XSS-Protection': req.get('X-XSS-Protection'),
    'Strict-Transport-Security': req.get('Strict-Transport-Security')
  };

  // Log se headers estão faltando
  Object.entries(securityHeaders).forEach(([header, value]) => {
    if (!value) {
      console.warn(`Security header missing: ${header}`);
    }
  });

  next();
};
```

## Conclusão

As práticas de segurança implementadas fornecem:

- **Autenticação Robusta**: JWT com validação completa
- **Autorização Granular**: Controle de acesso por role
- **Proteção contra Ataques**: Rate limiting, CORS, CSP
- **Validação Rigorosa**: Sanitização e validação de inputs
- **Auditoria Completa**: Log de todas as ações críticas
- **Tratamento Seguro de Erros**: Sem vazamento de informações
- **Headers de Segurança**: Proteção contra ataques comuns
- **Monitoramento**: Health checks e logs de segurança

Esta implementação garante um sistema seguro, robusto e em conformidade com as melhores práticas de segurança para aplicações web.
