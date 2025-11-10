import { 
  Legislacao, 
  LegislacaoVersao, 
  ChecklistItemLegislacao,
  ChecklistItem 
} from '../types';
import { 
  LegislacaoRepository, 
  LegislacaoVersaoRepository, 
  ChecklistItemLegislacaoRepository,
  ComplianceAuditRepository 
} from '../repositories';

export class LegislacaoService {
  private legislacaoRepository: LegislacaoRepository;
  private versaoRepository: LegislacaoVersaoRepository;
  private vinculacaoRepository: ChecklistItemLegislacaoRepository;
  private complianceAuditRepository: ComplianceAuditRepository;

  constructor() {
    this.legislacaoRepository = new LegislacaoRepository();
    this.versaoRepository = new LegislacaoVersaoRepository();
    this.vinculacaoRepository = new ChecklistItemLegislacaoRepository();
    this.complianceAuditRepository = new ComplianceAuditRepository();
  }

  async criarLegislacao(
    data: Omit<Legislacao, 'id' | 'createdAt' | 'updatedAt' | 'versao_atual'>,
    usuarioId: string
  ): Promise<Legislacao> {
    const versaoInicial = '1.0';
    const legislacao = await this.legislacaoRepository.create({
      ...data,
      versao_atual: versaoInicial
    });

    // Criar versão inicial
    await this.versaoRepository.create({
      legislacao_id: legislacao.id,
      versao: versaoInicial,
      data_publicacao: data.data_publicacao,
      data_vigencia: data.data_vigencia,
      conteudo_completo: data.observacoes || ''
    });

    // Registrar auditoria
    await this.complianceAuditRepository.create({
      tabela_origem: 'legislacoes',
      registro_id: legislacao.id,
      legislacao_id: legislacao.id,
      versao_aplicavel: versaoInicial,
      tipo_acao: 'criacao',
      usuario_id: usuarioId,
      timestamp: new Date(),
      detalhes: `Legislação ${legislacao.codigo} criada`
    });

    return legislacao;
  }

  async atualizarLegislacao(
    id: string,
    data: Partial<Legislacao>,
    usuarioId: string
  ): Promise<Legislacao | null> {
    const legislacao = await this.legislacaoRepository.update(id, data);

    if (legislacao) {
      // Registrar auditoria
      await this.complianceAuditRepository.create({
        tabela_origem: 'legislacoes',
        registro_id: id,
        legislacao_id: id,
        versao_aplicavel: legislacao.versao_atual,
        tipo_acao: 'atualizacao',
        usuario_id: usuarioId,
        timestamp: new Date(),
        detalhes: `Legislação ${legislacao.codigo} atualizada`
      });
    }

    return legislacao;
  }

  async criarNovaVersao(
    legislacaoId: string,
    data: Omit<LegislacaoVersao, 'id' | 'legislacao_id' | 'createdAt'>,
    usuarioId: string
  ): Promise<LegislacaoVersao> {
    const legislacao = await this.legislacaoRepository.findById(legislacaoId);
    if (!legislacao) {
      throw new Error('Legislação não encontrada');
    }

    const novaVersao = await this.versaoRepository.create({
      ...data,
      legislacao_id: legislacaoId
    });

    // Atualizar versão atual da legislação
    await this.legislacaoRepository.update(legislacaoId, {
      versao_atual: data.versao
    });

    // Registrar auditoria
    await this.complianceAuditRepository.create({
      tabela_origem: 'legislacao_versoes',
      registro_id: novaVersao.id,
      legislacao_id: legislacaoId,
      versao_aplicavel: data.versao,
      tipo_acao: 'criacao',
      usuario_id: usuarioId,
      timestamp: new Date(),
      detalhes: `Nova versão ${data.versao} criada para legislação ${legislacao.codigo}`
    });

    return novaVersao;
  }

