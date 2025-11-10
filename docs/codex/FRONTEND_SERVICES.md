# Frontend - Services

## Visão Geral

Os services do frontend são responsáveis por gerenciar a comunicação com a API backend, encapsulando as chamadas HTTP e fornecendo uma interface limpa para os componentes. Eles implementam o padrão de camada de serviço e gerenciam o estado das requisições.

## Estrutura de Services

### 1. API Service (`src/services/api.ts`)

**Responsabilidade:** Configuração base da API e gerenciamento de requisições HTTP.

**Funcionalidades:**
- Configuração do cliente HTTP
- Interceptores de requisição e resposta
- Gerenciamento de tokens de autenticação
- Tratamento de erros global
- Configuração de timeout

**Implementação:**
```typescript
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Interceptor de requisição
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Interceptor de resposta
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Métodos HTTP
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.api.get(url, config);
    return response.data;
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.api.post(url, data, config);
    return response.data;
  }

  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.api.put(url, data, config);
    return response.data;
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.api.delete(url, config);
    return response.data;
  }

  async patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.api.patch(url, data, config);
    return response.data;
  }
}

export const apiService = new ApiService();
```

### 2. Auth Service

**Responsabilidade:** Gerenciar operações de autenticação.

**Funcionalidades:**
- Login de usuário
- Logout de usuário
- Registro de usuário
- Obtenção de dados do usuário
- Renovação de token

**Implementação:**
```typescript
import { apiService } from './api';
import { User, LoginRequest, LoginResponse, RegisterRequest } from '../types';

export class AuthService {
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await apiService.post<LoginResponse>('/auth/login', credentials);
    
    // Armazenar token
    localStorage.setItem('token', response.token);
    
    return response;
  }

  async logout(): Promise<void> {
    try {
      await apiService.post('/auth/logout');
    } finally {
      localStorage.removeItem('token');
    }
  }

  async register(userData: RegisterRequest): Promise<User> {
    return await apiService.post<User>('/auth/register', userData);
  }

  async getCurrentUser(): Promise<User> {
    return await apiService.get<User>('/auth/me');
  }

  async refreshToken(): Promise<LoginResponse> {
    const response = await apiService.post<LoginResponse>('/auth/refresh');
    localStorage.setItem('token', response.token);
    return response;
  }

  isAuthenticated(): boolean {
    const token = localStorage.getItem('token');
    return !!token;
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }
}

export const authService = new AuthService();
```

### 3. Vistoria Service

**Responsabilidade:** Gerenciar operações relacionadas a vistorias.

**Funcionalidades:**
- Listagem de vistorias
- Obtenção de vistoria específica
- Criação de nova vistoria
- Atualização de vistoria
- Exclusão de vistoria
- Upload de fotos
- Atualização de checklist

**Implementação:**
```typescript
import { apiService } from './api';
import { Vistoria, CreateVistoriaRequest, UpdateVistoriaRequest } from '../types';

export class VistoriaService {
  async getAllVistorias(): Promise<Vistoria[]> {
    return await apiService.get<Vistoria[]>('/vistorias');
  }

  async getVistoriaById(id: string): Promise<Vistoria> {
    return await apiService.get<Vistoria>(`/vistorias/${id}`);
  }

  async createVistoria(data: CreateVistoriaRequest): Promise<Vistoria> {
    return await apiService.post<Vistoria>('/vistorias', data);
  }

  async updateVistoria(id: string, data: UpdateVistoriaRequest): Promise<Vistoria> {
    return await apiService.put<Vistoria>(`/vistorias/${id}`, data);
  }

  async deleteVistoria(id: string): Promise<void> {
    await apiService.delete(`/vistorias/${id}`);
  }

  async uploadPhoto(vistoriaId: string, file: File): Promise<string> {
    const formData = new FormData();
    formData.append('photo', file);
    
    const response = await apiService.post<{ url: string }>(
      `/vistorias/${vistoriaId}/photos`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    
    return response.url;
  }

  async updateChecklistItem(
    vistoriaId: string,
    itemId: string,
    status: string,
    observacoes?: string
  ): Promise<void> {
    await apiService.patch(`/vistorias/${vistoriaId}/checklist/${itemId}`, {
      status,
      observacoes,
    });
  }
}

export const vistoriaService = new VistoriaService();
```

