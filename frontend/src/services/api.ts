import axios, { AxiosInstance, AxiosResponse } from 'axios';
import type { 
  LoginRequest, 
  LoginResponse, 
  User, 
  Vistoria, 
  ChecklistItem, 
  ChecklistResponse, 
  Foto, 
  DashboardStats,
  ApiResponse,
  PscipProcess,
  PscipFilters,
  ExportFormat,
  Unidade,
  UnidadeResponsavel,
  UnidadeFilters,
  CreateUnidadeRequest,
  UpdateUnidadeRequest,
  UnidadeHierarquia,
  AtribuirUnidadeRequest,
  AtribuirResponsavelUnidadeRequest
} from '../types';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Interceptor para adicionar token de autenticação
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('auth_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Interceptor para tratar respostas
    this.api.interceptors.response.use(
      (response: AxiosResponse) => {
        return response;
      },
      (error) => {
        if (error.response?.status === 401) {
          // Token expirado ou inválido
          localStorage.removeItem('auth_token');
          localStorage.removeItem('auth_user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Autenticação
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await this.api.post<ApiResponse<LoginResponse>>('/auth/login', credentials);
    return response.data.data!;
  }

  async getMe(): Promise<User> {
    const response = await this.api.get<ApiResponse<User>>('/auth/me');
    return response.data.data!;
  }

  async logout(): Promise<void> {
    await this.api.post('/auth/logout');
  }

  // Vistorias
  async startAutoVistoria(pscipId: string): Promise<Vistoria> {
    const response = await this.api.post<ApiResponse<Vistoria>>('/vistorias', { pscipId });
    return response.data.data!;
  }

  async getVistoriaById(id: string): Promise<Vistoria> {
    const response = await this.api.get<ApiResponse<Vistoria>>(`/vistorias/${id}`);
    return response.data.data!;
  }

  async getAllVistorias(): Promise<Vistoria[]> {
    const response = await this.api.get<ApiResponse<Vistoria[]>>('/vistorias');
    return response.data.data!;
  }

  async updateChecklist(vistoriaId: string, checklist: ChecklistResponse[]): Promise<Vistoria> {
    const response = await this.api.put<ApiResponse<Vistoria>>(
      `/vistorias/${vistoriaId}/checklist`,
      { checklist }
    );
    return response.data.data!;
  }

  async addFoto(vistoriaId: string, fotoData: Omit<Foto, 'id'>): Promise<Vistoria> {
    const response = await this.api.post<ApiResponse<Vistoria>>(
      `/vistorias/${vistoriaId}/fotos`,
      fotoData
    );
    return response.data.data!;
  }

  async removeFoto(vistoriaId: string, fotoId: string): Promise<Vistoria> {
    const response = await this.api.delete<ApiResponse<Vistoria>>(
      `/vistorias/${vistoriaId}/fotos/${fotoId}`
    );
    return response.data.data!;
  }

  async finalizarVistoria(vistoriaId: string, observacoesGerais?: string): Promise<Vistoria> {
    const response = await this.api.post<ApiResponse<Vistoria>>(
      `/vistorias/${vistoriaId}/finalizar`,
      { observacoesGerais }
    );
    return response.data.data!;
  }

  async getDashboardStats(): Promise<DashboardStats> {
    const response = await this.api.get<ApiResponse<DashboardStats>>('/vistorias/stats/dashboard');
    return response.data.data!;
  }

  // Processos PSCIP
  async getPscipProcesses(): Promise<PscipProcess[]> {
    const response = await this.api.get<ApiResponse<PscipProcess[]>>('/pscips');
    return response.data.data!;
  }

  async getEligiblePscipProcesses(): Promise<PscipProcess[]> {
    const response = await this.api.get<ApiResponse<PscipProcess[]>>('/pscips/elegiveis');
    return response.data.data!;
  }

  async getPscipProcessById(id: string): Promise<PscipProcess> {
    const response = await this.api.get<ApiResponse<PscipProcess>>(`/pscips/${id}`);
    return response.data.data!;
  }

  async filterPscipProcesses(filters: PscipFilters): Promise<PscipProcess[]> {
    const response = await this.api.post<ApiResponse<PscipProcess[]>>('/pscips/filter', filters);
    return response.data.data!;
  }

  async updatePscipElegibilidade(id: string, elegivel: boolean, observacao?: string): Promise<PscipProcess> {
    const response = await this.api.patch<ApiResponse<PscipProcess>>(`/pscips/${id}/elegibilidade`, {
      elegivel,
      observacao
    });
    return response.data.data!;
  }

  async assignResponsavelToPscip(id: string, responsavelId: string): Promise<PscipProcess> {
    const response = await this.api.patch<ApiResponse<PscipProcess>>(`/pscips/${id}/responsavel`, {
      responsavelId
    });
    return response.data.data!;
  }

  async exportPscipProcesses(filters: PscipFilters, format: ExportFormat): Promise<Blob> {
    const response = await this.api.post(`/pscips/export/${format}`, filters, {
      responseType: 'blob'
    });
    return response.data;
  }

  // Checklists
  async getChecklistByTipo(tipo: string): Promise<ChecklistItem[]> {
    const response = await this.api.get<ApiResponse<ChecklistItem[]>>(`/checklists/${tipo}`);
    return response.data.data!;
  }

  async getAllTiposOcupacao(): Promise<string[]> {
    const response = await this.api.get<ApiResponse<string[]>>('/checklists');
    return response.data.data!;
  }

  async validateChecklist(checklistItems: ChecklistItem[], responses: ChecklistResponse[]): Promise<{
    isValid: boolean;
    errors: string[];
  }> {
    const response = await this.api.post<ApiResponse<{
      isValid: boolean;
      errors: string[];
    }>>('/checklists/validate', { checklistItems, responses });
    return response.data.data!;
  }

  async calculateProgress(checklistItems: ChecklistItem[], responses: ChecklistResponse[]): Promise<{
    progress: number;
    completed: number;
    total: number;
  }> {
    const response = await this.api.post<ApiResponse<{
      progress: number;
      completed: number;
      total: number;
    }>>('/checklists/progress', { checklistItems, responses });
    return response.data.data!;
  }

  async getChecklistSummary(checklistItems: ChecklistItem[], responses: ChecklistResponse[]): Promise<{
    totalItems: number;
    conformes: number;
    naoConformes: number;
    naoAplicaveis: number;
    pendentes: number;
  }> {
    const response = await this.api.post<ApiResponse<{
      totalItems: number;
      conformes: number;
      naoConformes: number;
      naoAplicaveis: number;
      pendentes: number;
    }>>('/checklists/summary', { checklistItems, responses });
    return response.data.data!;
  }

  // Responsáveis Técnicos
  async getAllResponsaveis(): Promise<User[]> {
    const response = await this.api.get<ApiResponse<User[]>>('/responsaveis');
    return response.data.data!;
  }

  async getResponsavelById(id: string): Promise<User> {
    const response = await this.api.get<ApiResponse<User>>(`/responsaveis/${id}`);
    return response.data.data!;
  }

  async createResponsavel(userData: Omit<User, 'id' | 'createdAt'>): Promise<User> {
    const response = await this.api.post<ApiResponse<User>>('/responsaveis', userData);
    return response.data.data!;
  }

  async updateResponsavel(id: string, userData: Partial<Omit<User, 'id' | 'createdAt'>>): Promise<User> {
    const response = await this.api.put<ApiResponse<User>>(`/responsaveis/${id}`, userData);
    return response.data.data!;
  }

  async deleteResponsavel(id: string): Promise<void> {
    await this.api.delete(`/responsaveis/${id}`);
  }

  async getResponsaveisAtivos(): Promise<User[]> {
    const response = await this.api.get<ApiResponse<User[]>>('/responsaveis/ativos/list');
    return response.data.data!;
  }

  // Atribuição de Vistorias
  async atribuirResponsavel(
    vistoriaId: string, 
    responsavelId: string, 
    prazoVencimento: string,
    unidadeId?: string
  ): Promise<Vistoria> {
    const response = await this.api.post<ApiResponse<Vistoria>>(`/vistorias/${vistoriaId}/atribuir`, {
      responsavelId,
      prazoVencimento,
      unidadeId
    });
    return response.data.data!;
  }

  async atribuirVistoriaPorUnidade(
    vistoriaId: string,
    unidadeId: string,
    prazoVencimento: string
  ): Promise<Vistoria> {
    const response = await this.api.post<ApiResponse<Vistoria>>(`/vistorias/${vistoriaId}/atribuir-unidade`, {
      unidadeId,
      prazoVencimento
    });
    return response.data.data!;
  }

  async iniciarVistoria(vistoriaId: string): Promise<Vistoria> {
    const response = await this.api.post<ApiResponse<Vistoria>>(`/vistorias/${vistoriaId}/iniciar`);
    return response.data.data!;
  }

  async concluirVistoria(vistoriaId: string, observacoesGerais?: string): Promise<Vistoria> {
    const response = await this.api.post<ApiResponse<Vistoria>>(`/vistorias/${vistoriaId}/concluir`, {
      observacoesGerais
    });
    return response.data.data!;
  }

  // Aprovação (Admin)
  async aprovarVistoria(vistoriaId: string, comentarios?: string): Promise<Vistoria> {
    const response = await this.api.post<ApiResponse<Vistoria>>(`/vistorias/${vistoriaId}/aprovar`, { comentarios });
    return response.data.data!;
  }

  async reprovarVistoria(vistoriaId: string, comentarios?: string): Promise<Vistoria> {
    const response = await this.api.post<ApiResponse<Vistoria>>(`/vistorias/${vistoriaId}/reprovar`, { comentarios });
    return response.data.data!;
  }

  // Etapas processuais (protótipo)
  async gerarTaxa(vistoriaId: string): Promise<Vistoria | null> {
    const r = await this.api.post<ApiResponse<Vistoria | null>>(`/vistorias/${vistoriaId}/taxa/gerar`, {});
    return r.data.data ?? null;
  }

  async pagarTaxa(vistoriaId: string): Promise<Vistoria | null> {
    const r = await this.api.post<ApiResponse<Vistoria | null>>(`/vistorias/${vistoriaId}/taxa/pagar`, {});
    return r.data.data ?? null;
  }

  async solicitarIsencao(vistoriaId: string): Promise<Vistoria | null> {
    const r = await this.api.post<ApiResponse<Vistoria | null>>(`/vistorias/${vistoriaId}/isencao/solicitar`, {});
    return r.data.data ?? null;
  }

  async decidirIsencao(vistoriaId: string, aprovado: boolean): Promise<Vistoria | null> {
    const r = await this.api.post<ApiResponse<Vistoria | null>>(`/vistorias/${vistoriaId}/isencao/decidir`, { aprovado });
    return r.data.data ?? null;
  }

  async agendarRvt(vistoriaId: string): Promise<Vistoria | null> {
    const r = await this.api.post<ApiResponse<Vistoria | null>>(`/vistorias/${vistoriaId}/agendar`, {});
    return r.data.data ?? null;
  }

  async registrarRvt(vistoriaId: string): Promise<Vistoria | null> {
    const r = await this.api.post<ApiResponse<Vistoria | null>>(`/vistorias/${vistoriaId}/rvt/registrar`, {});
    return r.data.data ?? null;
  }

  async emitirAlvara(vistoriaId: string): Promise<Vistoria | null> {
    const r = await this.api.post<ApiResponse<Vistoria | null>>(`/vistorias/${vistoriaId}/alvara/emitir`, {});
    return r.data.data ?? null;
  }

  // Unidades Organizacionais
  async getAllUnidades(filters?: UnidadeFilters): Promise<Unidade[]> {
    const params = new URLSearchParams();
    if (filters?.tipo && filters.tipo !== 'todos') {
      params.append('tipo', filters.tipo);
    }
    if (filters?.cidade) {
      params.append('cidade', filters.cidade);
    }
    if (filters?.ativo !== undefined) {
      params.append('ativo', filters.ativo.toString());
    }
    if (filters?.unidadePaiId) {
      params.append('unidadePaiId', filters.unidadePaiId);
    }
    
    const queryString = params.toString();
    const url = `/unidades${queryString ? `?${queryString}` : ''}`;
    const response = await this.api.get<ApiResponse<Unidade[]>>(url);
    return response.data.data!;
  }

  async getUnidadeById(id: string): Promise<Unidade> {
    const response = await this.api.get<ApiResponse<Unidade>>(`/unidades/${id}`);
    return response.data.data!;
  }

  async getHierarquiaUnidades(): Promise<UnidadeHierarquia[]> {
    const response = await this.api.get<ApiResponse<UnidadeHierarquia[]>>('/unidades/hierarquia');
    return response.data.data!;
  }

  async createUnidade(data: CreateUnidadeRequest): Promise<Unidade> {
    const response = await this.api.post<ApiResponse<Unidade>>('/unidades', data);
    return response.data.data!;
  }

  async updateUnidade(id: string, data: UpdateUnidadeRequest): Promise<Unidade> {
    const response = await this.api.put<ApiResponse<Unidade>>(`/unidades/${id}`, data);
    return response.data.data!;
  }

  async deleteUnidade(id: string): Promise<void> {
    await this.api.delete<ApiResponse<null>>(`/unidades/${id}`);
  }

  // Responsabilidades de Unidades
  async getResponsaveisDaUnidade(unidadeId: string): Promise<UnidadeResponsavel[]> {
    const response = await this.api.get<ApiResponse<UnidadeResponsavel[]>>(`/unidades/${unidadeId}/responsaveis`);
    return response.data.data!;
  }

  async getUnidadesDoUsuario(usuarioId: string): Promise<Unidade[]> {
    const response = await this.api.get<ApiResponse<Unidade[]>>(`/responsaveis/${usuarioId}/unidades`);
    return response.data.data!;
  }

  async atribuirResponsavelUnidade(
    unidadeId: string,
    data: AtribuirResponsavelUnidadeRequest
  ): Promise<UnidadeResponsavel> {
    const response = await this.api.post<ApiResponse<UnidadeResponsavel>>(
      `/unidades/${unidadeId}/responsaveis`,
      data
    );
    return response.data.data!;
  }

  async removerResponsavelUnidade(unidadeId: string, responsavelId: string): Promise<void> {
    await this.api.delete<ApiResponse<null>>(`/unidades/${unidadeId}/responsaveis/${responsavelId}`);
  }

  async definirResponsavelPrincipal(unidadeId: string, responsavelId: string): Promise<UnidadeResponsavel> {
    const response = await this.api.post<ApiResponse<UnidadeResponsavel>>(
      `/unidades/${unidadeId}/responsaveis/${responsavelId}/principal`
    );
    return response.data.data!;
  }
}

// Instância única do serviço
const apiService = new ApiService();

// Exportação nomeada
export { apiService };

// Exportação default como alternativa
export default apiService;
