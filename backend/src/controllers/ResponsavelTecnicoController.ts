import { Request, Response } from 'express';
import { ResponsavelTecnicoService } from '../services/ResponsavelTecnicoService';
import { User } from '../types';

export class ResponsavelTecnicoController {
  private responsavelTecnicoService: ResponsavelTecnicoService;

  constructor() {
    this.responsavelTecnicoService = new ResponsavelTecnicoService();
  }

  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const responsaveis = this.responsavelTecnicoService.getAll();
      
      res.json({
        success: true,
        data: responsaveis,
        message: 'Responsáveis técnicos listados com sucesso'
      });
    } catch (error) {
      console.error('Erro ao listar responsáveis técnicos:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno do servidor',
        message: 'Não foi possível listar os responsáveis técnicos'
      });
    }
  }

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const responsavel = this.responsavelTecnicoService.getById(id);

      if (!responsavel) {
        res.status(404).json({
          success: false,
          error: 'Responsável técnico não encontrado',
          message: 'O responsável técnico solicitado não existe'
        });
        return;
      }

      res.json({
        success: true,
        data: responsavel,
        message: 'Responsável técnico encontrado'
      });
    } catch (error) {
      console.error('Erro ao buscar responsável técnico:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno do servidor',
        message: 'Não foi possível buscar o responsável técnico'
      });
    }
  }

  async create(req: Request, res: Response): Promise<void> {
    try {
      const userData = req.body;

      // Validar dados
      const validation = this.responsavelTecnicoService.validateUserData(userData);
      if (!validation.isValid) {
        res.status(400).json({
          success: false,
          error: 'Dados inválidos',
          message: 'Verifique os dados fornecidos',
          details: validation.errors
        });
        return;
      }

      const newResponsavel = this.responsavelTecnicoService.create(userData);

      res.status(201).json({
        success: true,
        data: newResponsavel,
        message: 'Responsável técnico criado com sucesso'
      });
    } catch (error) {
      console.error('Erro ao criar responsável técnico:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno do servidor',
        message: 'Não foi possível criar o responsável técnico'
      });
    }
  }

  async update(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userData = req.body;

      // Validar dados
      const validation = this.responsavelTecnicoService.validateUserData({ ...userData, id });
      if (!validation.isValid) {
        res.status(400).json({
          success: false,
          error: 'Dados inválidos',
          message: 'Verifique os dados fornecidos',
          details: validation.errors
        });
        return;
      }

      const updatedResponsavel = this.responsavelTecnicoService.update(id, userData);

      if (!updatedResponsavel) {
        res.status(404).json({
          success: false,
          error: 'Responsável técnico não encontrado',
          message: 'O responsável técnico solicitado não existe'
        });
        return;
      }

      res.json({
        success: true,
        data: updatedResponsavel,
        message: 'Responsável técnico atualizado com sucesso'
      });
    } catch (error) {
      console.error('Erro ao atualizar responsável técnico:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno do servidor',
        message: 'Não foi possível atualizar o responsável técnico'
      });
    }
  }

  async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const deleted = this.responsavelTecnicoService.delete(id);

      if (!deleted) {
        res.status(404).json({
          success: false,
          error: 'Responsável técnico não encontrado',
          message: 'O responsável técnico solicitado não existe'
        });
        return;
      }

      res.json({
        success: true,
        message: 'Responsável técnico desativado com sucesso'
      });
    } catch (error) {
      console.error('Erro ao desativar responsável técnico:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno do servidor',
        message: 'Não foi possível desativar o responsável técnico'
      });
    }
  }

  async getAtivos(req: Request, res: Response): Promise<void> {
    try {
      const responsaveisAtivos = this.responsavelTecnicoService.getAtivos();
      
      res.json({
        success: true,
        data: responsaveisAtivos,
        message: 'Responsáveis técnicos ativos listados com sucesso'
      });
    } catch (error) {
      console.error('Erro ao listar responsáveis técnicos ativos:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno do servidor',
        message: 'Não foi possível listar os responsáveis técnicos ativos'
      });
    }
  }
}
