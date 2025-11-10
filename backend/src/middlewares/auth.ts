import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/AuthService';
import { User } from '../types';

// Estender o tipo Request para incluir user
declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

export class AuthMiddleware {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  async authenticate(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authHeader = req.headers.authorization;
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({
          success: false,
          error: 'Token de acesso não fornecido',
          message: 'É necessário fornecer um token de autenticação'
        });
        return;
      }

      const token = authHeader.substring(7); // Remove 'Bearer '
      const user = await this.authService.validateToken(token);

      if (!user) {
        res.status(401).json({
          success: false,
          error: 'Token inválido ou expirado',
          message: 'Faça login novamente'
        });
        return;
      }

      req.user = user;
      next();
    } catch (error) {
      console.error('Erro na autenticação:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno na autenticação',
        message: 'Tente novamente mais tarde'
      });
    }
  }

  requireRole(roles: string[]) {
    return (req: Request, res: Response, next: NextFunction): void => {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Usuário não autenticado',
          message: 'É necessário estar logado'
        });
        return;
      }

      if (!roles.includes(req.user.role)) {
        res.status(403).json({
          success: false,
          error: 'Acesso negado',
          message: 'Você não tem permissão para acessar este recurso'
        });
        return;
      }

      next();
    };
  }

  optionalAuth(req: Request, res: Response, next: NextFunction): void {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      next();
      return;
    }

    const token = authHeader.substring(7);
    this.authService.validateToken(token)
      .then(user => {
        req.user = user || undefined;
        next();
      })
      .catch(() => {
        next();
      });
  }

  requireAdmin(req: Request, res: Response, next: NextFunction): void {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Usuário não autenticado',
        message: 'É necessário estar logado'
      });
      return;
    }

    if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
      res.status(403).json({
        success: false,
        error: 'Acesso negado',
        message: 'Apenas administradores podem acessar este recurso'
      });
      return;
    }

    next();
  }

  requireSuperAdmin(req: Request, res: Response, next: NextFunction): void {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Usuário não autenticado',
        message: 'É necessário estar logado'
      });
      return;
    }

    if (req.user.role !== 'super_admin') {
      res.status(403).json({
        success: false,
        error: 'Acesso negado',
        message: 'Apenas super administradores podem acessar este recurso'
      });
      return;
    }

    next();
  }
}
