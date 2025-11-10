import { ComplianceAudit, Vistoria, ChecklistItem } from '../types';
import { 
  ComplianceAuditRepository, 
  LegislacaoRepository, 
  ChecklistItemLegislacaoRepository,
  VistoriaRepository 
} from '../repositories';

export interface ComplianceValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  legislacoesAplicaveis: string[];
}

export interface ComplianceReport {
  vistoriaId: string;
  dataValidacao: Date;
  resultado: ComplianceValidationResult;
  itensValidados: number;
  itensConformes: number;
  itensNaoConformes: number;
}

export class ComplianceService {
  private complianceAuditRepository: ComplianceAuditRepository;
  private legislacaoRepository: LegislacaoRepository;
  private vinculacaoRepository: ChecklistItemLegislacaoRepository;
  private vistoriaRepository: VistoriaRepository;

  constructor() {
    this.complianceAuditRepository = new ComplianceAuditRepository();
    this.legislacaoRepository = new LegislacaoRepository();
    this.vinculacaoRepository = new ChecklistItemLegislacaoRepository();
    this.vistoriaRepository = new VistoriaRepository();
  }

  async registrarAuditoria(
    tabelaOrigem: string,
    registroId: string,
    tipoAcao: ComplianceAudit['tipo_acao'],
    usuarioId: string,
    legislacaoId?: string,
    versaoAplicavel?: string,
    detalhes?: string
  ): Promise<ComplianceAudit> {
    return this.complianceAuditRepository.create({
      tabela_origem: tabelaOrigem,
      registro_id: registroId,
      legislacao_id: legislacaoId,
      versao_aplicavel: versaoAplicavel,
      tipo_acao: tipoAcao,
      usuario_id: usuarioId,
      timestamp: new Date(),
      detalhes
    });
  }

  async validarCompliance(
    vistoriaId: string,
    usuarioId: string
  ): Promise<ComplianceValidationResult> {
    const vistoria = await this.vistoriaRepository.findById(vistoriaId);
    if (!vistoria) {
      throw new Error('Vistoria não encontrada');
    }

    const errors: string[] = [];
    const warnings: string[] = [];
    const legislacoesAplicaveis: string[] = [];

    // Validar cada item do checklist
    for (const response of vistoria.checklist) {
      const vinculacoes = await this.vinculacaoRepository.findByChecklistItemId(response.id);
      
      for (const vinculacao of vinculacoes) {
        const legislacao = await this.legislacaoRepository.findById(vinculacao.legislacao_id);
        
        if (!legislacao) {
          warnings.push(`Legislação vinculada ao item ${response.id} não encontrada`);
          continue;
        }

        legislacoesAplicaveis.push(legislacao.codigo);

        // Verificar se legislação está vigente na data da vistoria
        const dataVistoria = vistoria.dataInicio;
        if (legislacao.data_vigencia > dataVistoria) {
          errors.push(
            `Legislação ${legislacao.codigo} não estava vigente na data da vistoria (${dataVistoria.toISOString()})`
          );
        }

        if (legislacao.data_revogacao && legislacao.data_revogacao <= dataVistoria) {
          errors.push(
            `Legislação ${legislacao.codigo} estava revogada na data da vistoria`
          );
        }

        // Verificar se versão aplicável está correta
        if (vinculacao.versao_aplicavel !== legislacao.versao_atual) {
          warnings.push(
            `Item ${response.id} usa versão ${vinculacao.versao_aplicavel} da legislação ${legislacao.codigo}, mas versão atual é ${legislacao.versao_atual}`
          );
        }

        // Se item é obrigatório e legislação está vigente, validar conformidade
        if (vinculacao.obrigatorio && legislacao.ativo) {
          if (response.conformidade === 'nao') {
            errors.push(
              `Item ${response.id} não está conforme com legislação ${legislacao.codigo} (obrigatório)`
            );
          }
        }
      }
    }

    // Registrar validação
    await this.registrarAuditoria(
      'vistorias',
      vistoriaId,
      'validacao',
      usuarioId,
      undefined,
      undefined,
      `Validação de compliance realizada. ${errors.length} erros, ${warnings.length} avisos`
    );

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      legislacoesAplicaveis: [...new Set(legislacoesAplicaveis)]
    };
  }

  async gerarRelatorioCompliance(
    vistoriaId: string,
    usuarioId: string
  ): Promise<ComplianceReport> {
    const validacao = await this.validarCompliance(vistoriaId, usuarioId);
    const vistoria = await this.vistoriaRepository.findById(vistoriaId);

    if (!vistoria) {
      throw new Error('Vistoria não encontrada');
    }

    let itensConformes = 0;
    let itensNaoConformes = 0;

    for (const response of vistoria.checklist) {
      if (response.conformidade === 'sim') {
        itensConformes++;
      } else if (response.conformidade === 'nao') {
        itensNaoConformes++;
      }
    }

    return {
      vistoriaId,
      dataValidacao: new Date(),
      resultado: validacao,
      itensValidados: vistoria.checklist.length,
      itensConformes,
      itensNaoConformes
    };
  }

  async listarAuditoria(
    filtros?: {
      tabelaOrigem?: string;
      registroId?: string;
      legislacaoId?: string;
      usuarioId?: string;
      tipoAcao?: ComplianceAudit['tipo_acao'];
    }
  ): Promise<ComplianceAudit[]> {
    let auditorias = await this.complianceAuditRepository.findAll();

    if (filtros) {
      if (filtros.tabelaOrigem) {
        auditorias = auditorias.filter(a => a.tabela_origem === filtros.tabelaOrigem);
      }
      if (filtros.registroId) {
        auditorias = auditorias.filter(a => a.registro_id === filtros.registroId);
      }
      if (filtros.legislacaoId) {
        auditorias = auditorias.filter(a => a.legislacao_id === filtros.legislacaoId);
      }
      if (filtros.usuarioId) {
        auditorias = auditorias.filter(a => a.usuario_id === filtros.usuarioId);
      }
      if (filtros.tipoAcao) {
        auditorias = auditorias.filter(a => a.tipo_acao === filtros.tipoAcao);
      }
    }

    return auditorias.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }

  async validarLegislacaoVigente(legislacaoId: string, dataReferencia: Date): Promise<boolean> {
    const legislacao = await this.legislacaoRepository.findById(legislacaoId);
    if (!legislacao) {
      return false;
    }

    if (!legislacao.ativo) {
      return false;
    }

    if (legislacao.data_vigencia > dataReferencia) {
      return false;
    }

    if (legislacao.data_revogacao && legislacao.data_revogacao <= dataReferencia) {
      return false;
    }

    return true;
  }

  async listarItensSemLegislacao(): Promise<string[]> {
    // Esta função precisaria de acesso ao ChecklistRepository
    // Por enquanto retorna array vazio
    // Em produção, buscaria todos os itens e verificaria quais não têm legislação vinculada
    return [];
  }

  async listarLegislacoesRevogadas(): Promise<string[]> {
    const legislacoes = await this.legislacaoRepository.findAll();
    return legislacoes
      .filter(l => l.data_revogacao && l.data_revogacao <= new Date())
      .map(l => l.codigo);
  }
}

