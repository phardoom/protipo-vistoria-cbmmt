import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../contexts/AuthContext';
import { useAdmin } from '../hooks/useAdmin';
import { Card, Button, Loading, AngularCard, AngularButton, AngularChip } from '../components/atoms';
import { StatCard, StatusBadge, AngularList, AngularListItem } from '../components/molecules';
import { PscipFilterSection } from '../components/organisms/PscipFilterSection';
import { usePscipFilters } from '../hooks/usePscipFilters';
import type { StatusBadgeStatus } from '../components/molecules/StatusBadge';
import { PscipProcessCard } from '../components/organisms/PscipProcessCard';
import { useAutoVistoriaStarter } from '../hooks/useAutoVistoriaStarter';
import { apiService } from '../services/api';
import type { DashboardStats, Vistoria, User, PscipProcess } from '../types';

interface ResponsavelTecnicoSimplificado {
  id: string;
  name: string;
  crea: string;
}
import { toast } from 'react-toastify';
import { 
  Plus, 
  FileText, 
  CheckCircle, 
  XCircle, 
  Clock,
  Users,
  Eye,
  Play,
  User as UserIcon,
  BarChart3,
  Filter
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthContext();
  const { isAdmin, isSuperAdmin } = useAdmin();
  const [activeTab, setActiveTab] = useState<'overview' | 'processos'>('overview');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [vistoriasRecentes, setVistoriasRecentes] = useState<Vistoria[]>([]);
  const [todasVistorias, setTodasVistorias] = useState<Vistoria[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [responsaveisTecnicos, setResponsaveisTecnicos] = useState<User[]>([]);
  const [pscipProcessos, setPscipProcessos] = useState<PscipProcess[]>([]);
  const { startAutoVistoria, startingId } = useAutoVistoriaStarter();
  
  // Hook para filtros de processos PSCIP
  const pscipFilters = usePscipFilters();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      
      if (isAdmin) {
        // Admin vê todas as vistorias e estatísticas gerais
        const [statsData, vistoriasData, responsaveisData, processosData] = await Promise.all([
          apiService.getDashboardStats(),
          apiService.getAllVistorias(),
          apiService.getAllResponsaveis(),
          apiService.getPscipProcesses()
        ]);

        setStats(statsData);
        setVistoriasRecentes(vistoriasData.slice(0, 5));
        setTodasVistorias(vistoriasData);
        setResponsaveisTecnicos(responsaveisData);
        setPscipProcessos(processosData);
      } else {
        // RT vê apenas suas vistorias
        const [vistoriasData, processosData] = await Promise.all([
          apiService.getAllVistorias(),
          apiService.getPscipProcesses()
        ]);
        const minhasVistorias = vistoriasData.filter(v => v.responsavelTecnicoId === user?.id);

        // Calcular estatísticas pessoais
        const statsPessoais: DashboardStats = {
          totalVistorias: minhasVistorias.length,
          vistoriasPendentes: minhasVistorias.filter(v => v.status === 'aguardando_responsavel' || v.status === 'em_execucao').length,
          vistoriasAprovadas: minhasVistorias.filter(v => v.status === 'aprovada').length,
          vistoriasReprovadas: minhasVistorias.filter(v => v.status === 'reprovada').length
        };

        setStats(statsPessoais);
        setVistoriasRecentes(minhasVistorias.slice(0, 5));
        setTodasVistorias(minhasVistorias);
        setPscipProcessos(processosData);
      }
    } catch (error) {
      console.error('Erro ao carregar dados do dashboard:', error);
      toast.error('Erro ao carregar dados do dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  const resolveStatusForBadge = (status: string): StatusBadgeStatus => {
    const allowedStatuses: StatusBadgeStatus[] = [
      'aguardando_responsavel',
      'em_execucao',
      'aguardando_aprovacao',
      'em_andamento',
      'concluida',
      'aprovada',
      'reprovada',
    ];

    if ((allowedStatuses as string[]).includes(status)) {
      return status as StatusBadgeStatus;
    }

    return 'em_andamento';
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(new Date(date));
  };

  const handleIniciarVistoria = async (vistoriaId: string) => {
    try {
      await apiService.iniciarVistoria(vistoriaId);
      toast.success('Vistoria iniciada com sucesso!');
      await loadDashboardData();
    } catch (error) {
      console.error('Erro ao iniciar vistoria:', error);
      toast.error('Erro ao iniciar vistoria');
    }
  };

  const aprovarVistoria = async (vistoriaId: string) => {
    try {
      await apiService.aprovarVistoria(vistoriaId);
      toast.success('Vistoria aprovada');
      await loadDashboardData();
    } catch (error) {
      console.error('Erro ao aprovar vistoria:', error);
      toast.error('Falha ao aprovar vistoria');
    }
  };

  const reprovarVistoria = async (vistoriaId: string) => {
    try {
      await apiService.reprovarVistoria(vistoriaId, 'Documentação incompleta');
      toast.info('Vistoria reprovada');
      await loadDashboardData();
    } catch (error) {
      console.error('Erro ao reprovar vistoria:', error);
      toast.error('Falha ao reprovar vistoria');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" text="Carregando dashboard..." />
      </div>
    );
  }

  const processosElegiveis = pscipProcessos.filter((processo) => processo.autoVistoriaElegivel);
  const pendentesAprovacao = todasVistorias.filter(v => v.status === 'aguardando_aprovacao');

  return (
    <div className="bg-gray-50 min-h-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mat-headline">
            Bem-vindo, {user?.name}!
          </h1>
          <p className="text-gray-600 mt-1 mat-body-1">
            {isAdmin 
              ? 'Visão geral de todas as vistorias do sistema'
              : 'Aqui está um resumo das suas vistorias atribuídas'
            }
          </p>
        </div>

        {/* Sistema de Abas */}
        {isAdmin && (
          <div className="mb-8">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'overview'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <BarChart3 className="h-4 w-4 mr-2 inline" />
                  Visão Geral
                </button>
                <button
                  onClick={() => setActiveTab('processos')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'processos'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Filter className="h-4 w-4 mr-2 inline" />
                  PSCIP/Auto-vistoria
                </button>
              </nav>
            </div>
          </div>
        )}

        {/* Seção de Compliance (Super Admin) */}
        {isSuperAdmin && (
          <div className="mb-8 grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Gestão de Legislações</h3>
                  <p className="text-gray-600 text-sm">Crie e gerencie legislações, versões e vínculos.</p>
                </div>
                <Button onClick={(e) => navigate('/compliance/legislacoes')}>Abrir</Button>
              </div>
            </Card>
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Auditoria de Compliance</h3>
                  <p className="text-gray-600 text-sm">Visualize logs e gere relatórios de conformidade.</p>
                </div>
                <Button onClick={(e) => navigate('/compliance/auditoria')}>Abrir</Button>
              </div>
            </Card>
          </div>
        )}

        {/* Conteúdo das Abas */}
        {activeTab === 'overview' && (
          <OverviewContent 
            stats={stats}
            vistoriasRecentes={vistoriasRecentes}
            pendentesAprovacao={pendentesAprovacao}
            responsaveisTecnicos={responsaveisTecnicos.map(rt => ({
          id: rt.id,
          name: rt.name,
          crea: rt.crea || ''
        }))}
            processosElegiveis={processosElegiveis}
            isAdmin={isAdmin}
            navigate={navigate}
            handleIniciarVistoria={handleIniciarVistoria}
            startAutoVistoria={startAutoVistoria}
            startingId={startingId}
            resolveStatusForBadge={resolveStatusForBadge}
            formatDate={formatDate}
            onAprovar={aprovarVistoria}
            onReprovar={reprovarVistoria}
          />
        )}

        {isAdmin && activeTab === 'processos' && (
          <PscipFilterSection
            processes={pscipFilters.processes}
            filters={pscipFilters.filters}
            onFiltersChange={pscipFilters.setFilters}
            onClearFilters={pscipFilters.clearFilters}
            onUpdateElegibilidade={pscipFilters.updateElegibilidade}
            onAssignResponsavel={pscipFilters.assignResponsavel}
            onExport={pscipFilters.exportProcesses}
            responsaveisTecnicos={pscipFilters.responsaveisTecnicos.map(rt => ({
              id: rt.id,
              name: rt.name,
              crea: rt.crea || ''
            }))}
            isLoading={pscipFilters.isLoading}
            isExporting={pscipFilters.isExporting}
            currentPage={pscipFilters.currentPage}
            totalPages={pscipFilters.totalPages}
            onPageChange={pscipFilters.goToPage}
          />
        )}
      </div>
    </div>
  );
};

// Componente separado para o conteúdo da aba Overview
const OverviewContent: React.FC<{
  stats: DashboardStats | null;
  vistoriasRecentes: Vistoria[];
  pendentesAprovacao: Vistoria[];
  responsaveisTecnicos: ResponsavelTecnicoSimplificado[];
  processosElegiveis: PscipProcess[];
  isAdmin: boolean;
  navigate: (path: string) => void;
  handleIniciarVistoria: (id: string) => Promise<void>;
  startAutoVistoria: (id: string) => void;
  startingId: string | null;
  resolveStatusForBadge: (status: string) => StatusBadgeStatus;
  formatDate: (date: Date) => string;
  onAprovar: (id: string) => void;
  onReprovar: (id: string) => void;
}> = ({
  stats,
  vistoriasRecentes,
  pendentesAprovacao,
  responsaveisTecnicos,
  processosElegiveis,
  isAdmin,
  navigate,
  handleIniciarVistoria,
  startAutoVistoria,
  startingId,
  resolveStatusForBadge,
  formatDate,
  onAprovar,
  onReprovar
}) => {
  return (
    <>
      {/* Stats Grid */}
        {stats && (
          <div className={`grid grid-cols-1 md:grid-cols-2 ${isAdmin ? 'lg:grid-cols-6' : 'lg:grid-cols-2'} gap-6 mb-8`}>
            <StatCard
              title="Total de Vistorias"
              value={stats.totalVistorias}
              icon={<FileText className="h-6 w-6" />}
              trend="neutral"
            />
            <StatCard
              title="Pendentes"
              value={stats.vistoriasPendentes}
              icon={<Clock className="h-6 w-6" />}
              trend="up"
              trendValue="+2 esta semana"
            />
            {isAdmin && (
              <>
                <StatCard
                  title="Aprovadas"
                  value={stats.vistoriasAprovadas}
                  icon={<CheckCircle className="h-6 w-6" />}
                  trend="up"
                  trendValue="+5 este mês"
                />
                <StatCard
                  title="Reprovadas"
                  value={stats.vistoriasReprovadas}
                  icon={<XCircle className="h-6 w-6" />}
                  trend="down"
                  trendValue="-1 esta semana"
                />
                <StatCard
                  title="Em execução"
                  value={stats.vistoriasEmExecucao || 0}
                  icon={<Play className="h-6 w-6" />}
                  trend="neutral"
                />
                <StatCard
                  title="Aguardando aprovação"
                  value={stats.vistoriasAguardandoAprovacao || 0}
                  icon={<Clock className="h-6 w-6" />}
                  trend="neutral"
                />
              </>
            )}
          </div>
        )}

        {/* Pendentes de Aprovação (Admin) */}
        {isAdmin && pendentesAprovacao && pendentesAprovacao.length > 0 && (
          <AngularCard className="mb-8" elevation={3}>
            <div className="mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Vistorias pendentes de aprovação</h2>
              <p className="text-gray-600 text-sm">Documentação enviada pelo RT. Revise e aprove.</p>
            </div>
            <AngularList>
              {pendentesAprovacao.slice(0, 5).map(v => {
                const hasChecklist = (v.checklist?.length || 0) > 0;
                const hasFotos = (v.fotos?.length || 0) > 0;
                const hasProtocolo = !!v.protocolo;
                const completo = hasChecklist && hasFotos && hasProtocolo;
                return (
                  <AngularListItem key={v.id}>
                    <div className="flex items-center justify-between w-full">
                      <div>
                        <div className="font-medium text-gray-900">
                          {v.edificacao.endereco}, {v.edificacao.numero}
                        </div>
                        <div className="text-sm text-gray-600">
                          Checklist: {hasChecklist ? 'ok' : 'pendente'} • Fotos: {hasFotos ? v.fotos.length : 0} • Protocolo: {hasProtocolo ? v.protocolo : 'pendente'}
                        </div>
                        <div className="text-xs mt-1">
                          {completo ? (
                            <AngularChip variant="success" size="small">Documentação completa</AngularChip>
                          ) : (
                            <AngularChip variant="warning" size="small">Documentação parcial</AngularChip>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <AngularButton variant="outline" size="small" onClick={() => navigate(`/vistoria/${v.id}`)}>
                          Ver detalhes
                        </AngularButton>
                        <AngularButton size="small" onClick={() => onAprovar(v.id)}>
                          Aprovar
                        </AngularButton>
                        <AngularButton variant="outline" size="small" onClick={() => onReprovar(v.id)}>
                          Reprovar
                        </AngularButton>
                      </div>
                    </div>
                  </AngularListItem>
                );
              })}
            </AngularList>
          </AngularCard>
        )}

        {/* Actions */}
        <div className={`grid grid-cols-1 ${isAdmin ? 'lg:grid-cols-3' : ''} gap-6 mb-8`}>
          <AngularCard className={isAdmin ? 'lg:col-span-2' : ''} elevation={3}>
            <div className="mb-4">
              <h2 className="text-xl font-semibold text-gray-900 mb-2 mat-title">
                Ações Disponíveis
              </h2>
              <p className="text-gray-600 text-sm mat-body-2">
                Gerencie vistorias e responsáveis técnicos
              </p>
            </div>
            <div className="space-y-3">
              <AngularButton
                variant="outline"
                onClick={() => navigate('/vistorias')}
                className="w-full justify-start"
                size="large"
              >
                <FileText className="h-5 w-5 mr-3" />
                Ver Todas as Vistorias
              </AngularButton>
              {isAdmin && (
                <AngularButton
                  variant="outline"
                  onClick={() => navigate('/responsaveis')}
                  className="w-full justify-start"
                  size="large"
                >
                  <Users className="h-5 w-5 mr-3" />
                  Gerenciar Responsáveis
                </AngularButton>
              )}
            </div>
          </AngularCard>

          {isAdmin && (
            <AngularCard elevation={3}>
              <div className="mb-4">
                <h2 className="text-xl font-semibold text-gray-900 mb-2 mat-title">
                  Resumo do Dia
                </h2>
                <p className="text-gray-600 text-sm mat-body-2">
                  Atividades de hoje
                </p>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Vistorias hoje:</span>
                  <AngularChip variant="primary" size="small">0</AngularChip>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Concluídas:</span>
                  <AngularChip variant="success" size="small">0</AngularChip>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Pendentes:</span>
                  <AngularChip variant="warning" size="small">0</AngularChip>
                </div>
              </div>
            </AngularCard>
          )}
        </div>

        {/* Admin Section - Responsáveis Técnicos */}
        {isAdmin && responsaveisTecnicos.length > 0 && (
          <AngularCard className="mb-8" elevation={3}>
            <div className="mb-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                    <Users className="w-5 h-5 mr-2 text-blue-600" />
                    Responsáveis Técnicos Ativos
                  </h2>
                  <p className="text-gray-600 text-sm mt-1">
                    {responsaveisTecnicos.length} responsáveis cadastrados
                  </p>
                </div>
                <AngularButton
                  variant="outline"
                  onClick={() => navigate('/responsaveis')}
                  size="small"
                >
                  Gerenciar
                </AngularButton>
              </div>
            </div>
            <AngularList>
              {responsaveisTecnicos.slice(0, 6).map((rt) => (
                <AngularListItem key={rt.id}>
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <UserIcon className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {rt.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        CREA: {rt.crea}
                      </p>
                    </div>
                    <AngularChip variant="success" size="small">Ativo</AngularChip>
                  </div>
                </AngularListItem>
              ))}
            </AngularList>
          </AngularCard>
        )}

        {/* Recent Vistorias */}
        <AngularCard elevation={3}>
          <div className="mb-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  {isAdmin ? 'Todas as Vistorias' : 'Minhas Vistorias'}
                </h2>
                <p className="text-gray-600 text-sm mt-1">
                  {vistoriasRecentes.length} vistorias encontradas
                </p>
              </div>
              <AngularButton
                variant="outline"
                onClick={() => navigate('/vistorias')}
                size="small"
              >
                Ver todas
              </AngularButton>
            </div>
          </div>

          {vistoriasRecentes.length === 0 && processosElegiveis.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Nenhuma vistoria encontrada</p>
              <p className="text-sm text-gray-400 mt-2">
                As vistorias serão criadas automaticamente através dos processos PSCIP
              </p>
            </div>
          ) : (
            <AngularList>
              {vistoriasRecentes.map((vistoria) => (
                <AngularListItem key={vistoria.id}>
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <div>
                          <h3 className="text-sm font-medium text-gray-900">
                            {vistoria.edificacao.endereco}, {vistoria.edificacao.numero}
                          </h3>
                          <p className="text-sm text-gray-500">
                            {vistoria.edificacao.bairro}, {vistoria.edificacao.cidade}
                          </p>
                          {isAdmin && vistoria.responsavelTecnicoId && (
                            <p className="text-xs text-blue-600">
                              RT: {responsaveisTecnicos.find(rt => rt.id === vistoria.responsavelTecnicoId)?.name || 'N/A'}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="text-sm text-gray-500">
                          {formatDate(vistoria.dataInicio)}
                        </p>
                        <p className="text-xs text-gray-400">
                          {vistoria.protocolo || 'Sem protocolo'}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <StatusBadge status={resolveStatusForBadge(vistoria.status)} />
                        <div className="flex space-x-1">
                          <AngularButton
                            variant="text"
                            size="small"
                            onClick={() => navigate(`/vistoria/${vistoria.id}`)}
                          >
                            <Eye className="w-4 h-4" />
                          </AngularButton>
                          {!isAdmin && vistoria.status === 'aguardando_responsavel' && (
                            <AngularButton
                              variant="text"
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleIniciarVistoria(vistoria.id);
                              }}
                            >
                              <Play className="w-4 h-4" />
                            </AngularButton>
                          )}
                          {!isAdmin && vistoria.status === 'em_execucao' && (
                            <AngularButton
                              variant="text"
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/vistoria/${vistoria.id}/checklist`);
                              }}
                            >
                              <FileText className="w-4 h-4" />
                            </AngularButton>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </AngularListItem>
              ))}
            </AngularList>
          )}

          {processosElegiveis.length > 0 && (
            <div className="mt-8">
              <div className="mb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-success-600" />
                      <span>Processos aptos à Auto-vistoria</span>
                    </h3>
                    <p className="text-gray-600 text-sm mt-1">
                      {processosElegiveis.length} processos elegíveis
                    </p>
                  </div>
                  <AngularButton variant="outline" size="small" onClick={() => navigate('/pscip')}>
                    Ver processos
                  </AngularButton>
                </div>
              </div>
              <div className="space-y-4">
                {processosElegiveis.map((processo) => (
                  <PscipProcessCard
                    key={processo.id}
                    process={processo}
                    mode={isAdmin ? 'admin' : 'responsavel'}
                    onStart={
                      isAdmin ? undefined : () => startAutoVistoria(processo.id)
                    }
                    isStarting={!isAdmin && startingId === processo.id}
                    showPreparationStatus={!isAdmin}
                  />
                ))}
              </div>
            </div>
          )}
        </AngularCard>
    </>
  );
};

