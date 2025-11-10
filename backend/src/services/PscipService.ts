import { PscipRepository } from '../repositories';
import { PscipProcess, PscipFilters } from '../types';

export class PscipService {
  private pscipRepository: PscipRepository;

  constructor() {
    this.pscipRepository = new PscipRepository();
  }

  async getAll(): Promise<PscipProcess[]> {
    return this.pscipRepository.getAll();
  }

  async getElegiveis(): Promise<PscipProcess[]> {
    return this.pscipRepository.getElegiveis();
  }

  async getById(id: string): Promise<PscipProcess | null> {
    return this.pscipRepository.findById(id);
  }

  async marcarComoNaoElegivel(id: string): Promise<void> {
    await this.pscipRepository.marcarComoNaoElegivel(id);
  }

  async getFiltered(filters: PscipFilters): Promise<PscipProcess[]> {
    return this.pscipRepository.getFiltered(filters);
  }

  async updateElegibilidade(id: string, elegivel: boolean, observacao?: string): Promise<PscipProcess | null> {
    return this.pscipRepository.updateElegibilidade(id, elegivel, observacao);
  }

  async atribuirResponsavel(id: string, responsavelId: string): Promise<PscipProcess | null> {
    return this.pscipRepository.atribuirResponsavel(id, responsavelId);
  }
}
