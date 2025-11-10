import { Vistoria, Edificacao, ChecklistResponse, Foto, DashboardStats } from '../types';
import { VistoriaRepository, PscipRepository, UnidadeResponsavelRepository } from '../repositories';

export class VistoriaService {
  private vistoriaRepository: VistoriaRepository;
  private pscipRepository: PscipRepository;
  private unidadeResponsavelRepository: UnidadeResponsavelRepository;

  constructor() {
    this.vistoriaRepository = new VistoriaRepository();
    this.pscipRepository = new PscipRepository();
    this.unidadeResponsavelRepository = new UnidadeResponsavelRepository();
  }

  async createVistoriaFromPscip(pscipId: string): Promise<Vistoria> {
    const processo = await this.pscipRepository.findById(pscipId);
    if (!processo) {
      throw new Error('Processo PSCIP não encontrado');
    }

    if (!processo.autoVistoriaElegivel) {
      throw new Error('Processo PSCIP não está elegível para auto-vistoria');
    }

    // Utiliza a edificação e dados do processo aprovado
    const edificacao: Edificacao = processo.edificacao;

    // Criar vistoria inicial
    const vistoria: Omit<Vistoria, 'id'> = {
      edificacao,
      checklist: [],
      fotos: [],
      status: 'em_andamento',
      dataInicio: new Date(),
      observacoesGerais: '',
      protocolo: undefined
    };

    const novaVistoria = await this.vistoriaRepository.create(vistoria);

    // Atualiza processo para indicar que a auto-vistoria está em andamento
    await this.pscipRepository.marcarComoNaoElegivel(pscipId);

    return novaVistoria;
  }

  async getVistoriaById(id: string): Promise<Vistoria | null> {
    return this.vistoriaRepository.findById(id);
  }

  async updateChecklist(vistoriaId: string, checklist: ChecklistResponse[]): Promise<Vistoria | null> {
    const vistoria = await this.vistoriaRepository.findById(vistoriaId);
    if (!vistoria) return null;

    return this.vistoriaRepository.update(vistoriaId, { checklist });
  }

  async addFoto(vistoriaId: string, foto: Omit<Foto, 'id'>): Promise<Vistoria | null> {
    const vistoria = await this.vistoriaRepository.findById(vistoriaId);
    if (!vistoria) return null;

    const newFoto: Foto = {
      ...foto,
      id: this.generateId()
    };

    const fotosAtualizadas = [...vistoria.fotos, newFoto];
    return this.vistoriaRepository.update(vistoriaId, { fotos: fotosAtualizadas });
  }

  async removeFoto(vistoriaId: string, fotoId: string): Promise<Vistoria | null> {
    const vistoria = await this.vistoriaRepository.findById(vistoriaId);
    if (!vistoria) return null;

    const fotosAtualizadas = vistoria.fotos.filter(f => f.id !== fotoId);
    return this.vistoriaRepository.update(vistoriaId, { fotos: fotosAtualizadas });
  }

  async finalizarVistoria(vistoriaId: string, observacoesGerais?: string): Promise<Vistoria | null> {
    const vistoria = await this.vistoriaRepository.findById(vistoriaId);
    if (!vistoria) return null;

    // Gerar protocolo único
    const protocolo = this.generateProtocolo();

    const updates = {
      status: 'concluida' as const,
      dataConclusao: new Date(),
      protocolo,
      observacoesGerais
    };

    return this.vistoriaRepository.update(vistoriaId, updates);
  }

  async getDashboardStats(): Promise<DashboardStats> {
    const vistorias = await this.vistoriaRepository.getAll();
    
    return {
      totalVistorias: vistorias.length,
      vistoriasPendentes: vistorias.filter(v => v.status === 'em_andamento').length,
      vistoriasAprovadas: vistorias.filter(v => v.status === 'aprovada').length,
      vistoriasReprovadas: vistorias.filter(v => v.status === 'reprovada').length,
      vistoriasEmExecucao: vistorias.filter(v => v.status === 'em_execucao').length,
      vistoriasAguardandoAprovacao: vistorias.filter(v => v.status === 'aguardando_aprovacao').length
    };
  }

  async getAllVistorias(filters?: { unidadeId?: string; responsavelTecnicoId?: string }): Promise<Vistoria[]> {
    return this.vistoriaRepository.getAll(filters);
  }

  async getAllVistoriasByResponsavel(responsavelId: string): Promise<Vistoria[]> {
    const vistorias = await this.vistoriaRepository.getAll();
    return vistorias.filter(v => v.responsavelTecnicoId === responsavelId);
  }

  async atribuirResponsavel(
    vistoriaId: string, 
    responsavelId: string, 
    prazoVencimento: string,
    unidadeId?: string
  ): Promise<Vistoria | null> {
    const vistoria = await this.vistoriaRepository.findById(vistoriaId);
    if (!vistoria) return null;

    const updates: Partial<Vistoria> = {
      responsavelTecnicoId: responsavelId,
      prazoVencimento,
      dataAtribuicao: new Date().toISOString(),
      status: 'aguardando_responsavel' as const
    };

    if (unidadeId) {
      updates.unidadeId = unidadeId;
    }

    return this.vistoriaRepository.update(vistoriaId, updates);
  }

