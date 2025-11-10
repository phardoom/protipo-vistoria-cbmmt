import { Request, Response } from 'express';
import { AuthService } from '../services/AuthService';
import { ApiResponse, LoginRequest, LoginResponse, User } from '../types';

export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  async login(req: Request, res: Response): Promise<void> {
    try {
      const credentials: LoginRequest = req.body;
      const result: LoginResponse = await this.authService.login(credentials);

      res.json({
        success: true,
        data: result,
        message: 'Login realizado com sucesso'
      } as ApiResponse<LoginResponse>);
    } catch (error) {
      console.error('Erro no login:', error);
      res.status(401).json({
        success: false,
        error: 'Falha na autenticação',
        message: error instanceof Error ? error.message : 'Credenciais inválidas'
      } as ApiResponse<null>);
    }
  }

  async me(req: Request, res: Response): Promise<void> {
    try {
      const user: User = req.user!;

      res.json({
        success: true,
        data: user,
        message: 'Usuário autenticado'
      } as ApiResponse<User>);
    } catch (error) {
      console.error('Erro ao buscar usuário:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno',
        message: 'Erro ao buscar dados do usuário'
      } as ApiResponse<null>);
    }
  }

  async logout(req: Request, res: Response): Promise<void> {
    try {
      // Em um sistema real, invalidaria o token aqui
      res.json({
        success: true,
        message: 'Logout realizado com sucesso'
      } as ApiResponse<null>);
    } catch (error) {
      console.error('Erro no logout:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno',
        message: 'Erro ao realizar logout'
      } as ApiResponse<null>);
    }
  }
}