### 4. PSCIP Service

**Responsabilidade:** Gerenciar operações relacionadas a processos PSCIP.

**Funcionalidades:**
- Listagem de processos PSCIP
- Obtenção de processo específico
- Criação de novo processo
- Atualização de processo
- Exclusão de processo
- Upload de documentos

**Implementação:**
```typescript
import { apiService } from './api';
import { PscipProcess, CreatePscipRequest, UpdatePscipRequest } from '../types';

export class PscipService {
  async getAllProcesses(): Promise<PscipProcess[]> {
    return await apiService.get<PscipProcess[]>('/pscip');
  }

  async getProcessById(id: string): Promise<PscipProcess> {
    return await apiService.get<PscipProcess>(`/pscip/${id}`);
  }

  async createProcess(data: CreatePscipRequest): Promise<PscipProcess> {
    return await apiService.post<PscipProcess>('/pscip', data);
  }

  async updateProcess(id: string, data: UpdatePscipRequest): Promise<PscipProcess> {
    return await apiService.put<PscipProcess>(`/pscip/${id}`, data);
  }

  async deleteProcess(id: string): Promise<void> {
    await apiService.delete(`/pscip/${id}`);
  }

  async uploadDocument(processId: string, file: File): Promise<string> {
    const formData = new FormData();
    formData.append('document', file);
    
    const response = await apiService.post<{ url: string }>(
      `/pscip/${processId}/documents`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    
    return response.url;
  }
}

export const pscipService = new PscipService();
```

### 5. ResponsavelTecnico Service

**Responsabilidade:** Gerenciar operações relacionadas a responsáveis técnicos.

**Funcionalidades:**
- Listagem de responsáveis
- Obtenção de responsável específico
- Criação de novo responsável
- Atualização de responsável
- Exclusão de responsável
- Busca por CREA

**Implementação:**
```typescript
import { apiService } from './api';
import { ResponsavelTecnico, CreateResponsavelRequest, UpdateResponsavelRequest } from '../types';

export class ResponsavelTecnicoService {
  async getAllResponsaveis(): Promise<ResponsavelTecnico[]> {
    return await apiService.get<ResponsavelTecnico[]>('/responsaveis');
  }

  async getResponsavelById(id: string): Promise<ResponsavelTecnico> {
    return await apiService.get<ResponsavelTecnico>(`/responsaveis/${id}`);
  }

  async createResponsavel(data: CreateResponsavelRequest): Promise<ResponsavelTecnico> {
    return await apiService.post<ResponsavelTecnico>('/responsaveis', data);
  }

  async updateResponsavel(id: string, data: UpdateResponsavelRequest): Promise<ResponsavelTecnico> {
    return await apiService.put<ResponsavelTecnico>(`/responsaveis/${id}`, data);
  }

  async deleteResponsavel(id: string): Promise<void> {
    await apiService.delete(`/responsaveis/${id}`);
  }

  async searchByCrea(crea: string): Promise<ResponsavelTecnico[]> {
    return await apiService.get<ResponsavelTecnico[]>(`/responsaveis/search?crea=${crea}`);
  }
}

export const responsavelTecnicoService = new ResponsavelTecnicoService();
```

### 6. Checklist Service

**Responsabilidade:** Gerenciar operações relacionadas a checklists.

**Funcionalidades:**
- Listagem de checklists
- Obtenção de checklist específico
- Criação de novo checklist
- Atualização de checklist
- Exclusão de checklist
- Obtenção de templates

