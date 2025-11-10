import React from 'react';
import { Card } from '../atoms';
import { CheckCircle, XCircle, AlertCircle, Camera, MapPin, Trash2 } from 'lucide-react';

interface ChecklistItemProps {
  item: {
    id: string;
    title: string;
    description: string;
    category: string;
    required: boolean;
    status?: 'conforme' | 'nao-conforme' | 'na';
    observations?: string;
    photos?: Array<{
      id: string;
      url: string;
      location?: { lat: number; lng: number };
      timestamp: string;
    }>;
  };
  onUpdate?: (updates: Partial<ChecklistItemProps['item']>) => void;
  onAddPhoto?: () => void;
  onRemovePhoto?: (photoIndex: number) => void;
}

export const ChecklistItem: React.FC<ChecklistItemProps> = ({
  item,
  onUpdate,
  onAddPhoto,
  onRemovePhoto
}) => {
  const handleStatusChange = (status: 'conforme' | 'nao-conforme' | 'na') => {
    onUpdate?.({ status });
  };

  const handleObservationsChange = (observations: string) => {
    onUpdate?.({ observations });
  };

  const getStatusColor = () => {
    switch (item.status) {
      case 'conforme': return 'border-green-300 bg-green-50';
      case 'nao-conforme': return 'border-red-300 bg-red-50';
      default: return 'border-gray-300 bg-white';
    }
  };

  const getStatusIcon = () => {
    switch (item.status) {
      case 'conforme': return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'nao-conforme': return <XCircle className="w-5 h-5 text-red-600" />;
      default: return <AlertCircle className="w-5 h-5 text-gray-400" />;
    }
  };

  return (
    <Card className={`p-4 transition-all duration-200 ${getStatusColor()}`}>
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3 flex-1">
            {getStatusIcon()}
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-1">
                <h3 className="font-medium text-gray-900">{item.title}</h3>
                {item.required && (
                  <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
                    Obrigatório
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-500">{item.description}</p>
            </div>
          </div>
        </div>

        {/* Botões de Conformidade */}
        <div className="flex space-x-3">
          <button
            onClick={() => handleStatusChange('conforme')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              item.status === 'conforme'
                ? 'bg-green-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-600 hover:bg-green-50 hover:text-green-700'
            }`}
          >
            <CheckCircle className="w-4 h-4" />
            <span>Conforme</span>
          </button>
          
          <button
            onClick={() => handleStatusChange('nao-conforme')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              item.status === 'nao-conforme'
                ? 'bg-red-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-700'
            }`}
          >
            <XCircle className="w-4 h-4" />
            <span>Não Conforme</span>
          </button>
          
          <button
            onClick={() => handleStatusChange('na')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              item.status === 'na'
                ? 'bg-gray-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-50'
            }`}
          >
            <AlertCircle className="w-4 h-4" />
            <span>N/A</span>
          </button>
        </div>

        {/* Observações */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Observações
          </label>
          <textarea
            placeholder="Descreva detalhes sobre a conformidade deste item..."
            value={item.observations || ''}
            onChange={(e) => handleObservationsChange(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows={3}
          />
        </div>

        {/* Evidências Fotográficas */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="block text-sm font-medium text-gray-700">
              Evidências Fotográficas
            </label>
            <button
              onClick={onAddPhoto}
              className="flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
            >
              <Camera className="w-4 h-4" />
              <span>Adicionar Foto</span>
            </button>
          </div>

          {/* Fotos */}
          {item.photos && item.photos.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {item.photos.map((photo, index) => (
                <div key={photo.id} className="relative group">
                  <div className="aspect-square bg-gray-200 rounded-lg overflow-hidden">
                    <img
                      src={photo.url}
                      alt={`Evidência ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <button
                    onClick={() => onRemovePhoto?.(index)}
                    className="absolute top-2 right-2 bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                  {photo.location && (
                    <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                      <MapPin className="w-3 h-3 inline mr-1" />
                      GPS
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {(!item.photos || item.photos.length === 0) && (
            <div className="text-center py-8 text-gray-500">
              <Camera className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Nenhuma evidência fotográfica adicionada</p>
              <p className="text-xs text-gray-400 mt-1">
                Adicione fotos para comprovar a conformidade deste item
              </p>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};