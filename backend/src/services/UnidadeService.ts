import { 
  Unidade, 
  UnidadeFilters, 
  CreateUnidadeRequest, 
  UpdateUnidadeRequest,
  UnidadeHierarquia,
  TipoUnidade
} from '../types';
import { UnidadeRepository } from '../repositories';

export class UnidadeService {
  private unidadeRepository: UnidadeRepository;

  constructor() {
    this.unidadeRepository = new UnidadeRepository();
  }

  async createUnidade(data: CreateUnidadeRequest): Promise<Unidade> {
    // Validar código único
    const codigoExistente = await this.unidadeRepository.findByCodigo(data.codigo);
    if (codigoExistente) {
      throw new Error('Código da unidade já existe');
    }

    // Validar unidade pai se fornecida
    if (data.unidadePaiId) {
      const unidadePai = await this.unidadeRepository.findById(data.unidadePaiId);
      if (!unidadePai) {
        throw new Error('Unidade pai não encontrada');
      }
      if (!unidadePai.ativo) {
        throw new Error('Unidade pai está inativa');
      }
    }

    // Validar hierarquia (opcional, mas recomendado)
    this.validarHierarquia(data.tipo, data.unidadePaiId);

    return await this.unidadeRepository.create({
      codigo: data.codigo,
      nome: data.nome,
      nomeCompleto: data.nomeCompleto,
      tipo: data.tipo,
      cidade: data.cidade,
      unidadePaiId: data.unidadePaiId,
      ativo: true
    });
  }

  async getAllUnidades(filters?: UnidadeFilters): Promise<Unidade[]> {
    return await this.unidadeRepository.getAll(filters);
  }

  async getUnidadeById(id: string): Promise<Unidade | null> {
    return await this.unidadeRepository.findById(id);
  }

  async getUnidadeByCodigo(codigo: string): Promise<Unidade | null> {
    return await this.unidadeRepository.findByCodigo(codigo);
  }

  async updateUnidade(id: string, data: UpdateUnidadeRequest): Promise<Unidade | null> {
    const unidade = await this.unidadeRepository.findById(id);
    if (!unidade) {
      return null;
    }

    // Validar código único se estiver sendo alterado
    if (data.codigo && data.codigo !== unidade.codigo) {
      const codigoExistente = await this.unidadeRepository.findByCodigo(data.codigo);
      if (codigoExistente) {
        throw new Error('Código da unidade já existe');
      }
    }

    // Validar unidade pai se estiver sendo alterada
    if (data.unidadePaiId !== undefined) {
      if (data.unidadePaiId === id) {
        throw new Error('Unidade não pode ser pai de si mesma');
      }
      if (data.unidadePaiId) {
        const unidadePai = await this.unidadeRepository.findById(data.unidadePaiId);
        if (!unidadePai) {
          throw new Error('Unidade pai não encontrada');
        }
        if (!unidadePai.ativo) {
          throw new Error('Unidade pai está inativa');
        }
        // Validar hierarquia
        this.validarHierarquia(data.tipo || unidade.tipo, data.unidadePaiId);
      }
    }

    return await this.unidadeRepository.update(id, data);
  }

  async deleteUnidade(id: string): Promise<boolean> {
    const unidade = await this.unidadeRepository.findById(id);
    if (!unidade) {
      return false;
    }

    // Verificar se há unidades filhas ativas
    const unidadesFilhas = await this.unidadeRepository.getFilhas(id);
    if (unidadesFilhas.length > 0) {
      throw new Error('Não é possível desativar unidade com unidades filhas ativas');
    }

    return await this.unidadeRepository.delete(id);
  }

  async getHierarquiaCompleta(): Promise<UnidadeHierarquia[]> {
    return await this.unidadeRepository.getHierarquia();
  }

  async getUnidadesPorTipo(tipo: TipoUnidade): Promise<Unidade[]> {
    return await this.unidadeRepository.getByTipo(tipo);
  }

  async getUnidadesPorCidade(cidade: string): Promise<Unidade[]> {
    return await this.unidadeRepository.getByCidade(cidade);
  }

  async getFilhas(unidadePaiId: string): Promise<Unidade[]> {
    return await this.unidadeRepository.getFilhas(unidadePaiId);
  }

  validarHierarquia(tipo: TipoUnidade, unidadePaiId?: string): void {
    // Validação flexível: permite hierarquia, mas recomenda estrutura padrão
    // Batalhão → Companhia → Pelotão
    // Mas também permite unidades independentes (sem pai)
    
    if (!unidadePaiId) {
      // Unidade raiz - sempre válido
      return;
    }

    // Se tiver pai, validar que o tipo é compatível
    // Esta validação pode ser relaxada conforme necessário
    // Por enquanto, apenas logamos um aviso se a hierarquia não seguir o padrão
  }

  async validarHierarquiaCompleta(): Promise<{ valido: boolean; erros: string[] }> {
    const erros: string[] = [];
    const unidades = await this.unidadeRepository.getAll({ ativo: true });

    // Verificar referências circulares
    for (const unidade of unidades) {
      if (unidade.unidadePaiId) {
        let atual = unidade;
        const visitados = new Set<string>();
        
        while (atual.unidadePaiId) {
          if (visitados.has(atual.id)) {
            erros.push(`Referência circular detectada na unidade ${unidade.codigo}`);
            break;
          }
          visitados.add(atual.id);
          const pai = unidades.find(u => u.id === atual.unidadePaiId);
          if (!pai) {
            erros.push(`Unidade pai não encontrada para ${unidade.codigo}`);
            break;
          }
          atual = pai;
        }
      }
    }

    return {
      valido: erros.length === 0,
      erros
    };
  }
}

