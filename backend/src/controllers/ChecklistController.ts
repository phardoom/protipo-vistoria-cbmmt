import { Request, Response } from 'express';
import { ChecklistService } from '../services/ChecklistService';
import { ApiResponse, ChecklistItem } from '../types';

export class ChecklistController {
  private checklistService: ChecklistService;

  constructor() {
    this.checklistService = new ChecklistService();
  }

  async getChecklistByTipo(req: Request, res: Response): Promise<void> {
    try {
      const { tipo } = req.params;
      const checklist: ChecklistItem[] = await this.checklistService.getChecklistByTipoOcupacao(tipo);

      res.json({
        success: true,
        data: checklist,
        message: 'Checklist carregado com sucesso'
      } as ApiResponse<ChecklistItem[]>);
    } catch (error) {
      console.error('Erro ao buscar checklist:', error);
      res.status(400).json({
        success: false,
        error: 'Erro ao buscar checklist',
        message: error instanceof Error ? error.message : 'Tipo de ocupação inválido'
      } as ApiResponse<null>);
    }
  }

  async getAllTiposOcupacao(req: Request, res: Response): Promise<void> {
    try {
      const tipos: string[] = await this.checklistService.getAllTiposOcupacao();

      res.json({
        success: true,
        data: tipos,
        message: 'Tipos de ocupação carregados'
      } as ApiResponse<string[]>);
    } catch (error) {
      console.error('Erro ao buscar tipos de ocupação:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno',
        message: 'Erro ao buscar tipos de ocupação'
      } as ApiResponse<null>);
    }
  }

  async validateChecklist(req: Request, res: Response): Promise<void> {
    try {
      const { checklistItems, responses } = req.body;
      
      const validation = await this.checklistService.validateChecklistResponses(
        checklistItems,
        responses
      );

      res.json({
        success: true,
        data: validation,
        message: validation.isValid ? 'Checklist válido' : 'Checklist possui erros'
      } as ApiResponse<typeof validation>);
    } catch (error) {
      console.error('Erro ao validar checklist:', error);
      res.status(400).json({
        success: false,
        error: 'Erro ao validar checklist',
        message: error instanceof Error ? error.message : 'Dados inválidos'
      } as ApiResponse<null>);
    }
  }

  async calculateProgress(req: Request, res: Response): Promise<void> {
    try {
      const { checklistItems, responses } = req.body;
      
      const progress = await this.checklistService.calculateProgress(
        checklistItems,
        responses
      );

      res.json({
        success: true,
        data: progress,
        message: 'Progresso calculado'
      } as ApiResponse<typeof progress>);
    } catch (error) {
      console.error('Erro ao calcular progresso:', error);
      res.status(400).json({
        success: false,
        error: 'Erro ao calcular progresso',
        message: error instanceof Error ? error.message : 'Dados inválidos'
      } as ApiResponse<null>);
    }
  }

  async getChecklistSummary(req: Request, res: Response): Promise<void> {
    try {
      const { checklistItems, responses } = req.body;
      
      const summary = await this.checklistService.getChecklistSummary(
        checklistItems,
        responses
      );

      res.json({
        success: true,
        data: summary,
        message: 'Resumo do checklist gerado'
      } as ApiResponse<typeof summary>);
    } catch (error) {
      console.error('Erro ao gerar resumo:', error);
      res.status(400).json({
        success: false,
        error: 'Erro ao gerar resumo',
        message: error instanceof Error ? error.message : 'Dados inválidos'
      } as ApiResponse<null>);
    }
  }
}
