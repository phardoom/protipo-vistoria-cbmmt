import React, { useState } from 'react';
import { ChevronDown, ChevronRight, MapPin, FileText, AlertTriangle, CheckCircle, XCircle, Edit3 } from 'lucide-react';
import { Button } from '../atoms/Button';
import { StatusBadge } from './StatusBadge';
import { PscipProcess } from '../../types';

export interface PscipListItemProps {
  process: PscipProcess;
  onUpdateElegibilidade?: (id: string, elegivel: boolean, observacao?: string) => void;
  onAssignResponsavel?: (id: string, responsavelId: string) => void;
  responsaveisTecnicos?: Array<{ id: string; name: string; crea: string }>;
  isLoading?: boolean;
}

export const PscipListItem: React.FC<PscipListItemProps> = ({
  process,
  onUpdateElegibilidade,
  onAssignResponsavel,
  responsaveisTecnicos = [],
  isLoading = false
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEditingElegibilidade, setIsEditingElegibilidade] = useState(false);
  const [isEditingResponsavel, setIsEditingResponsavel] = useState(false);
  const [observacao, setObservacao] = useState('');

  const formatDate = (date: string | Date) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(new Date(date));
  };

  const getRiscoIcon = (risco: string) => {
    switch (risco) {
      case 'baixo':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'medio':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'alto':
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-gray-600" />;
    }
  };

  const getRiscoLabel = (risco: string) => {
    switch (risco) {
      case 'baixo':
        return 'Baixo';
      case 'medio':
        return 'Médio';
      case 'alto':
        return 'Alto';
      default:
        return risco;
    }
  };

  const handleUpdateElegibilidade = () => {
    if (onUpdateElegibilidade) {
      onUpdateElegibilidade(process.id, !process.autoVistoriaElegivel, observacao);
      setIsEditingElegibilidade(false);
      setObservacao('');
    }
  };

  const handleAssignResponsavel = (responsavelId: string) => {
    if (onAssignResponsavel) {
      onAssignResponsavel(process.id, responsavelId);
      setIsEditingResponsavel(false);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow">
      {/* Header compacto */}
      <div className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="flex-shrink-0 text-gray-400 hover:text-gray-600"
              >
                {isExpanded ? (
                  <ChevronDown className="h-5 w-5" />
                ) : (
                  <ChevronRight className="h-5 w-5" />
                )}
              </button>
              
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-gray-900 truncate">
                  {process.numeroProcesso}
                </h3>
                <div className="flex items-center space-x-4 mt-1">
                  <div className="flex items-center text-xs text-gray-500">
                    <MapPin className="h-3 w-3 mr-1" />
                    {process.edificacao.cidade}
                  </div>
                  <div className="flex items-center text-xs text-gray-500">
                    <FileText className="h-3 w-3 mr-1" />
                    {process.edificacao.tipoOcupacao}
                  </div>
                  <div className="flex items-center text-xs text-gray-500">
                    {getRiscoIcon(process.risco)}
                    <span className="ml-1">{getRiscoLabel(process.risco)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <StatusBadge 
              status={process.status === 'aprovado' ? 'aprovada' : 
                     process.status === 'pendente' ? 'em_andamento' : 'reprovada'} 
            />
            
            <div className={`px-2 py-1 rounded-full text-xs font-medium ${
              process.autoVistoriaElegivel 
                ? 'bg-green-100 text-green-800' 
                : 'bg-red-100 text-red-800'
            }`}>
              {process.autoVistoriaElegivel ? 'Apto' : 'Não Apto'}
            </div>

            <div className="flex space-x-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsEditingElegibilidade(!isEditingElegibilidade)}
                disabled={isLoading}
                className="text-blue-600 hover:text-blue-700"
              >
                <Edit3 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Detalhes expandidos */}
      {isExpanded && (
        <div className="px-4 pb-4 border-t border-gray-100">
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Informações da Edificação */}
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-2">Edificação</h4>
              <div className="space-y-1 text-sm text-gray-600">
                <p><strong>Endereço:</strong> {process.edificacao.endereco}, {process.edificacao.numero}</p>
                <p><strong>Bairro:</strong> {process.edificacao.bairro}</p>
                <p><strong>Cidade:</strong> {process.edificacao.cidade}</p>
                <p><strong>CEP:</strong> {process.edificacao.cep}</p>
                <p><strong>Tipo:</strong> {process.edificacao.tipoOcupacao}</p>
              </div>
            </div>

            {/* Responsável Técnico */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-medium text-gray-900">Responsável Técnico</h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsEditingResponsavel(!isEditingResponsavel)}
                  disabled={isLoading}
                  className="text-xs"
                >
                  <Edit3 className="w-3 h-3 mr-1" />
                  Alterar
                </Button>
              </div>
              <div className="space-y-1 text-sm text-gray-600">
                <p><strong>Nome:</strong> {process.responsavelTecnico.nome}</p>
                <p><strong>CREA:</strong> {process.responsavelTecnico.crea}</p>
                <p><strong>Telefone:</strong> {process.responsavelTecnico.telefone}</p>
                <p><strong>Email:</strong> {process.responsavelTecnico.email}</p>
              </div>
            </div>

            {/* Informações do Processo */}
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-2">Processo</h4>
              <div className="space-y-1 text-sm text-gray-600">
                <p><strong>Status:</strong> {process.status}</p>
                <p><strong>Norma Técnica:</strong> {process.normaTecnica}</p>
                <p><strong>Data Aprovação:</strong> {formatDate(process.dataAprovacao)}</p>
                <p><strong>Elegível:</strong> {process.autoVistoriaElegivel ? 'Sim' : 'Não'}</p>
              </div>
            </div>

            {/* Observações */}
            {process.observacoes && (
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-2">Observações</h4>
                <p className="text-sm text-gray-600">{process.observacoes}</p>
              </div>
            )}
          </div>

          {/* Formulários de edição */}
          {isEditingElegibilidade && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <h5 className="text-sm font-medium text-gray-900 mb-2">
                Alterar Elegibilidade para Auto-vistoria
              </h5>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Observação (opcional)
                  </label>
                  <textarea
                    value={observacao}
                    onChange={(e) => setObservacao(e.target.value)}
                    placeholder="Motivo da alteração..."
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows={2}
                  />
                </div>
                <div className="flex space-x-2">
                  <Button
                    size="sm"
                    onClick={handleUpdateElegibilidade}
                    disabled={isLoading}
                  >
                    {process.autoVistoriaElegivel ? 'Marcar como Não Elegível' : 'Marcar como Elegível'}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setIsEditingElegibilidade(false);
                      setObservacao('');
                    }}
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            </div>
          )}

          {isEditingResponsavel && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <h5 className="text-sm font-medium text-gray-900 mb-2">
                Atribuir Responsável Técnico
              </h5>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Responsável Técnico
                  </label>
                  <select
                    onChange={(e) => handleAssignResponsavel(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Selecione um responsável...</option>
                    {responsaveisTecnicos.map((rt) => (
                      <option key={rt.id} value={rt.id}>
                        {rt.name} - CREA: {rt.crea}
                      </option>
                    ))}
                  </select>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditingResponsavel(false)}
                >
                  Cancelar
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
