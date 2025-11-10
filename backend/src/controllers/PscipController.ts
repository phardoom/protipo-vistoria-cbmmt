import { Request, Response } from 'express';
import { PscipService } from '../services/PscipService';
import { ApiResponse, PscipProcess, PscipFilters, UpdateElegibilidadeRequest, AtribuirResponsavelRequest } from '../types';

export class PscipController {
  private pscipService: PscipService;

  constructor() {
    this.pscipService = new PscipService();
  }

  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const processos = await this.pscipService.getAll();
      res.json({
        success: true,
        data: processos,
        message: 'Processos PSCIP carregados com sucesso'
      } as ApiResponse<PscipProcess[]>);
    } catch (error) {
      console.error('Erro ao listar processos PSCIP:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno',
        message: 'Erro ao listar processos PSCIP'
      } as ApiResponse<null>);
    }
  }

  async getElegiveis(req: Request, res: Response): Promise<void> {
    try {
      const processos = await this.pscipService.getElegiveis();
      res.json({
        success: true,
        data: processos,
        message: 'Processos elegíveis para auto-vistoria'
      } as ApiResponse<PscipProcess[]>);
    } catch (error) {
      console.error('Erro ao listar processos elegíveis:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno',
        message: 'Erro ao listar processos elegíveis'
      } as ApiResponse<null>);
    }
  }

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const processo = await this.pscipService.getById(id);

      if (!processo) {
        res.status(404).json({
          success: false,
          error: 'Processo não encontrado',
          message: 'O processo PSCIP solicitado não existe'
        } as ApiResponse<null>);
        return;
      }

      res.json({
        success: true,
        data: processo,
        message: 'Processo PSCIP encontrado'
      } as ApiResponse<PscipProcess>);
    } catch (error) {
      console.error('Erro ao buscar processo PSCIP:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno',
        message: 'Erro ao buscar processo PSCIP'
      } as ApiResponse<null>);
    }
  }

  async filter(req: Request, res: Response): Promise<void> {
    try {
      const filters: PscipFilters = req.body;
      const processos = await this.pscipService.getFiltered(filters);
      
      res.json({
        success: true,
        data: processos,
        message: 'Processos filtrados com sucesso'
      } as ApiResponse<PscipProcess[]>);
    } catch (error) {
      console.error('Erro ao filtrar processos PSCIP:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno',
        message: 'Erro ao filtrar processos PSCIP'
      } as ApiResponse<null>);
    }
  }

  async updateElegibilidade(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { elegivel, observacao }: UpdateElegibilidadeRequest = req.body;
      
      const processo = await this.pscipService.updateElegibilidade(id, elegivel, observacao);
      
      if (!processo) {
        res.status(404).json({
          success: false,
          error: 'Processo não encontrado',
          message: 'O processo PSCIP solicitado não existe'
        } as ApiResponse<null>);
        return;
      }

      res.json({
        success: true,
        data: processo,
        message: 'Elegibilidade atualizada com sucesso'
      } as ApiResponse<PscipProcess>);
    } catch (error) {
      console.error('Erro ao atualizar elegibilidade:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno',
        message: 'Erro ao atualizar elegibilidade do processo'
      } as ApiResponse<null>);
    }
  }

  async atribuirResponsavel(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { responsavelId }: AtribuirResponsavelRequest = req.body;
      
      const processo = await this.pscipService.atribuirResponsavel(id, responsavelId);
      
      if (!processo) {
        res.status(404).json({
          success: false,
          error: 'Processo ou responsável não encontrado',
          message: 'O processo PSCIP ou responsável técnico solicitado não existe'
        } as ApiResponse<null>);
        return;
      }

      res.json({
        success: true,
        data: processo,
        message: 'Responsável técnico atribuído com sucesso'
      } as ApiResponse<PscipProcess>);
    } catch (error) {
      console.error('Erro ao atribuir responsável:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno',
        message: 'Erro ao atribuir responsável técnico ao processo'
      } as ApiResponse<null>);
    }
  }
}
