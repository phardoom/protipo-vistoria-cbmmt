import { 
  UnidadeResponsavel, 
  AtribuirResponsavelUnidadeRequest,
  User,
  Unidade
} from '../types';
import { UnidadeResponsavelRepository, UnidadeRepository, UserRepository } from '../repositories';

export class UnidadeResponsavelService {
  private responsavelRepository: UnidadeResponsavelRepository;
  private unidadeRepository: UnidadeRepository;
  private userRepository: UserRepository;

  constructor() {
    this.responsavelRepository = new UnidadeResponsavelRepository();
    this.unidadeRepository = new UnidadeRepository();
    this.userRepository = new UserRepository();
  }

  async atribuirResponsavel(
    unidadeId: string, 
    data: AtribuirResponsavelUnidadeRequest
  ): Promise<UnidadeResponsavel> {
    // Validar unidade existe e está ativa
    const unidade = await this.unidadeRepository.findById(unidadeId);
    if (!unidade) {
      throw new Error('Unidade não encontrada');
    }
    if (!unidade.ativo) {
      throw new Error('Unidade está inativa');
    }

    // Validar usuário existe e é responsável técnico
    const usuario = await this.userRepository.findById(data.usuarioId);
    if (!usuario) {
      throw new Error('Usuário não encontrado');
    }
    if (usuario.role !== 'responsavel_tecnico') {
      throw new Error('Usuário deve ser um responsável técnico');
    }
    if (usuario.status !== 'ativo') {
      throw new Error('Usuário deve estar ativo');
    }

    // Verificar se já existe responsabilidade ativa
    const responsavelExistente = await this.responsavelRepository.findByUnidadeEUsuario(
      unidadeId,
      data.usuarioId,
      true
    );
    if (responsavelExistente) {
      throw new Error('Usuário já é responsável por esta unidade');
    }

    // Se for definir como principal, remover principal anterior
    if (data.responsavelPrincipal) {
      await this.removerPrincipalAnterior(unidadeId);
    }

    return await this.responsavelRepository.create({
      unidadeId,
      usuarioId: data.usuarioId,
      responsavelPrincipal: data.responsavelPrincipal || false,
      dataInicio: data.dataInicio ? new Date(data.dataInicio) : new Date(),
      ativo: true
    });
  }

  async removerResponsavel(unidadeId: string, usuarioId: string): Promise<boolean> {
    const responsavel = await this.responsavelRepository.findByUnidadeEUsuario(
      unidadeId,
      usuarioId,
      true
    );
    
    if (!responsavel) {
      return false;
    }

    return await this.responsavelRepository.desativar(responsavel.id);
  }

  async getUnidadesDoUsuario(usuarioId: string): Promise<Unidade[]> {
    return await this.responsavelRepository.getUnidadesDoUsuario(usuarioId);
  }

  async getResponsaveisDaUnidade(unidadeId: string): Promise<UnidadeResponsavel[]> {
    return await this.responsavelRepository.getResponsaveisDaUnidade(unidadeId);
  }

  async definirResponsavelPrincipal(unidadeId: string, usuarioId: string): Promise<UnidadeResponsavel | null> {
    // Validar que a responsabilidade existe
    const responsavel = await this.responsavelRepository.findByUnidadeEUsuario(
      unidadeId,
      usuarioId,
      true
    );
    
    if (!responsavel) {
      throw new Error('Responsabilidade não encontrada');
    }

    // Remover principal anterior
    await this.removerPrincipalAnterior(unidadeId);

    // Definir novo principal
    return await this.responsavelRepository.update(responsavel.id, {
      responsavelPrincipal: true
    });
  }

  async validarAtribuicao(unidadeId: string, usuarioId: string): Promise<{ valido: boolean; erro?: string }> {
    // Validar unidade
    const unidade = await this.unidadeRepository.findById(unidadeId);
    if (!unidade || !unidade.ativo) {
      return { valido: false, erro: 'Unidade não encontrada ou inativa' };
    }

    // Validar usuário
    const usuario = await this.userRepository.findById(usuarioId);
    if (!usuario) {
      return { valido: false, erro: 'Usuário não encontrado' };
    }
    if (usuario.role !== 'responsavel_tecnico') {
      return { valido: false, erro: 'Usuário deve ser responsável técnico' };
    }
    if (usuario.status !== 'ativo') {
      return { valido: false, erro: 'Usuário deve estar ativo' };
    }

    // Verificar se já é responsável
    const responsavelExistente = await this.responsavelRepository.findByUnidadeEUsuario(
      unidadeId,
      usuarioId,
      true
    );
    if (responsavelExistente) {
      return { valido: false, erro: 'Usuário já é responsável por esta unidade' };
    }

    return { valido: true };
  }

  private async removerPrincipalAnterior(unidadeId: string): Promise<void> {
    const responsaveis = await this.responsavelRepository.getResponsaveisAtivos(unidadeId);
    const principalAnterior = responsaveis.find(r => r.responsavelPrincipal);
    
    if (principalAnterior) {
      await this.responsavelRepository.update(principalAnterior.id, {
        responsavelPrincipal: false
      });
    }
  }
}