**Implementação:**
```typescript
import { apiService } from './api';
import { Checklist, CreateChecklistRequest, UpdateChecklistRequest } from '../types';

export class ChecklistService {
  async getAllChecklists(): Promise<Checklist[]> {
    return await apiService.get<Checklist[]>('/checklist');
  }

  async getChecklistById(id: string): Promise<Checklist> {
    return await apiService.get<Checklist>(`/checklist/${id}`);
  }

  async createChecklist(data: CreateChecklistRequest): Promise<Checklist> {
    return await apiService.post<Checklist>('/checklist', data);
  }

  async updateChecklist(id: string, data: UpdateChecklistRequest): Promise<Checklist> {
    return await apiService.put<Checklist>(`/checklist/${id}`, data);
  }

  async deleteChecklist(id: string): Promise<void> {
    await apiService.delete(`/checklist/${id}`);
  }

  async getChecklistTemplates(): Promise<Checklist[]> {
    return await apiService.get<Checklist[]>('/checklist/templates');
  }
}

export const checklistService = new ChecklistService();
```

## Padrões de Implementação

### 1. Estrutura Padrão
```typescript
export class ServiceName {
  async methodName(params: any): Promise<ReturnType> {
    try {
      const response = await apiService.method('/endpoint', params);
      return response;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  private handleError(error: any): Error {
    // Tratamento de erro específico
    return new Error(error.message || 'Erro desconhecido');
  }
}
```

### 2. Tratamento de Erros
- Captura de exceções HTTP
- Logging de erros
- Retorno de erros apropriados
- Tratamento de timeout

### 3. Gerenciamento de Estado
- Cache de dados quando apropriado
- Invalidação de cache
- Sincronização com backend
- Otimistic updates

## Configuração e Uso

### 1. Configuração da API
- URL base configurável
- Timeout configurável
- Headers padrão
- Interceptores globais

### 2. Uso nos Componentes
```typescript
import { vistoriaService } from '../services/vistoriaService';

const MyComponent = () => {
  const [vistorias, setVistorias] = useState([]);

  useEffect(() => {
    const loadVistorias = async () => {
      try {
        const data = await vistoriaService.getAllVistorias();
        setVistorias(data);
      } catch (error) {
        console.error('Erro ao carregar vistorias:', error);
      }
    };

    loadVistorias();
  }, []);

  return (
    // JSX do componente
  );
};
```

## Performance

### 1. Otimização
- Cache de requisições
- Debounce em buscas
- Paginação de resultados
- Lazy loading

### 2. Monitoramento
- Logging de requisições
- Métricas de performance
- Alertas de erro
- Análise de uso

## Segurança

### 1. Autenticação
- Tokens JWT automáticos
- Renovação de token
- Logout automático
- Controle de sessão

### 2. Validação
- Validação de dados de entrada
- Sanitização de dados
- Prevenção de ataques
- Controle de acesso

## Extensibilidade

### 1. Novos Services
- Estrutura modular
- Interface padrão
- Reutilização de código
- Fácil adição de funcionalidades

### 2. Funcionalidades Customizadas
- Implementação de endpoints específicos
- Integração com sistemas externos
- Personalização de comportamento
- Extensão de funcionalidades

## Troubleshooting

### 1. Problemas Comuns
- Erros de conexão
- Problemas de autenticação
- Erros de validação
- Problemas de timeout

### 2. Soluções
- Verificação de configuração
- Análise de logs
- Testes de conectividade
- Debugging de requisições

## Próximos Passos

### 1. Melhorias Planejadas
- Implementação de cache avançado
- Adição de retry automático
- Implementação de offline support
- Otimização de performance

### 2. Novos Services
- Service de relatórios
- Service de notificações
- Service de auditoria
- Service de configurações

### 3. Integração
- Integração com sistemas externos
- Integração com serviços de terceiros
- Integração com sistemas de monitoramento
- Integração com sistemas de analytics
