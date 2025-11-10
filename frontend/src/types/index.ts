import type { MouseEvent, ReactNode } from 'react';

// Tipos relacionados a Unidades Organizacionais (definidos antes para evitar referência circular)
export type TipoUnidade = 'batalhao' | 'companhia' | 'pelotao';

export interface Unidade {
  id: string;
  codigo: string;
  nome: string;
  nomeCompleto: string;
  tipo: TipoUnidade;
  cidade: string;
  unidadePaiId?: string;
  unidadePai?: Unidade;
  ativo: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

// Tipos compartilhados com o backend
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'responsavel_tecnico' | 'super_admin';
  crea?: string;
  telefone?: string;
  status?: 'ativo' | 'inativo' | 'pendente';
  createdAt: Date;
  unidades?: Unidade[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  token: string;
}

export interface ChecklistItem {
  id: string;
  description: string;
  category: string;
  required: boolean;
  legislacoes?: Legislacao[];
}

export interface Legislacao {
  id: string;
  codigo: string;
  titulo: string;
  descricao: string;
  tipo: 'lei' | 'norma_tecnica' | 'portaria' | 'resolucao' | 'decreto' | 'outro';
  orgao_emissor: string;
  data_publicacao: Date | string;
  data_vigencia: Date | string;
  data_revogacao?: Date | string;
  versao_atual: string;
  ativo: boolean;
  observacoes?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface LegislacaoVersao {
  id: string;
  legislacao_id: string;
  versao: string;
  data_publicacao: Date | string;
  data_vigencia: Date | string;
  conteudo_completo: string;
  alteracoes?: string;
  revogada_por?: string;
  createdAt: Date | string;
}

export interface ChecklistItemLegislacao {
  id: string;
  checklist_item_id: string;
  legislacao_id: string;
  versao_aplicavel: string;
  artigo_paragrafo?: string;
  obrigatorio: boolean;
  createdAt: Date | string;
}

export interface ComplianceAudit {
  id: string;
  tabela_origem: string;
  registro_id: string;
  legislacao_id?: string;
  versao_aplicavel?: string;
  tipo_acao: 'criacao' | 'atualizacao' | 'validacao' | 'vinculacao' | 'desvinculacao';
  usuario_id: string;
  timestamp: Date | string;
  detalhes?: string;
}

export interface CreateLegislacaoRequest {
  codigo: string;
  titulo: string;
  descricao: string;
  tipo: 'lei' | 'norma_tecnica' | 'portaria' | 'resolucao' | 'decreto' | 'outro';
  orgao_emissor: string;
  data_publicacao: string;
  data_vigencia: string;
  conteudo_completo: string;
  observacoes?: string;
}

export interface CreateLegislacaoVersaoRequest {
  versao: string;
  data_publicacao: string;
  data_vigencia: string;
  conteudo_completo: string;
  alteracoes?: string;
}

export interface VincularLegislacaoItemRequest {
  checklist_item_id: string;
  versao_aplicavel: string;
  artigo_paragrafo?: string;
  obrigatorio: boolean;
}

export interface Checklist {
  id: string;
  tipoOcupacao: 'comercial' | 'industrial' | 'residencial';
  items: ChecklistItem[];
}

export interface ChecklistResponse {
  id: string;
  conformidade: 'sim' | 'nao' | 'na';
  observacao?: string;
}

export interface Foto {
  id: string;
  base64: string;
  latitude: number;
  longitude: number;
  timestamp: Date;
  descricao?: string;
}

export interface Edificacao {
  id: string;
  endereco: string;
  numero: string;
  bairro: string;
  cidade: string;
  cep: string;
  tipoOcupacao: 'comercial' | 'industrial' | 'residencial';
  proprietario: {
    nome: string;
    cpf: string;
    telefone: string;
  };
  responsavelTecnico: {
    nome: string;
    crea: string;
    telefone: string;
  };
  coordenadas: {
    latitude: number;
    longitude: number;
  };
}

export interface Vistoria {
  id: string;
  edificacao: Edificacao;
  checklist: ChecklistResponse[];
  fotos: Foto[];
  status: 'em_andamento' | 'concluida' | 'aprovada' | 'reprovada' | 'aguardando_responsavel' | 'em_execucao' | 'aguardando_aprovacao';
  protocolo?: string;
  dataInicio: Date;
  dataConclusao?: Date;
  observacoesGerais?: string;
  responsavelTecnicoId?: string;
  unidadeId?: string;
  unidade?: Unidade;
  prazoVencimento?: string;
  dataAtribuicao?: string;
  statusAprovacao?: 'pendente' | 'aprovada' | 'reprovada' | 'correcao_solicitada';
  comentariosAprovacao?: string;
  dataAprovacao?: string;
  aprovadoPor?: string;
  etapas?: {
    taxa?: 'nao_gerada' | 'gerada' | 'paga' | 'isencao_solicitada' | 'isencao_aprovada' | 'isencao_reprovada';
    agendamento?: 'nao_agendado' | 'agendado';
    rvt?: 'nao_registrado' | 'registrado';
    alvara?: 'nao_emitido' | 'emitido';
  };
}

export interface HistoricoAprovacao {
  id: string;
  vistoriaId: string;
  acao: 'aprovada' | 'reprovada' | 'correcao_solicitada';
  comentarios?: string;
  usuario: string;
  data: string;
}

export interface DashboardStats {
  totalVistorias: number;
  vistoriasPendentes: number;
  vistoriasAprovadas: number;
  vistoriasReprovadas: number;
  vistoriasEmExecucao?: number;
  vistoriasAguardandoAprovacao?: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PscipProcess {
  id: string;
  numeroProcesso: string;
  edificacao: Edificacao;
  responsavelTecnico: {
    nome: string;
    crea: string;
    telefone: string;
    email: string;
  };
  status: 'aprovado' | 'pendente' | 'reprovado';
  dataAprovacao: string | Date;
  normaTecnica: string;
  risco: 'baixo' | 'medio' | 'alto';
  autoVistoriaElegivel: boolean;
  observacoes?: string;
}

export interface PscipFilters {
  cidade?: string;
  status?: 'aprovado' | 'pendente' | 'reprovado' | 'todos';
  risco?: 'baixo' | 'medio' | 'alto' | 'todos';
  tipoOcupacao?: 'comercial' | 'industrial' | 'residencial' | 'todos';
  responsavelTecnico?: string;
  normaTecnica?: string;
  dataInicio?: string;
  dataFim?: string;
}

export type ExportFormat = 'pdf' | 'excel';

export interface UpdateElegibilidadeRequest {
  elegivel: boolean;
  observacao?: string;
}

export interface AtribuirResponsavelRequest {
  responsavelId: string;
  unidadeId?: string;
}

export interface UnidadeResponsavel {
  id: string;
  unidadeId: string;
  unidade?: Unidade;
  usuarioId: string;
  usuario?: User;
  responsavelPrincipal: boolean;
  dataInicio: Date | string;
  dataFim?: Date | string;
  ativo: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface UnidadeFilters {
  tipo?: TipoUnidade | 'todos';
  cidade?: string;
  ativo?: boolean;
  unidadePaiId?: string;
}

export interface CreateUnidadeRequest {
  codigo: string;
  nome: string;
  nomeCompleto: string;
  tipo: TipoUnidade;
  cidade: string;
  unidadePaiId?: string;
}

export interface UpdateUnidadeRequest {
  codigo?: string;
  nome?: string;
  nomeCompleto?: string;
  tipo?: TipoUnidade;
  cidade?: string;
  unidadePaiId?: string;
  ativo?: boolean;
}

export interface AtribuirUnidadeRequest {
  unidadeId: string;
  prazoVencimento: string;
}

export interface AtribuirResponsavelUnidadeRequest {
  usuarioId: string;
  responsavelPrincipal?: boolean;
  dataInicio?: string;
}

export interface UnidadeHierarquia extends Unidade {
  filhos?: UnidadeHierarquia[];
  responsaveis?: UnidadeResponsavel[];
}

// Tipos específicos do frontend
export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface VistoriaContextType {
  vistoriaAtual: Vistoria | null;
  setVistoriaAtual: (vistoria: Vistoria | null) => void;
  updateChecklist: (responses: ChecklistResponse[]) => void;
  addFoto: (foto: Omit<Foto, 'id'>) => void;
  removeFoto: (fotoId: string) => void;
  finalizarVistoria: (observacoesGerais?: string) => Promise<void>;
}

export interface GeolocationPosition {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

export interface CameraCaptureOptions {
  quality?: number;
  maxWidth?: number;
  maxHeight?: number;
}

export interface FormFieldProps {
  label: string;
  name: string;
  type?: 'text' | 'email' | 'password' | 'tel' | 'number' | 'date';
  placeholder?: string;
  required?: boolean;
  error?: string;
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  icon?: ReactNode;
  children?: ReactNode;
  hint?: string;
}

export interface ButtonProps {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'success' | 'warning' | 'error' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  disabled?: boolean;
  loading?: boolean;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
}

export interface BadgeProps {
  children: ReactNode;
  variant?: 'success' | 'warning' | 'error' | 'info' | 'gray';
  className?: string;
}

export interface CardProps {
  children: ReactNode;
  className?: string;
  header?: ReactNode;
  footer?: ReactNode;
}

export interface LoadingProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
  className?: string;
}

export interface PhotoCardProps {
  foto: Foto;
  onRemove?: (fotoId: string) => void;
  showActions?: boolean;
}

export interface ChecklistItemProps {
  item: ChecklistItem;
  response?: ChecklistResponse;
  onChange: (response: ChecklistResponse) => void;
  disabled?: boolean;
}

export interface StatCardProps {
  title: string;
  value: number | string;
  icon: ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  className?: string;
}
