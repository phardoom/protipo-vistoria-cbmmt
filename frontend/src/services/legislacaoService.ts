import axios, { AxiosInstance } from 'axios';
import type { 
  Legislacao, 
  LegislacaoVersao, 
  ChecklistItemLegislacao,
  CreateLegislacaoRequest,
  CreateLegislacaoVersaoRequest,
  VincularLegislacaoItemRequest,
  ApiResponse 
} from '../types';

class LegislacaoService {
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
      (response) => {
        return response;
      },
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('auth_token');
          localStorage.removeItem('auth_user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  async listarLegislacoes(vigentes?: boolean): Promise<Legislacao[]> {
    const url = vigentes ? '/legislacoes/vigentes' : '/legislacoes';
    const response = await this.api.get<ApiResponse<Legislacao[]>>(url);
    return response.data.data!;
  }

  async buscarLegislacaoPorId(id: string): Promise<Legislacao> {
    const response = await this.api.get<ApiResponse<Legislacao>>(`/legislacoes/${id}`);
    return response.data.data!;
  }

  async criarLegislacao(data: CreateLegislacaoRequest): Promise<Legislacao> {
    const response = await this.api.post<ApiResponse<Legislacao>>('/legislacoes', data);
    return response.data.data!;
  }

  async atualizarLegislacao(id: string, data: Partial<CreateLegislacaoRequest>): Promise<Legislacao> {
    const response = await this.api.put<ApiResponse<Legislacao>>(`/legislacoes/${id}`, data);
    return response.data.data!;
  }

  async criarNovaVersao(id: string, data: CreateLegislacaoVersaoRequest): Promise<LegislacaoVersao> {
    const response = await this.api.post<ApiResponse<LegislacaoVersao>>(`/legislacoes/${id}/versoes`, data);
    return response.data.data!;
  }

  async listarVersoes(id: string): Promise<LegislacaoVersao[]> {
    const response = await this.api.get<ApiResponse<LegislacaoVersao[]>>(`/legislacoes/${id}/versoes`);
    return response.data.data!;
  }

  async vincularItem(id: string, data: VincularLegislacaoItemRequest): Promise<ChecklistItemLegislacao> {
    const response = await this.api.post<ApiResponse<ChecklistItemLegislacao>>(`/legislacoes/${id}/vincular-item`, data);
    return response.data.data!;
  }

  async desvincularItem(id: string, itemId: string): Promise<void> {
    await this.api.delete(`/legislacoes/${id}/desvincular-item/${itemId}`);
  }

  async listarLegislacoesVinculadasItem(itemId: string): Promise<Legislacao[]> {
    const response = await this.api.get<ApiResponse<Legislacao[]>>(`/legislacoes/item/${itemId}/legislacoes`);
    return response.data.data!;
  }

  async revogarLegislacao(id: string, dataRevogacao?: Date): Promise<Legislacao> {
    const response = await this.api.post<ApiResponse<Legislacao>>(`/legislacoes/${id}/revogar`, {
      data_revogacao: dataRevogacao?.toISOString() || new Date().toISOString()
    });
    return response.data.data!;
  }
}

export const legislacaoService = new LegislacaoService();

