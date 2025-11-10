import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Loading } from '../components/atoms';
import { apiService } from '../services/api';
import type { Vistoria } from '../types';
import { 
  ArrowLeft, 
  MapPin, 
  Building, 
  User, 
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  Camera,
  AlertCircle,
  ClipboardList
} from 'lucide-react';

export const VistoriaDetalhesPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [vistoria, setVistoria] = useState<Vistoria | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadVistoria();
    }
  }, [id]);

  const loadVistoria = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const vistoriaData = await apiService.getVistoriaById(id!);
      setVistoria(vistoriaData);
    } catch (err) {
      setError('Erro ao carregar vistoria');
      console.error('Erro ao carregar vistoria:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(date));
  };

  const getStatusConfig = (status: string) => {
    const configs = {
      em_andamento: { 
        label: 'Em Andamento', 
        variant: 'warning' as const,
        icon: <Clock className="h-4 w-4" />
      },
      concluida: { 
        label: 'Concluída', 
        variant: 'info' as const,
        icon: <CheckCircle className="h-4 w-4" />
      },
      aprovada: { 
        label: 'Aprovada', 
        variant: 'success' as const,
        icon: <CheckCircle className="h-4 w-4" />
      },
      reprovada: { 
        label: 'Reprovada', 
        variant: 'error' as const,
        icon: <XCircle className="h-4 w-4" />
      },
    };
    
    return configs[status as keyof typeof configs] || configs.em_andamento;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" text="Carregando vistoria..." />
      </div>
    );
  }

  if (error || !vistoria) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-error-500 mx-auto mb-4" />
          <h1 className="text-xl font-semibold text-gray-900 mb-2">
            {error || 'Vistoria não encontrada'}
          </h1>
          <p className="text-gray-600 mb-4">
            A vistoria solicitada não existe ou não foi possível carregá-la.
          </p>
          <Button onClick={() => navigate('/dashboard')}>
            Voltar ao Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const statusConfig = getStatusConfig(vistoria.status);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-4">
            <Button
              variant="outline"
              onClick={() => navigate('/dashboard')}
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Voltar</span>
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Detalhes da Vistoria
              </h1>
              <p className="text-gray-600">
                {vistoria.edificacao.endereco}, {vistoria.edificacao.numero}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Informações Principais */}
          <div className="lg:col-span-2 space-y-6">
            {/* Status e Protocolo */}
            <Card>
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Status da Vistoria
                  </h2>
                  <div className={`badge badge-${statusConfig.variant} flex items-center space-x-2`}>
                    {statusConfig.icon}
                    <span>{statusConfig.label}</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Protocolo:</p>
                    <p className="font-medium">
                      {vistoria.protocolo || 'Sem protocolo'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Data de Início:</p>
                    <p className="font-medium">
                      {formatDate(vistoria.dataInicio)}
                    </p>
                  </div>
                  {vistoria.dataConclusao && (
                    <div>
                      <p className="text-sm text-gray-600">Data de Conclusão:</p>
                      <p className="font-medium">
                        {formatDate(vistoria.dataConclusao)}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </Card>

            {/* Etapas Processuais (Protótipo) */}
            <Card>
              <div className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Etapas Processuais
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Taxa</span>
                    <span className="px-2 py-1 rounded-full bg-gray-100">{vistoria.etapas?.taxa || 'nao_gerada'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Agendamento</span>
                    <span className="px-2 py-1 rounded-full bg-gray-100">{vistoria.etapas?.agendamento || 'nao_agendado'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">RVT</span>
                    <span className="px-2 py-1 rounded-full bg-gray-100">{vistoria.etapas?.rvt || 'nao_registrado'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Alvará</span>
                    <span className="px-2 py-1 rounded-full bg-gray-100">{vistoria.etapas?.alvara || 'nao_emitido'}</span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Dados da Edificação */}
            <Card>
              <div className="p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <Building className="h-5 w-5 text-primary-600" />
                  <h2 className="text-lg font-semibold text-gray-900">
                    Dados da Edificação
                  </h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Endereço:</p>
                    <p className="font-medium">
                      {vistoria.edificacao.endereco}, {vistoria.edificacao.numero}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Bairro:</p>
                    <p className="font-medium">{vistoria.edificacao.bairro}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Cidade:</p>
                    <p className="font-medium">{vistoria.edificacao.cidade}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">CEP:</p>
                    <p className="font-medium">{vistoria.edificacao.cep}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Tipo de Ocupação:</p>
                    <p className="font-medium capitalize">
                      {vistoria.edificacao.tipoOcupacao}
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Dados do Proprietário */}
            <Card>
              <div className="p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <User className="h-5 w-5 text-primary-600" />
                  <h2 className="text-lg font-semibold text-gray-900">
                    Dados do Proprietário
                  </h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Nome:</p>
                    <p className="font-medium">{vistoria.edificacao.proprietario.nome}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">CPF:</p>
                    <p className="font-medium">{vistoria.edificacao.proprietario.cpf}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Telefone:</p>
                    <p className="font-medium">{vistoria.edificacao.proprietario.telefone}</p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Dados do Responsável Técnico */}
            <Card>
              <div className="p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <FileText className="h-5 w-5 text-primary-600" />
                  <h2 className="text-lg font-semibold text-gray-900">
                    Dados do Responsável Técnico
                  </h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Nome:</p>
                    <p className="font-medium">{vistoria.edificacao.responsavelTecnico.nome}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">CREA:</p>
                    <p className="font-medium">{vistoria.edificacao.responsavelTecnico.crea}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Telefone:</p>
                    <p className="font-medium">{vistoria.edificacao.responsavelTecnico.telefone}</p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Observações Gerais */}
            {vistoria.observacoesGerais && (
              <Card>
                <div className="p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    Observações Gerais
                  </h2>
                  <p className="text-gray-700">{vistoria.observacoesGerais}</p>
                </div>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Localização */}
            <Card>
              <div className="p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <MapPin className="h-5 w-5 text-primary-600" />
                  <h2 className="text-lg font-semibold text-gray-900">
                    Localização
                  </h2>
                </div>
                
                <div className="space-y-2">
                  <div>
                    <p className="text-sm text-gray-600">Latitude:</p>
                    <p className="font-medium font-mono text-sm">
                      {vistoria.edificacao.coordenadas.latitude.toFixed(6)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Longitude:</p>
                    <p className="font-medium font-mono text-sm">
                      {vistoria.edificacao.coordenadas.longitude.toFixed(6)}
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Checklist */}
            <Card>
              <div className="p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <FileText className="h-5 w-5 text-primary-600" />
                  <h2 className="text-lg font-semibold text-gray-900">
                    Checklist
                  </h2>
                </div>
                
                <div className="text-center py-4">
                  <FileText className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-500 mb-4">
                    {vistoria.checklist.length === 0 
                      ? 'Checklist não iniciado' 
                      : `${vistoria.checklist.length} itens preenchidos`
                    }
                  </p>
                  <Button
                    onClick={() => navigate(`/vistoria/${id}/checklist`)}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <ClipboardList className="w-4 h-4 mr-2" />
                    {vistoria.checklist.length === 0 ? 'Iniciar Checklist' : 'Continuar Checklist'}
                  </Button>
                </div>
              </div>
            </Card>

            {/* Fotos */}
            <Card>
              <div className="p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <Camera className="h-5 w-5 text-primary-600" />
                  <h2 className="text-lg font-semibold text-gray-900">
                    Fotos
                  </h2>
                </div>
                
                <div className="text-center py-4">
                  <Camera className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">
                    {vistoria.fotos.length === 0 
                      ? 'Nenhuma foto adicionada' 
                      : `${vistoria.fotos.length} fotos capturadas`
                    }
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