  async vincularLegislacaoItem(
    legislacaoId: string,
    data: Omit<ChecklistItemLegislacao, 'id' | 'legislacao_id' | 'createdAt'>,
    usuarioId: string
  ): Promise<ChecklistItemLegislacao> {
    const legislacao = await this.legislacaoRepository.findById(legislacaoId);
    if (!legislacao) {
      throw new Error('Legislação não encontrada');
    }

    const vinculacao = await this.vinculacaoRepository.create({
      ...data,
      legislacao_id: legislacaoId
    });

    // Registrar auditoria
    await this.complianceAuditRepository.create({
      tabela_origem: 'checklist_item_legislacoes',
      registro_id: vinculacao.id,
      legislacao_id: legislacaoId,
      versao_aplicavel: data.versao_aplicavel,
      tipo_acao: 'vinculacao',
      usuario_id: usuarioId,
      timestamp: new Date(),
      detalhes: `Legislação ${legislacao.codigo} vinculada ao item ${data.checklist_item_id}`
    });

    return vinculacao;
  }

  async desvincularLegislacaoItem(
    legislacaoId: string,
    itemId: string,
    usuarioId: string
  ): Promise<boolean> {
    const legislacao = await this.legislacaoRepository.findById(legislacaoId);
    if (!legislacao) {
      throw new Error('Legislação não encontrada');
    }

    const vinculacao = await this.vinculacaoRepository.findByChecklistItemId(itemId);
    const vinculacaoEncontrada = vinculacao.find(v => v.legislacao_id === legislacaoId);

    if (!vinculacaoEncontrada) {
      return false;
    }

    const sucesso = await this.vinculacaoRepository.delete(vinculacaoEncontrada.id);

    if (sucesso) {
      // Registrar auditoria
      await this.complianceAuditRepository.create({
        tabela_origem: 'checklist_item_legislacoes',
        registro_id: vinculacaoEncontrada.id,
        legislacao_id: legislacaoId,
        versao_aplicavel: vinculacaoEncontrada.versao_aplicavel,
        tipo_acao: 'desvinculacao',
        usuario_id: usuarioId,
        timestamp: new Date(),
        detalhes: `Legislação ${legislacao.codigo} desvinculada do item ${itemId}`
      });
    }

    return sucesso;
  }

  async listarLegislacoesVigentes(): Promise<Legislacao[]> {
    return this.legislacaoRepository.findVigentes();
  }

  async listarTodasLegislacoes(): Promise<Legislacao[]> {
    return this.legislacaoRepository.findAll();
  }

  async buscarLegislacaoPorId(id: string): Promise<Legislacao | null> {
    return this.legislacaoRepository.findById(id);
  }

  async buscarLegislacaoPorCodigo(codigo: string): Promise<Legislacao | null> {
    return this.legislacaoRepository.findByCodigo(codigo);
  }

  async listarHistoricoVersoes(legislacaoId: string): Promise<LegislacaoVersao[]> {
    return this.versaoRepository.findByLegislacaoId(legislacaoId);
  }

  async listarLegislacoesVinculadasItem(itemId: string): Promise<Legislacao[]> {
    const vinculacoes = await this.vinculacaoRepository.findByChecklistItemId(itemId);
    const legislacoes: Legislacao[] = [];

    for (const vinculacao of vinculacoes) {
      const legislacao = await this.legislacaoRepository.findById(vinculacao.legislacao_id);
      if (legislacao) {
        legislacoes.push(legislacao);
      }
    }

    return legislacoes;
  }

  async listarItensVinculadosLegislacao(legislacaoId: string): Promise<ChecklistItemLegislacao[]> {
    return this.vinculacaoRepository.findByLegislacaoId(legislacaoId);
  }

  async revogarLegislacao(
    id: string,
    dataRevogacao: Date,
    usuarioId: string
  ): Promise<Legislacao | null> {
    const legislacao = await this.legislacaoRepository.update(id, {
      data_revogacao: dataRevogacao,
      ativo: false
    });

    if (legislacao) {
      // Registrar auditoria
      await this.complianceAuditRepository.create({
        tabela_origem: 'legislacoes',
        registro_id: id,
        legislacao_id: id,
        versao_aplicavel: legislacao.versao_atual,
        tipo_acao: 'atualizacao',
        usuario_id: usuarioId,
        timestamp: new Date(),
        detalhes: `Legislação ${legislacao.codigo} revogada em ${dataRevogacao.toISOString()}`
      });
    }

    return legislacao;
  }
}