  async atribuirPorUnidade(
    vistoriaId: string,
    unidadeId: string,
    prazoVencimento: string
  ): Promise<Vistoria | null> {
    const vistoria = await this.vistoriaRepository.findById(vistoriaId);
    if (!vistoria) return null;

    // Buscar responsáveis ativos da unidade
    const responsaveis = await this.unidadeResponsavelRepository.getResponsaveisAtivos(unidadeId);
    
    if (responsaveis.length === 0) {
      throw new Error('Unidade não possui responsáveis técnicos ativos');
    }

    // Distribuir entre responsáveis: priorizar responsável principal, senão distribuir por rodízio
    const responsavelPrincipal = responsaveis.find(r => r.responsavelPrincipal);
    const responsavelId = responsavelPrincipal 
      ? responsavelPrincipal.usuarioId 
      : responsaveis[0].usuarioId; // Se não houver principal, usar o primeiro

    const updates: Partial<Vistoria> = {
      unidadeId,
      responsavelTecnicoId: responsavelId,
      prazoVencimento,
      dataAtribuicao: new Date().toISOString(),
      status: 'aguardando_responsavel' as const
    };

    return this.vistoriaRepository.update(vistoriaId, updates);
  }

  async getVistoriasPorUnidade(unidadeId: string): Promise<Vistoria[]> {
    return this.vistoriaRepository.getByUnidadeId(unidadeId);
  }

  async iniciarVistoria(vistoriaId: string): Promise<Vistoria | null> {
    const vistoria = await this.vistoriaRepository.findById(vistoriaId);
    if (!vistoria) return null;

    return this.vistoriaRepository.update(vistoriaId, { 
      status: 'em_execucao' as const 
    });
  }

  async concluirVistoria(vistoriaId: string, observacoesGerais?: string): Promise<Vistoria | null> {
    const vistoria = await this.vistoriaRepository.findById(vistoriaId);
    if (!vistoria) return null;

    const protocolo = this.generateProtocolo();
    const updates = {
      status: 'aguardando_aprovacao' as const,
      dataConclusao: new Date(),
      protocolo,
      observacoesGerais
    };

    return this.vistoriaRepository.update(vistoriaId, updates);
  }

  async aprovarVistoria(vistoriaId: string, usuarioId: string, comentarios?: string): Promise<Vistoria | null> {
    const vistoria = await this.vistoriaRepository.findById(vistoriaId);
    if (!vistoria) return null;
    const updates = {
      status: 'aprovada' as const,
      statusAprovacao: 'aprovada' as const,
      comentariosAprovacao: comentarios,
      dataAprovacao: new Date().toISOString(),
      aprovadoPor: usuarioId
    };
    return this.vistoriaRepository.update(vistoriaId, updates);
  }

  async reprovarVistoria(vistoriaId: string, usuarioId: string, comentarios?: string): Promise<Vistoria | null> {
    const vistoria = await this.vistoriaRepository.findById(vistoriaId);
    if (!vistoria) return null;
    const updates = {
      status: 'reprovada' as const,
      statusAprovacao: 'reprovada' as const,
      comentariosAprovacao: comentarios,
      dataAprovacao: new Date().toISOString(),
      aprovadoPor: usuarioId
    };
    return this.vistoriaRepository.update(vistoriaId, updates);
  }

  // Protótipos de etapas processuais
  async gerarTaxa(vistoriaId: string): Promise<Vistoria | null> {
    const v = await this.vistoriaRepository.findById(vistoriaId);
    if (!v) return null;
    const etapas = { ...(v.etapas || {}), taxa: 'gerada' as const };
    return this.vistoriaRepository.update(vistoriaId, { etapas });
  }

  async pagarTaxa(vistoriaId: string): Promise<Vistoria | null> {
    const v = await this.vistoriaRepository.findById(vistoriaId);
    if (!v) return null;
    const etapas = { ...(v.etapas || {}), taxa: 'paga' as const };
    return this.vistoriaRepository.update(vistoriaId, { etapas });
  }

  async solicitarIsencao(vistoriaId: string): Promise<Vistoria | null> {
    const v = await this.vistoriaRepository.findById(vistoriaId);
    if (!v) return null;
    const etapas = { ...(v.etapas || {}), taxa: 'isencao_solicitada' as const };
    return this.vistoriaRepository.update(vistoriaId, { etapas });
  }

  async decidirIsencao(vistoriaId: string, aprovado: boolean): Promise<Vistoria | null> {
    const v = await this.vistoriaRepository.findById(vistoriaId);
    if (!v) return null;
    const etapas = { ...(v.etapas || {}), taxa: (aprovado ? 'isencao_aprovada' : 'isencao_reprovada') as const };
    return this.vistoriaRepository.update(vistoriaId, { etapas });
  }

  async agendarRvt(vistoriaId: string): Promise<Vistoria | null> {
    const v = await this.vistoriaRepository.findById(vistoriaId);
    if (!v) return null;
    const etapas = { ...(v.etapas || {}), agendamento: 'agendado' as const };
    return this.vistoriaRepository.update(vistoriaId, { etapas });
  }

  async registrarRvt(vistoriaId: string): Promise<Vistoria | null> {
    const v = await this.vistoriaRepository.findById(vistoriaId);
    if (!v) return null;
    const etapas = { ...(v.etapas || {}), rvt: 'registrado' as const };
    return this.vistoriaRepository.update(vistoriaId, { etapas });
  }

  async emitirAlvara(vistoriaId: string): Promise<Vistoria | null> {
    const v = await this.vistoriaRepository.findById(vistoriaId);
    if (!v) return null;
    const etapas = { ...(v.etapas || {}), alvara: 'emitido' as const };
    return this.vistoriaRepository.update(vistoriaId, { etapas });
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  private generateProtocolo(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const random = Math.random().toString(36).substr(2, 6).toUpperCase();
    
    return `CBMMT-${year}${month}${day}-${random}`;
  }
}
