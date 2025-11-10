import { Request, Response } from 'express';
import { ComplianceService } from '../services/ComplianceService';
import { ApiResponse } from '../types';

export class ComplianceController {
  private complianceService: ComplianceService;

  constructor() {
    this.complianceService = new ComplianceService();
  }

  async listarAuditoria(req: Request, res: Response): Promise<void> {
    try {
      const { tabela_origem, registro_id, legislacao_id, usuario_id, tipo_acao } = req.query;

      const filtros: any = {};
      if (tabela_origem) filtros.tabelaOrigem = tabela_origem as string;
      if (registro_id) filtros.registroId = registro_id as string;
      if (legislacao_id) filtros.legislacaoId = legislacao_id as string;
      if (usuario_id) filtros.usuarioId = usuario_id as string;
      if (tipo_acao) filtros.tipoAcao = tipo_acao as any;

      const auditorias = await this.complianceService.listarAuditoria(filtros);

      const response: ApiResponse<typeof auditorias> = {
        success: true,
        data: auditorias
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao listar auditoria',
        message: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  }

  async gerarRelatorioCompliance(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Usuário não autenticado'
        });
        return;
      }

      const { vistoriaId } = req.params;
      const relatorio = await this.complianceService.gerarRelatorioCompliance(
        vistoriaId,
        req.user.id
      );

      const response: ApiResponse<typeof relatorio> = {
        success: true,
        data: relatorio
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao gerar relatório de compliance',
        message: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  }

  async validarVistoria(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Usuário não autenticado'
        });
        return;
      }

      const { id } = req.params;
      const resultado = await this.complianceService.validarCompliance(
        id,
        req.user.id
      );

      const response: ApiResponse<typeof resultado> = {
        success: true,
        data: resultado
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao validar compliance da vistoria',
        message: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  }

  async validarLegislacaoVigente(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { data_referencia } = req.query;

      const dataReferencia = data_referencia 
        ? new Date(data_referencia as string) 
        : new Date();

      const isValid = await this.complianceService.validarLegislacaoVigente(
        id,
        dataReferencia
      );

      const response: ApiResponse<{ isValid: boolean; dataReferencia: Date }> = {
        success: true,
        data: {
          isValid,
          dataReferencia
        }
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao validar legislação vigente',
        message: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  }
}

