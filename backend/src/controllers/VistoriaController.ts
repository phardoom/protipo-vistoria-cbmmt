import { Request, Response } from 'express';
import { VistoriaService } from '../services/VistoriaService';
import { ApiResponse, Vistoria, Edificacao, ChecklistResponse, Foto } from '../types';

export class VistoriaController {
  private vistoriaService: VistoriaService;

  constructor() {
    this.vistoriaService = new VistoriaService();
  }

  async createVistoria(req: Request, res: Response): Promise<void> {
    try {
      const { pscipId } = req.body;

      if (!pscipId) {
        res.status(400).json({
          success: false,
          error: 'Processo PSCIP não informado',
          message: 'Informe o identificador do processo PSCIP aprovado'
        } as ApiResponse<null>);
        return;
      }

      const vistoria: Vistoria = await this.vistoriaService.createVistoriaFromPscip(pscipId);

      res.status(201).json({
        success: true,
        data: vistoria,
        message: 'Vistoria criada com sucesso'
      } as ApiResponse<Vistoria>);
    } catch (error) {
      console.error('Erro ao criar vistoria:', error);
      const message = error instanceof Error ? error.message : 'Dados inválidos';
      const statusCode = message.includes('não encontrado') ? 404 : 400;

      res.status(statusCode).json({
        success: false,
        error: 'Erro ao criar vistoria',
        message
      } as ApiResponse<null>);
    }
  }

  async getVistoriaById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const vistoria: Vistoria | null = await this.vistoriaService.getVistoriaById(id);

      if (!vistoria) {
        res.status(404).json({
          success: false,
          error: 'Vistoria não encontrada',
          message: 'A vistoria solicitada não existe'
        } as ApiResponse<null>);
        return;
      }

