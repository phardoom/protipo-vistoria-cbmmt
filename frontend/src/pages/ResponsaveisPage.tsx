import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Loading } from '../components/atoms';
import { ResponsavelForm } from '../components/organisms/ResponsavelForm';
import { StatusBadge } from '../components/molecules/StatusBadge';
import { apiService } from '../services/api';
import { useAdmin } from '../hooks/useAdmin';
import type { User } from '../types';
import { toast } from 'react-toastify';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  User as UserIcon, 
  Mail, 
  Phone, 
  FileText,
  Users,
  Filter
} from 'lucide-react';

export const ResponsaveisPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAdmin();
  const [responsaveis, setResponsaveis] = useState<User[]>([]);
  const [filteredResponsaveis, setFilteredResponsaveis] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'todos' | 'ativo' | 'inativo' | 'pendente'>('todos');
  const [showForm, setShowForm] = useState(false);
  const [editingResponsavel, setEditingResponsavel] = useState<User | null>(null);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/dashboard');
      return;
    }
    loadResponsaveis();
  }, [isAdmin, navigate]);

  useEffect(() => {
    filterResponsaveis();
  }, [responsaveis, searchTerm, statusFilter]);

  const loadResponsaveis = async () => {
    try {
      setIsLoading(true);
      const data = await apiService.getAllResponsaveis();
      setResponsaveis(data);
    } catch (error) {
      console.error('Erro ao carregar responsáveis:', error);
      toast.error('Erro ao carregar responsáveis técnicos');
    } finally {
      setIsLoading(false);
    }
  };

  const filterResponsaveis = () => {
    let filtered = responsaveis;

    // Filtro por texto
    if (searchTerm) {
      filtered = filtered.filter(rt => 
        rt.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rt.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rt.crea?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filtro por status
    if (statusFilter !== 'todos') {
      filtered = filtered.filter(rt => rt.status === statusFilter);
    }

    setFilteredResponsaveis(filtered);
  };

  const handleCreate = () => {
    setEditingResponsavel(null);
    setShowForm(true);
  };

  const handleEdit = (responsavel: User) => {
    setEditingResponsavel(responsavel);
    setShowForm(true);
  };

  const handleSave = async (data: Omit<User, 'id' | 'createdAt'>) => {
    try {
      if (editingResponsavel) {
        await apiService.updateResponsavel(editingResponsavel.id, data);
        toast.success('Responsável técnico atualizado com sucesso!');
      } else {
        await apiService.createResponsavel(data);
        toast.success('Responsável técnico criado com sucesso!');
      }
      await loadResponsaveis();
    } catch (error) {
      console.error('Erro ao salvar responsável:', error);
      toast.error('Erro ao salvar responsável técnico');
      throw error;
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Tem certeza que deseja desativar este responsável técnico?')) {
      return;
    }

    try {
      setIsDeleting(id);
      await apiService.deleteResponsavel(id);
      toast.success('Responsável técnico desativado com sucesso!');
      await loadResponsaveis();
    } catch (error) {
      console.error('Erro ao desativar responsável:', error);
      toast.error('Erro ao desativar responsável técnico');
    } finally {
      setIsDeleting(null);
    }
  };

  const getStatusCounts = () => {
    return {
      total: responsaveis.length,
      ativos: responsaveis.filter(rt => rt.status === 'ativo').length,
      inativos: responsaveis.filter(rt => rt.status === 'inativo').length,
      pendentes: responsaveis.filter(rt => rt.status === 'pendente').length
    };
  };

  const stats = getStatusCounts();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loading />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                <Users className="w-8 h-8 mr-3 text-blue-600" />
                Responsáveis Técnicos
              </h1>
              <p className="text-gray-600 mt-2">
                Gerencie os responsáveis técnicos cadastrados no sistema
              </p>
            </div>
            <Button onClick={handleCreate} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Novo Responsável
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <UserIcon className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Ativos</p>
                <p className="text-2xl font-bold text-gray-900">{stats.ativos}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <UserIcon className="w-6 h-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Inativos</p>
                <p className="text-2xl font-bold text-gray-900">{stats.inativos}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <UserIcon className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pendentes</p>
                <p className="text-2xl font-bold text-gray-900">{stats.pendentes}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Filters */}
        <Card className="p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar por nome, email ou CREA..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="w-5 h-5 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="todos">Todos os Status</option>
                <option value="ativo">Ativos</option>
                <option value="inativo">Inativos</option>
                <option value="pendente">Pendentes</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Responsáveis List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResponsaveis.map((responsavel) => (
            <Card key={responsavel.id} className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <UserIcon className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{responsavel.name}</h3>
                    <StatusBadge status={responsavel.status || 'ativo'} />
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEdit(responsavel)}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(responsavel.id)}
                    disabled={isDeleting === responsavel.id}
                    className="text-red-600 hover:text-red-700"
                  >
                    {isDeleting === responsavel.id ? (
                      <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-3 text-sm text-gray-600">
                  <Mail className="w-4 h-4" />
                  <span>{responsavel.email}</span>
                </div>
                <div className="flex items-center space-x-3 text-sm text-gray-600">
                  <FileText className="w-4 h-4" />
                  <span>CREA: {responsavel.crea}</span>
                </div>
                <div className="flex items-center space-x-3 text-sm text-gray-600">
                  <Phone className="w-4 h-4" />
                  <span>{responsavel.telefone}</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  Cadastrado em: {new Date(responsavel.createdAt).toLocaleDateString('pt-BR')}
                </p>
              </div>
            </Card>
          ))}
        </div>

        {filteredResponsaveis.length === 0 && (
          <Card className="p-12 text-center">
            <Users className="w-16 h-16 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Nenhum responsável técnico encontrado
            </h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || statusFilter !== 'todos' 
                ? 'Tente ajustar os filtros de busca'
                : 'Comece criando o primeiro responsável técnico'
              }
            </p>
            {!searchTerm && statusFilter === 'todos' && (
              <Button onClick={handleCreate} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Criar Primeiro Responsável
              </Button>
            )}
          </Card>
        )}

        {/* Form Modal */}
        <ResponsavelForm
          responsavel={editingResponsavel}
          isOpen={showForm}
          onClose={() => {
            setShowForm(false);
            setEditingResponsavel(null);
          }}
          onSave={handleSave}
          title={editingResponsavel ? 'Editar Responsável Técnico' : 'Novo Responsável Técnico'}
        />
      </div>
    </div>
  );
};
