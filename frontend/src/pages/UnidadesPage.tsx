import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Loading } from '../components/atoms';
import { UnidadeForm } from '../components/organisms/UnidadeForm';
import { UnidadeBadge } from '../components/molecules/UnidadeBadge';
import { StatusBadge } from '../components/molecules/StatusBadge';
import { apiService } from '../services/api';
import { useAdmin } from '../hooks/useAdmin';
import type { Unidade, UnidadeFilters, TipoUnidade } from '../types';
import { toast } from 'react-toastify';
import { Plus, Search, Edit, Trash2, Building2, Filter } from 'lucide-react';

export const UnidadesPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAdmin();
  const [unidades, setUnidades] = useState<Unidade[]>([]);
  const [filteredUnidades, setFilteredUnidades] = useState<Unidade[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [tipoFilter, setTipoFilter] = useState<TipoUnidade | 'todos'>('todos');
  const [cidadeFilter, setCidadeFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingUnidade, setEditingUnidade] = useState<Unidade | null>(null);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/dashboard');
      return;
    }
    loadUnidades();
  }, [isAdmin, navigate]);

  useEffect(() => {
    filterUnidades();
  }, [unidades, searchTerm, tipoFilter, cidadeFilter]);

  const loadUnidades = async () => {
    try {
      setIsLoading(true);
      const filters: UnidadeFilters = {
        tipo: tipoFilter !== 'todos' ? tipoFilter : undefined,
        cidade: cidadeFilter || undefined,
        ativo: true
      };
      const data = await apiService.getAllUnidades(filters);
      setUnidades(data);
    } catch (error) {
      console.error('Erro ao carregar unidades:', error);
      toast.error('Erro ao carregar unidades');
    } finally {
      setIsLoading(false);
    }
  };

  const filterUnidades = () => {
    let filtered = unidades;

    if (searchTerm) {
      filtered = filtered.filter(u =>
        u.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.codigo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.cidade.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredUnidades(filtered);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja desativar esta unidade?')) {
      return;
    }

    try {
      await apiService.deleteUnidade(id);
      toast.success('Unidade desativada com sucesso');
      loadUnidades();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao desativar unidade');
    }
  };

  const handleEdit = (unidade: Unidade) => {
    setEditingUnidade(unidade);
    setShowForm(true);
  };

  const handleNew = () => {
    setEditingUnidade(null);
    setShowForm(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingUnidade(null);
  };

  const handleFormSave = () => {
    setShowForm(false);
    setEditingUnidade(null);
    loadUnidades();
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
            <h1 className="text-2xl font-bold text-gray-900">Unidades Organizacionais</h1>
            <p className="text-gray-600">Gerencie batalhões, companhias e pelotões</p>
          </div>
          <Button variant="primary" onClick={handleNew}>
            <Plus className="w-4 h-4 mr-2" /> Nova Unidade
          </Button>
        </div>

        {showForm ? (
          <UnidadeForm
            unidade={editingUnidade || undefined}
            onSave={handleFormSave}
            onCancel={handleFormClose}
          />
        ) : (
          <>
            <Card className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Buscar</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Buscar por nome, código ou cidade..."
                      className="w-full pl-10 border rounded-md p-2"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Tipo</label>
                  <select
                    value={tipoFilter}
                    onChange={(e) => setTipoFilter(e.target.value as TipoUnidade | 'todos')}
                    className="w-full border rounded-md p-2"
                  >
                    <option value="todos">Todos</option>
                    <option value="batalhao">Batalhão</option>
                    <option value="companhia">Companhia</option>
                    <option value="pelotao">Pelotão</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Cidade</label>
                  <input
                    type="text"
                    value={cidadeFilter}
                    onChange={(e) => setCidadeFilter(e.target.value)}
                    placeholder="Filtrar por cidade..."
                    className="w-full border rounded-md p-2"
                  />
                </div>
              </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredUnidades.map((unidade) => (
                <Card key={unidade.id} className="p-4 hover:shadow-lg transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Building2 className="w-5 h-5 text-gray-400" />
                        <h3 className="font-semibold text-gray-900">{unidade.nome}</h3>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{unidade.nomeCompleto}</p>
                      <div className="flex flex-wrap gap-2 mb-2">
                        <UnidadeBadge tipo={unidade.tipo} codigo={unidade.codigo} />
                        <StatusBadge status={unidade.ativo ? 'ativo' : 'inativo'} />
                      </div>
                      <p className="text-xs text-gray-500">
                        <span className="font-medium">Cidade:</span> {unidade.cidade}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 pt-3 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(unidade)}
                      className="flex-1"
                    >
                      <Edit className="w-4 h-4 mr-1" /> Editar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(unidade.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>

            {filteredUnidades.length === 0 && (
              <Card className="p-8 text-center">
                <Building2 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Nenhuma unidade encontrada</p>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  );
};

