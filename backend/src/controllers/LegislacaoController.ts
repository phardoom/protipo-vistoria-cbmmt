import { Request, Response } from 'express';
import { LegislacaoService } from '../services/LegislacaoService';
import { ApiResponse } from '../types';

export class LegislacaoController {
  private legislacaoService: LegislacaoService;

  constructor() {
    this.legislacaoService = new LegislacaoService();
  }

  async listarLegislacoes(req: Request, res: Response): Promise<void> {
    try {
      const { vigentes } = req.query;
      
      let legislacoes;
      if (vigentes === 'true') {
        legislacoes = await this.legislacaoService.listarLegislacoesVigentes();
      } else {
        legislacoes = await this.legislacaoService.listarTodasLegislacoes();
      }

      const response: ApiResponse<typeof legislacoes> = {
        success: true,
        data: legislacoes
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao listar legislações',
        message: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  }

  async buscarLegislacaoPorId(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const legislacao = await this.legislacaoService.buscarLegislacaoPorId(id);

      if (!legislacao) {
        res.status(404).json({
          success: false,
          error: 'Legislação não encontrada'
        });
        return;
      }

      const response: ApiResponse<typeof legislacao> = {
        success: true,
        data: legislacao
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao buscar legislação',
        message: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  }

  async criarLegislacao(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Usuário não autenticado'
        });
        return;
      }

      const legislacao = await this.legislacaoService.criarLegislacao(
        req.body,
        req.user.id
      );

      const response: ApiResponse<typeof legislacao> = {
        success: true,
        data: legislacao,
        message: 'Legislação criada com sucesso'
      };

      res.status(201).json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao criar legislação',
        message: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  }

  async atualizarLegislacao(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Usuário não autenticado'
        });
        return;
      }

      const { id } = req.params;
      const legislacao = await this.legislacaoService.atualizarLegislacao(
        id,
        req.body,
        req.user.id
      );

      if (!legislacao) {
        res.status(404).json({
          success: false,
          error: 'Legislação não encontrada'
        });
        return;
      }

      const response: ApiResponse<typeof legislacao> = {
        success: true,
        data: legislacao,
        message: 'Legislação atualizada com sucesso'
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao atualizar legislação',
        message: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  }

  async criarNovaVersao(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Usuário não autenticado'
        });
        return;
      }

      const { id } = req.params;
      const versao = await this.legislacaoService.criarNovaVersao(
        id,
        req.body,
        req.user.id
      );

      const response: ApiResponse<typeof versao> = {
        success: true,
        data: versao,
        message: 'Nova versão criada com sucesso'
      };

      res.status(201).json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao criar nova versão',
        message: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  }

  async listarHistoricoVersoes(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const versoes = await this.legislacaoService.listarHistoricoVersoes(id);

      const response: ApiResponse<typeof versoes> = {
        success: true,
        data: versoes
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao listar histórico de versões',
        message: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  }

  async vincularLegislacaoItem(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Usuário não autenticado'
        });
        return;
      }

      const { id } = req.params;
      const vinculacao = await this.legislacaoService.vincularLegislacaoItem(
        id,
        req.body,
        req.user.id
      );

      const response: ApiResponse<typeof vinculacao> = {
        success: true,
        data: vinculacao,
        message: 'Legislação vinculada ao item com sucesso'
      };

      res.status(201).json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao vincular legislação ao item',
        message: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  }

  async desvincularLegislacaoItem(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Usuário não autenticado'
        });
        return;
      }

      const { id, itemId } = req.params;
      const sucesso = await this.legislacaoService.desvincularLegislacaoItem(
        id,
        itemId,
        req.user.id
      );

      if (!sucesso) {
        res.status(404).json({
          success: false,
          error: 'Vinculação não encontrada'
        });
        return;
      }

      const response: ApiResponse<null> = {
        success: true,
        data: null,
        message: 'Legislação desvinculada do item com sucesso'
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao desvincular legislação do item',
        message: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  }

  async listarLegislacoesVinculadasItem(req: Request, res: Response): Promise<void> {
    try {
      const { itemId } = req.params;
      const legislacoes = await this.legislacaoService.listarLegislacoesVinculadasItem(itemId);

      const response: ApiResponse<typeof legislacoes> = {
        success: true,
        data: legislacoes
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao listar legislações vinculadas',
        message: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  }

  async revogarLegislacao(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Usuário não autenticado'
        });
        return;
      }

      const { id } = req.params;
      const { data_revogacao } = req.body;
      
      const dataRevogacao = data_revogacao ? new Date(data_revogacao) : new Date();
      
      const legislacao = await this.legislacaoService.revogarLegislacao(
        id,
        dataRevogacao,
        req.user.id
      );

      if (!legislacao) {
        res.status(404).json({
          success: false,
          error: 'Legislação não encontrada'
        });
        return;
      }

      const response: ApiResponse<typeof legislacao> = {
        success: true,
        data: legislacao,
        message: 'Legislação revogada com sucesso'
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao revogar legislação',
        message: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  }
}

