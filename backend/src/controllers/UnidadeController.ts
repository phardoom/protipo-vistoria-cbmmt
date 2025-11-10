import { Request, Response } from 'express';
import { UnidadeService } from '../services/UnidadeService';
import { ApiResponse, Unidade, CreateUnidadeRequest, UpdateUnidadeRequest, UnidadeFilters, UnidadeHierarquia } from '../types';

export class UnidadeController {
  private unidadeService: UnidadeService;

  constructor() {
    this.unidadeService = new UnidadeService();
  }

  async createUnidade(req: Request, res: Response): Promise<void> {
    try {
      const data: CreateUnidadeRequest = req.body;

      if (!data.codigo || !data.nome || !data.nomeCompleto || !data.tipo || !data.cidade) {
        res.status(400).json({
          success: false,
          error: 'Dados inválidos',
          message: 'Campos obrigatórios: codigo, nome, nomeCompleto, tipo, cidade'
        } as ApiResponse<null>);
        return;
      }

      const unidade = await this.unidadeService.createUnidade(data);

      res.status(201).json({
        success: true,
        data: unidade,
        message: 'Unidade criada com sucesso'
      } as ApiResponse<Unidade>);
    } catch (error: any) {
      console.error('Erro ao criar unidade:', error);
      res.status(400).json({
        success: false,
        error: 'Erro ao criar unidade',
        message: error.message || 'Erro desconhecido'
      } as ApiResponse<null>);
    }
  }

  async getAllUnidades(req: Request, res: Response): Promise<void> {
    try {
      const filters: UnidadeFilters = {
        tipo: req.query.tipo as any,
        cidade: req.query.cidade as string,
        ativo: req.query.ativo === 'true' ? true : req.query.ativo === 'false' ? false : undefined,
        unidadePaiId: req.query.unidadePaiId as string
      };

      const unidades = await this.unidadeService.getAllUnidades(filters);

      res.json({
        success: true,
        data: unidades,
        message: 'Unidades listadas com sucesso'
      } as ApiResponse<Unidade[]>);
    } catch (error) {
      console.error('Erro ao listar unidades:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno',
        message: 'Erro ao listar unidades'
      } as ApiResponse<null>);
    }
  }

  async getUnidadeById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const unidade = await this.unidadeService.getUnidadeById(id);

      if (!unidade) {
        res.status(404).json({
          success: false,
          error: 'Unidade não encontrada',
          message: 'A unidade solicitada não existe'
        } as ApiResponse<null>);
        return;
      }

      res.json({
        success: true,
        data: unidade,
        message: 'Unidade encontrada'
      } as ApiResponse<Unidade>);
    } catch (error) {
      console.error('Erro ao buscar unidade:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno',
        message: 'Erro ao buscar unidade'
      } as ApiResponse<null>);
    }
  }

  async getHierarquia(req: Request, res: Response): Promise<void> {
    try {
      const hierarquia = await this.unidadeService.getHierarquiaCompleta();

      res.json({
        success: true,
        data: hierarquia,
        message: 'Hierarquia carregada com sucesso'
      } as ApiResponse<UnidadeHierarquia[]>);
    } catch (error) {
      console.error('Erro ao carregar hierarquia:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno',
        message: 'Erro ao carregar hierarquia'
      } as ApiResponse<null>);
    }
  }

  async updateUnidade(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const data: UpdateUnidadeRequest = req.body;

      const unidade = await this.unidadeService.updateUnidade(id, data);

      if (!unidade) {
        res.status(404).json({
          success: false,
          error: 'Unidade não encontrada',
          message: 'A unidade solicitada não existe'
        } as ApiResponse<null>);
        return;
      }

      res.json({
        success: true,
        data: unidade,
        message: 'Unidade atualizada com sucesso'
      } as ApiResponse<Unidade>);
    } catch (error: any) {
      console.error('Erro ao atualizar unidade:', error);
      res.status(400).json({
        success: false,
        error: 'Erro ao atualizar unidade',
        message: error.message || 'Erro desconhecido'
      } as ApiResponse<null>);
    }
  }

  async deleteUnidade(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const sucesso = await this.unidadeService.deleteUnidade(id);

      if (!sucesso) {
        res.status(404).json({
          success: false,
          error: 'Unidade não encontrada',
          message: 'A unidade solicitada não existe'
        } as ApiResponse<null>);
        return;
      }

      res.json({
        success: true,
        message: 'Unidade desativada com sucesso'
      } as ApiResponse<null>);
    } catch (error: any) {
      console.error('Erro ao desativar unidade:', error);
      res.status(400).json({
        success: false,
        error: 'Erro ao desativar unidade',
        message: error.message || 'Erro desconhecido'
      } as ApiResponse<null>);
    }
  }
}