      res.json({
        success: true,
        data: vistoria,
        message: 'Vistoria encontrada'
      } as ApiResponse<Vistoria>);
    } catch (error) {
      console.error('Erro ao buscar vistoria:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno',
        message: 'Erro ao buscar vistoria'
      } as ApiResponse<null>);
    }
  }

  async updateChecklist(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const checklist: ChecklistResponse[] = req.body.checklist;
      
      const vistoria: Vistoria | null = await this.vistoriaService.updateChecklist(id, checklist);

      if (!vistoria) {
        res.status(404).json({
          success: false,
          error: 'Vistoria não encontrada',
          message: 'A vistoria solicitada não existe'
        } as ApiResponse<null>);
        return;
      }

      res.json({
        success: true,
        data: vistoria,
        message: 'Checklist atualizado com sucesso'
      } as ApiResponse<Vistoria>);
    } catch (error) {
      console.error('Erro ao atualizar checklist:', error);
      res.status(400).json({
        success: false,
        error: 'Erro ao atualizar checklist',
        message: error instanceof Error ? error.message : 'Dados inválidos'
      } as ApiResponse<null>);
    }
  }

  async addFoto(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const fotoData: Omit<Foto, 'id'> = req.body;
      
      const vistoria: Vistoria | null = await this.vistoriaService.addFoto(id, fotoData);

      if (!vistoria) {
        res.status(404).json({
          success: false,
          error: 'Vistoria não encontrada',
          message: 'A vistoria solicitada não existe'
        } as ApiResponse<null>);
        return;
      }

      res.status(201).json({
        success: true,
        data: vistoria,
        message: 'Foto adicionada com sucesso'
      } as ApiResponse<Vistoria>);
    } catch (error) {
      console.error('Erro ao adicionar foto:', error);
      res.status(400).json({
        success: false,
        error: 'Erro ao adicionar foto',
        message: error instanceof Error ? error.message : 'Dados inválidos'
      } as ApiResponse<null>);
    }
  }

  async removeFoto(req: Request, res: Response): Promise<void> {
    try {
      const { id, fotoId } = req.params;
      
      const vistoria: Vistoria | null = await this.vistoriaService.removeFoto(id, fotoId);

      if (!vistoria) {
        res.status(404).json({
          success: false,
          error: 'Vistoria ou foto não encontrada',
          message: 'A vistoria ou foto solicitada não existe'
        } as ApiResponse<null>);
        return;
      }

      res.json({
        success: true,
        data: vistoria,
        message: 'Foto removida com sucesso'
      } as ApiResponse<Vistoria>);
    } catch (error) {
      console.error('Erro ao remover foto:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno',
        message: 'Erro ao remover foto'
      } as ApiResponse<null>);
    }
  }

  async finalizarVistoria(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { observacoesGerais } = req.body;
      
      const vistoria: Vistoria | null = await this.vistoriaService.finalizarVistoria(id, observacoesGerais);

      if (!vistoria) {
        res.status(404).json({
          success: false,
          error: 'Vistoria não encontrada',
          message: 'A vistoria solicitada não existe'
        } as ApiResponse<null>);
        return;
      }

      res.json({
        success: true,
        data: vistoria,
        message: 'Vistoria finalizada com sucesso'
      } as ApiResponse<Vistoria>);
    } catch (error) {
      console.error('Erro ao finalizar vistoria:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno',
        message: 'Erro ao finalizar vistoria'
      } as ApiResponse<null>);
    }
  }

  async getDashboardStats(req: Request, res: Response): Promise<void> {
    try {
      const stats = await this.vistoriaService.getDashboardStats();

      res.json({
        success: true,
        data: stats,
        message: 'Estatísticas carregadas'
      } as ApiResponse<typeof stats>);
    } catch (error) {
      console.error('Erro ao buscar estatísticas:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno',
        message: 'Erro ao buscar estatísticas'
      } as ApiResponse<null>);
    }
  }

  async getAllVistorias(req: Request, res: Response): Promise<void> {
    try {
      const filters = {
        unidadeId: req.query.unidadeId as string,
        responsavelTecnicoId: req.query.responsavelTecnicoId as string
      };

      const vistorias: Vistoria[] = await this.vistoriaService.getAllVistorias(filters);

      res.json({
        success: true,
        data: vistorias,
        message: 'Vistorias carregadas'
      } as ApiResponse<Vistoria[]>);
    } catch (error) {
      console.error('Erro ao buscar vistorias:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno',
        message: 'Erro ao buscar vistorias'
      } as ApiResponse<null>);
    }
  }

  async atribuirResponsavel(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { responsavelId, prazoVencimento, unidadeId } = req.body;

      if (!responsavelId || !prazoVencimento) {
        res.status(400).json({
          success: false,
          error: 'Dados inválidos',
          message: 'Responsável técnico e prazo são obrigatórios'
        } as ApiResponse<null>);
        return;
      }

      const vistoria: Vistoria | null = await this.vistoriaService.atribuirResponsavel(
        id, 
        responsavelId, 
        prazoVencimento,
        unidadeId
      );

      if (!vistoria) {
        res.status(404).json({
          success: false,
          error: 'Vistoria não encontrada',
          message: 'A vistoria solicitada não existe'
        } as ApiResponse<null>);
        return;
      }

      res.json({
        success: true,
        data: vistoria,
        message: 'Responsável técnico atribuído com sucesso'
      } as ApiResponse<Vistoria>);
    } catch (error) {
      console.error('Erro ao atribuir responsável:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno',
        message: 'Erro ao atribuir responsável técnico'
      } as ApiResponse<null>);
    }
  }

  async atribuirPorUnidade(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { unidadeId, prazoVencimento } = req.body;

      if (!unidadeId || !prazoVencimento) {
        res.status(400).json({
          success: false,
          error: 'Dados inválidos',
          message: 'Unidade e prazo são obrigatórios'
        } as ApiResponse<null>);
        return;
      }

      const vistoria: Vistoria | null = await this.vistoriaService.atribuirPorUnidade(
        id,
        unidadeId,
        prazoVencimento
      );

      if (!vistoria) {
        res.status(404).json({
          success: false,
          error: 'Vistoria não encontrada',
          message: 'A vistoria solicitada não existe'
        } as ApiResponse<null>);
        return;
      }

      res.json({
        success: true,
        data: vistoria,
        message: 'Vistoria atribuída à unidade com sucesso'
      } as ApiResponse<Vistoria>);
    } catch (error: any) {
      console.error('Erro ao atribuir por unidade:', error);
      res.status(400).json({
        success: false,
        error: 'Erro ao atribuir por unidade',
        message: error.message || 'Erro desconhecido'
      } as ApiResponse<null>);
    }
  }

  async iniciarVistoria(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      
      const vistoria: Vistoria | null = await this.vistoriaService.iniciarVistoria(id);

      if (!vistoria) {
        res.status(404).json({
          success: false,
          error: 'Vistoria não encontrada',
          message: 'A vistoria solicitada não existe'
        } as ApiResponse<null>);
        return;
      }

      res.json({
        success: true,
        data: vistoria,
        message: 'Vistoria iniciada com sucesso'
      } as ApiResponse<Vistoria>);
    } catch (error) {
      console.error('Erro ao iniciar vistoria:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno',
        message: 'Erro ao iniciar vistoria'
      } as ApiResponse<null>);
    }
  }

  async concluirVistoria(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { observacoesGerais } = req.body;
      
      const vistoria: Vistoria | null = await this.vistoriaService.concluirVistoria(id, observacoesGerais);

      if (!vistoria) {
        res.status(404).json({
          success: false,
          error: 'Vistoria não encontrada',
          message: 'A vistoria solicitada não existe'
        } as ApiResponse<null>);
        return;
      }

      res.json({
        success: true,
        data: vistoria,
        message: 'Vistoria concluída com sucesso'
      } as ApiResponse<Vistoria>);
    } catch (error) {
      console.error('Erro ao concluir vistoria:', error);
      res.status(500).json({
        success: false,
        error: 'Erro interno',
        message: 'Erro ao concluir vistoria'
      } as ApiResponse<null>);
    }
  }

  async aprovarVistoria(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { comentarios } = req.body as { comentarios?: string };
      const userId = req.user?.id || 'admin';

      const vistoria = await this.vistoriaService.aprovarVistoria(id, userId, comentarios);

      if (!vistoria) {
        res.status(404).json({ success: false, error: 'Vistoria no encontrada', message: 'A vistoria solicitada no existe' } as ApiResponse<null>);
        return;
      }

      res.json({ success: true, data: vistoria, message: 'Vistoria aprovada com sucesso' } as ApiResponse<Vistoria>);
    } catch (error) {
      console.error('Erro ao aprovar vistoria:', error);
      res.status(500).json({ success: false, error: 'Erro interno', message: 'Erro ao aprovar vistoria' } as ApiResponse<null>);
    }
  }

  async reprovarVistoria(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { comentarios } = req.body as { comentarios?: string };
      const userId = req.user?.id || 'admin';

      const vistoria = await this.vistoriaService.reprovarVistoria(id, userId, comentarios);

      if (!vistoria) {
        res.status(404).json({ success: false, error: 'Vistoria no encontrada', message: 'A vistoria solicitada no existe' } as ApiResponse<null>);
        return;
      }

      res.json({ success: true, data: vistoria, message: 'Vistoria reprovada com sucesso' } as ApiResponse<Vistoria>);
    } catch (error) {
      console.error('Erro ao reprovar vistoria:', error);
      res.status(500).json({ success: false, error: 'Erro interno', message: 'Erro ao reprovar vistoria' } as ApiResponse<null>);
    }
  }

  // Etapas processuais (protótipo)
  async gerarTaxa(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const vistoria = await this.vistoriaService.gerarTaxa(id);
      res.json({ success: true, data: vistoria } as ApiResponse<Vistoria | null>);
    } catch (error) {
      res.status(500).json({ success: false, error: 'Erro ao gerar taxa' } as ApiResponse<null>);
    }
  }

  async pagarTaxa(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const vistoria = await this.vistoriaService.pagarTaxa(id);
      res.json({ success: true, data: vistoria } as ApiResponse<Vistoria | null>);
    } catch (error) {
      res.status(500).json({ success: false, error: 'Erro ao pagar taxa' } as ApiResponse<null>);
    }
  }

  async solicitarIsencao(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const vistoria = await this.vistoriaService.solicitarIsencao(id);
      res.json({ success: true, data: vistoria } as ApiResponse<Vistoria | null>);
    } catch (error) {
      res.status(500).json({ success: false, error: 'Erro ao solicitar isenção' } as ApiResponse<null>);
    }
  }

  async decidirIsencao(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { aprovado } = req.body as { aprovado: boolean };
      const vistoria = await this.vistoriaService.decidirIsencao(id, !!aprovado);
      res.json({ success: true, data: vistoria } as ApiResponse<Vistoria | null>);
    } catch (error) {
      res.status(500).json({ success: false, error: 'Erro na decisão da isenção' } as ApiResponse<null>);
    }
  }

  async agendarRvt(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const vistoria = await this.vistoriaService.agendarRvt(id);
      res.json({ success: true, data: vistoria } as ApiResponse<Vistoria | null>);
    } catch (error) {
      res.status(500).json({ success: false, error: 'Erro ao agendar RVT' } as ApiResponse<null>);
    }
  }

  async registrarRvt(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const vistoria = await this.vistoriaService.registrarRvt(id);
      res.json({ success: true, data: vistoria } as ApiResponse<Vistoria | null>);
    } catch (error) {
      res.status(500).json({ success: false, error: 'Erro ao registrar RVT' } as ApiResponse<null>);
    }
  }

  async emitirAlvara(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const vistoria = await this.vistoriaService.emitirAlvara(id);
      res.json({ success: true, data: vistoria } as ApiResponse<Vistoria | null>);
    } catch (error) {
      res.status(500).json({ success: false, error: 'Erro ao emitir alvará' } as ApiResponse<null>);
    }
  }
}
