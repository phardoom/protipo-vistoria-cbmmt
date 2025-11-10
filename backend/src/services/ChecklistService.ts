import { ChecklistItem } from '../types';
import { ChecklistRepository, ChecklistItemLegislacaoRepository, LegislacaoRepository } from '../repositories';

export class ChecklistService {
  private checklistRepository: ChecklistRepository;
  private vinculacaoRepository: ChecklistItemLegislacaoRepository;
  private legislacaoRepository: LegislacaoRepository;

  constructor() {
    this.checklistRepository = new ChecklistRepository();
    this.vinculacaoRepository = new ChecklistItemLegislacaoRepository();
    this.legislacaoRepository = new LegislacaoRepository();
  }

  async getChecklistByTipoOcupacao(tipoOcupacao: string): Promise<ChecklistItem[]> {
    if (!['comercial', 'industrial', 'residencial'].includes(tipoOcupacao)) {
      throw new Error('Tipo de ocupação inválido');
    }

    const items = await this.checklistRepository.getByTipoOcupacao(tipoOcupacao);
    
    // Carregar legislações vinculadas para cada item
    for (const item of items) {
      const vinculacoes = await this.vinculacaoRepository.findByChecklistItemId(item.id);
      const legislacoes = [];
      
      for (const vinculacao of vinculacoes) {
        const legislacao = await this.legislacaoRepository.findById(vinculacao.legislacao_id);
        if (legislacao) {
          legislacoes.push(legislacao);
        }
      }
      
      item.legislacoes = legislacoes;
    }

    return items;
  }

  async getAllTiposOcupacao(): Promise<string[]> {
    return this.checklistRepository.getAllTipos();
  }

  async validateChecklistResponses(
    checklistItems: ChecklistItem[],
    responses: Array<{ id: string; conformidade: 'sim' | 'nao' | 'na'; observacao?: string }>
  ): Promise<{ isValid: boolean; errors: string[] }> {
    const errors: string[] = [];

    // Verificar se todos os itens obrigatórios foram respondidos
    const requiredItems = checklistItems.filter(item => item.required);
    const respondedItems = responses.map(r => r.id);

    for (const requiredItem of requiredItems) {
      if (!respondedItems.includes(requiredItem.id)) {
        errors.push(`Item obrigatório não respondido: ${requiredItem.description}`);
      }
    }

    // Verificar se todas as respostas são válidas
    for (const response of responses) {
      if (!['sim', 'nao', 'na'].includes(response.conformidade)) {
        errors.push(`Conformidade inválida para item: ${response.id}`);
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  async calculateProgress(
    checklistItems: ChecklistItem[],
    responses: Array<{ id: string; conformidade: 'sim' | 'nao' | 'na' }>
  ): Promise<{ progress: number; completed: number; total: number }> {
    const total = checklistItems.length;
    const completed = responses.length;
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

    return { progress, completed, total };
  }

  async getChecklistSummary(
    checklistItems: ChecklistItem[],
    responses: Array<{ id: string; conformidade: 'sim' | 'nao' | 'na' }>
  ): Promise<{
    totalItems: number;
    conformes: number;
    naoConformes: number;
    naoAplicaveis: number;
    pendentes: number;
  }> {
    const totalItems = checklistItems.length;
    const respondedItems = responses.length;
    const pendentes = totalItems - respondedItems;

    const conformes = responses.filter(r => r.conformidade === 'sim').length;
    const naoConformes = responses.filter(r => r.conformidade === 'nao').length;
    const naoAplicaveis = responses.filter(r => r.conformidade === 'na').length;

    return {
      totalItems,
      conformes,
      naoConformes,
      naoAplicaveis,
      pendentes
    };
  }

  async validarChecklistCompliance(
    checklistItems: ChecklistItem[],
    responses: Array<{ id: string; conformidade: 'sim' | 'nao' | 'na' }>
  ): Promise<{ isValid: boolean; errors: string[]; warnings: string[] }> {
    const errors: string[] = [];
    const warnings: string[] = [];
    const agora = new Date();

    for (const item of checklistItems) {
      if (item.legislacoes && item.legislacoes.length > 0) {
        for (const legislacao of item.legislacoes) {
          // Verificar se legislação está vigente
          if (legislacao.data_vigencia > agora) {
            warnings.push(
              `Legislação ${legislacao.codigo} ainda não está vigente para item ${item.id}`
            );
          }

          if (legislacao.data_revogacao && legislacao.data_revogacao <= agora) {
            errors.push(
              `Legislação ${legislacao.codigo} está revogada para item ${item.id}`
            );
          }

          // Verificar conformidade se item é obrigatório
          const response = responses.find(r => r.id === item.id);
          if (item.required && legislacao.ativo && !legislacao.data_revogacao) {
            if (!response || response.conformidade === 'nao') {
              errors.push(
                `Item ${item.id} não está conforme com legislação ${legislacao.codigo}`
              );
            }
          }
        }
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }
}
