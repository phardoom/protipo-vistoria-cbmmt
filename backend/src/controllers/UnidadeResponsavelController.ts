import { Request, Response } from 'express';
import { UnidadeResponsavelService } from '../services/UnidadeResponsavelService';
import { ApiResponse, UnidadeResponsavel, AtribuirResponsavelUnidadeRequest, Unidade, User } from '../types';

export class UnidadeResponsavelController {
  private responsavelService: UnidadeResponsavelService;

  constructor() {
    this.responsavelService = new UnidadeResponsavelService();
  }

  async atribuirResponsavel(req: Request, res: Response): Promise<void> {
    try {
      const { id: unidadeId } = req.params;
      const data: AtribuirResponsavelUnidadeRequest = req.body;

      if (!data.usuarioId) {
        res.status(400).json({
          success: false,
          error: 'Dados inválidos',
          message: 'usuarioId é obrigatório'
        } as ApiResponse<null>);
        return;
      }

      const responsavel = await this.responsavelService.atribuirResponsavel(unidadeId, data);

      res.status(201).json({
        success: true,
        data: responsavel,
        message: 'Responsável atribuído com sucesso'
      } as ApiResponse<UnidadeResponsavel>);
    } catch (error: any) {
      console.error('Erro ao atribuir responsável:', error);
      res.status(400).json({
        success: false,
        error: 'Erro ao atribuir responsável',
        message: error.message || 'Erro desconhecido'
      } as ApiResponse<null>);
    }
  }

  async getResponsaveisDaUnidade(req: Request, res: Response): Promise<void> {
    try {
      const { id: unidadeId } = req.params;
      const responsaveis = await this.responsavelService.getResponsaveisDaUnidade(unidadeId);

      res.json({
        success: true,
        data: responsaveis,
        message: 'Responsáveis listados com sucesso'
      } as ApiResponse<UnidadeResponsavel[]>);
    } catch (error) {
      console.error('Erro ao listar responsáveis:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno',
        message: 'Erro ao listar responsáveis'
      } as ApiResponse<null>);
    }
  }

  async getUnidadesDoUsuario(req: Request, res: Response): Promise<void> {
    try {
      const { id: usuarioId } = req.params;
      const unidades = await this.responsavelService.getUnidadesDoUsuario(usuarioId);

      res.json({
        success: true,
        data: unidades,
        message: 'Unidades listadas com sucesso'
      } as ApiResponse<Unidade[]>);
    } catch (error) {
      console.error('Erro ao listar unidades do usuário:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno',
        message: 'Erro ao listar unidades do usuário'
      } as ApiResponse<null>);
    }
  }

  async removerResponsavel(req: Request, res: Response): Promise<void> {
    try {
      const { id: unidadeId, responsavelId } = req.params;
      const sucesso = await this.responsavelService.removerResponsavel(unidadeId, responsavelId);

      if (!sucesso) {
        res.status(404).json({
          success: false,
          error: 'Responsabilidade não encontrada',
          message: 'A responsabilidade solicitada não existe'
        } as ApiResponse<null>);
        return;
      }

      res.json({
        success: true,
        message: 'Responsável removido com sucesso'
      } as ApiResponse<null>);
    } catch (error: any) {
      console.error('Erro ao remover responsável:', error);
      res.status(400).json({
        success: false,
        error: 'Erro ao remover responsável',
        message: error.message || 'Erro desconhecido'
      } as ApiResponse<null>);
    }
  }

  async definirResponsavelPrincipal(req: Request, res: Response): Promise<void> {
    try {
      const { id: unidadeId, responsavelId } = req.params;
      const responsavel = await this.responsavelService.definirResponsavelPrincipal(unidadeId, responsavelId);

      res.json({
        success: true,
        data: responsavel,
        message: 'Responsável principal definido com sucesso'
      } as ApiResponse<UnidadeResponsavel>);
    } catch (error: any) {
      console.error('Erro ao definir responsável principal:', error);
      res.status(400).json({
        success: false,
        error: 'Erro ao definir responsável principal',
        message: error.message || 'Erro desconhecido'
      } as ApiResponse<null>);
    }
  }
}

