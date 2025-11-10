import axios, { AxiosInstance } from 'axios';
import type { 
  ComplianceAudit,
  ApiResponse 
} from '../types';

export interface ComplianceValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  legislacoesAplicaveis: string[];
}

export interface ComplianceReport {
  vistoriaId: string;
  dataValidacao: Date | string;
  resultado: ComplianceValidationResult;
  itensValidados: number;
  itensConformes: number;
  itensNaoConformes: number;
}

class ComplianceService {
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

  async listarAuditoria(filtros?: {
    tabela_origem?: string;
    registro_id?: string;
    legislacao_id?: string;
    usuario_id?: string;
    tipo_acao?: string;
  }): Promise<ComplianceAudit[]> {
    const params = new URLSearchParams();
    if (filtros?.tabela_origem) params.append('tabela_origem', filtros.tabela_origem);
    if (filtros?.registro_id) params.append('registro_id', filtros.registro_id);
    if (filtros?.legislacao_id) params.append('legislacao_id', filtros.legislacao_id);
    if (filtros?.usuario_id) params.append('usuario_id', filtros.usuario_id);
    if (filtros?.tipo_acao) params.append('tipo_acao', filtros.tipo_acao);

    const url = `/compliance/audit${params.toString() ? `?${params.toString()}` : ''}`;
    const response = await this.api.get<ApiResponse<ComplianceAudit[]>>(url);
    return response.data.data!;
  }

  async gerarRelatorio(vistoriaId: string): Promise<ComplianceReport> {
    const response = await this.api.get<ApiResponse<ComplianceReport>>(`/compliance/relatorio/${vistoriaId}`);
    return response.data.data!;
  }

  async validarVistoria(vistoriaId: string): Promise<ComplianceValidationResult> {
    const response = await this.api.post<ApiResponse<ComplianceValidationResult>>(
      `/compliance/validar-vistoria/${vistoriaId}`
    );
    return response.data.data!;
  }

  async validarLegislacaoVigente(legislacaoId: string, dataReferencia?: Date): Promise<{ isValid: boolean; dataReferencia: Date }> {
    const params = new URLSearchParams();
    if (dataReferencia) {
      params.append('data_referencia', dataReferencia.toISOString());
    }

    const url = `/compliance/validar-legislacao/${legislacaoId}${params.toString() ? `?${params.toString()}` : ''}`;
    const response = await this.api.get<ApiResponse<{ isValid: boolean; dataReferencia: Date }>>(url);
    return response.data.data!;
  }
}

export const complianceService = new ComplianceService();

