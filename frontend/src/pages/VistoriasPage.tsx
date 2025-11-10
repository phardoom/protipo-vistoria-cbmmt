import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Loading } from '../components/atoms';
import { apiService } from '../services/api';
import { useAdmin } from '../hooks/useAdmin';
import type { User, Vistoria, Unidade } from '../types';
import { toast } from 'react-toastify';
import { Filter, CheckCircle, XCircle, Play, Eye, Users } from 'lucide-react';

type StatusFilter = 'todos' | Vistoria['status'];

export const VistoriasPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAdmin();
  const [vistorias, setVistorias] = useState<Vistoria[]>([]);
  const [responsaveis, setResponsaveis] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('todos');
  const [rtFilter, setRtFilter] = useState<string>('todos');
  const [unidadeFilter, setUnidadeFilter] = useState<string>('todos');
  const [unidades, setUnidades] = useState<Unidade[]>([]);
  const [assigningId, setAssigningId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [vistoriasData, responsaveisData, unidadesData] = await Promise.all([
        apiService.getAllVistorias(),
        apiService.getAllResponsaveis(),
        apiService.getAllUnidades({ ativo: true }),
      ]);
      setVistorias(vistoriasData);
      setResponsaveis(responsaveisData.filter(r => r.role === 'responsavel_tecnico'));
      setUnidades(unidadesData);
    } catch (error) {
      console.error('Erro ao carregar vistorias:', error);
      toast.error('Erro ao carregar vistorias');
    } finally {
      setIsLoading(false);
    }
  };

  const filtered = useMemo(() => {
    return vistorias.filter(v => {
      const byStatus = statusFilter === 'todos' ? true : v.status === statusFilter;
      const byRt = rtFilter === 'todos' ? true : v.responsavelTecnicoId === rtFilter;
      const byUnidade = unidadeFilter === 'todos' ? true : v.unidadeId === unidadeFilter;
      return byStatus && byRt && byUnidade;
    });
  }, [vistorias, statusFilter, rtFilter, unidadeFilter]);

  const iniciar = async (id: string) => {
    try {
      setActionLoading(id);
      await apiService.iniciarVistoria(id);
      toast.success('Vistoria iniciada');
      await loadData();
    } catch (e) {
      toast.error('Falha ao iniciar vistoria');
    } finally {
      setActionLoading(null);
    }
  };

  const finalizar = async (id: string) => {
    try {
      setActionLoading(id);
      await apiService.finalizarVistoria(id);
      toast.success('Vistoria finalizada e enviada para aprovação');
      await loadData();
    } catch (e) {
      toast.error('Falha ao finalizar vistoria');
    } finally {
      setActionLoading(null);
    }
  };

  const aprovar = async (id: string) => {
    try {
      setActionLoading(id);
      await apiService.aprovarVistoria(id);
      toast.success('Vistoria aprovada');
      await loadData();
    } catch (e) {
      toast.error('Falha ao aprovar vistoria');
    } finally {
      setActionLoading(null);
    }
  };

  const reprovar = async (id: string) => {
    try {
      setActionLoading(id);
      await apiService.reprovarVistoria(id, 'Não conforme com o checklist');
      toast.info('Vistoria reprovada');
      await loadData();
    } catch (e) {
      toast.error('Falha ao reprovar vistoria');
    } finally {
      setActionLoading(null);
    }
  };

  const atribuir = async (vistoriaId: string, responsavelId: string) => {
    try {
      setAssigningId(vistoriaId);
      const prazo = new Date();
      prazo.setDate(prazo.getDate() + 7);
      await apiService.atribuirResponsavel(
        vistoriaId,
        responsavelId,
        prazo.toISOString().split('T')[0]
      );
      toast.success('Responsável atribuído');
      await loadData();
    } catch (e) {
      toast.error('Falha ao atribuir responsável');
    } finally {
      setAssigningId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loading />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Vistorias</h1>
            <p className="text-gray-600">Gerencie e acompanhe as vistorias</p>
          </div>
          <Button variant="outline" onClick={loadData}>
            <Filter className="w-4 h-4 mr-2" /> Atualizar
          </Button>
        </div>

        <Card className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Status</label>
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value as StatusFilter)}
                className="w-full border rounded-md p-2"
              >
                <option value="todos">Todos</option>
                <option value="aguardando_responsavel">Aguardando responsável</option>
                <option value="em_execucao">Em execução</option>
                <option value="aguardando_aprovacao">Aguardando aprovação</option>
                <option value="aprovada">Aprovada</option>
                <option value="reprovada">Reprovada</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Responsável Técnico</label>
              <select
                value={rtFilter}
                onChange={e => setRtFilter(e.target.value)}
                className="w-full border rounded-md p-2"
              >
                <option value="todos">Todos</option>
                {responsaveis.map(rt => (
                  <option key={rt.id} value={rt.id}>{rt.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Unidade</label>
              <select
                value={unidadeFilter}
                onChange={e => setUnidadeFilter(e.target.value)}
                className="w-full border rounded-md p-2"
              >
                <option value="todos">Todas</option>
                {unidades.map(u => (
                  <option key={u.id} value={u.id}>{u.codigo} - {u.nome}</option>
                ))}
              </select>
            </div>
          </div>
        </Card>

        <div className="space-y-3">
          {filtered.map(v => (
            <Card key={v.id} className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-gray-900">
                    {v.edificacao.endereco}, {v.edificacao.numero}
                  </div>
                  <div className="text-sm text-gray-600">
                    {v.edificacao.bairro} • {v.edificacao.cidade}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Status: {v.status.replaceAll('_',' ')}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button variant="outline" onClick={() => navigate(`/vistoria/${v.id}`)}>
                    <Eye className="w-4 h-4 mr-1" /> Detalhes
                  </Button>

                  {/* Atribuição (Admin) */}
                  {isAdmin && !v.responsavelTecnicoId && (
                    <div className="flex items-center space-x-1">
                      <select
                        className="border rounded-md p-2 text-sm"
                        defaultValue=""
                        onChange={(e) => e.target.value && atribuir(v.id, e.target.value)}
                        disabled={assigningId === v.id}
                      >
                        <option value="" disabled>
                          <Users className="w-4 h-4" /> Atribuir RT
                        </option>
                        {responsaveis.map(rt => (
                          <option key={rt.id} value={rt.id}>{rt.name}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Iniciar (RT) */}
                  {!isAdmin && v.status === 'aguardando_responsavel' && (
                    <Button onClick={() => iniciar(v.id)} disabled={actionLoading === v.id}>
                      <Play className="w-4 h-4 mr-1" /> Iniciar
                    </Button>
                  )}

                  {/* Checklist (RT) */}
                  {!isAdmin && v.status === 'em_execucao' && (
                    <Button onClick={() => navigate(`/vistoria/${v.id}/checklist`)}>
                      <CheckCircle className="w-4 h-4 mr-1" /> Checklist
                    </Button>
                  )}

                  {/* Finalizar (RT) */}
                  {!isAdmin && v.status === 'em_execucao' && (
                    <Button variant="outline" onClick={() => finalizar(v.id)} disabled={actionLoading === v.id}>
                      Enviar para aprovação
                    </Button>
                  )}

                  {/* Aprovar/Reprovar (Admin) */}
                  {isAdmin && v.status === 'aguardando_aprovacao' && (
                    <>
                      <Button onClick={() => aprovar(v.id)} disabled={actionLoading === v.id}>
                        <CheckCircle className="w-4 h-4 mr-1" /> Aprovar
                      </Button>
                      <Button variant="outline" onClick={() => reprovar(v.id)} disabled={actionLoading === v.id}>
                        <XCircle className="w-4 h-4 mr-1" /> Reprovar
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

