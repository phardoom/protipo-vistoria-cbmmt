import React from 'react';
import type { PhotoCardProps } from '../../types';
import { Card, Button } from '../atoms';
import { MapPin, Calendar, Trash2 } from 'lucide-react';

export const PhotoCard: React.FC<PhotoCardProps> = ({
  foto,
  onRemove,
  showActions = true,
}) => {
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const formatCoordinates = (lat: number, lng: number) => {
    return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  };

  return (
    <Card className="overflow-hidden">
      <div className="relative">
        <img
          src={foto.base64}
          alt={foto.descricao || 'Foto da vistoria'}
          className="w-full h-48 object-cover"
        />
        {showActions && onRemove && (
          <div className="absolute top-2 right-2 flex space-x-1">
            <Button
              variant="error"
              size="sm"
              onClick={() => onRemove(foto.id)}
              className="opacity-90 hover:opacity-100"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
      
      <div className="p-4 space-y-3">
        {foto.descricao && (
          <p className="text-sm text-gray-700">{foto.descricao}</p>
        )}
        
        <div className="space-y-2">
          <div className="flex items-center text-xs text-gray-500">
            <MapPin className="h-3 w-3 mr-1" />
            <span>{formatCoordinates(foto.latitude, foto.longitude)}</span>
          </div>
          
          <div className="flex items-center text-xs text-gray-500">
            <Calendar className="h-3 w-3 mr-1" />
            <span>{formatDate(foto.timestamp)}</span>
          </div>
        </div>
      </div>
    </Card>
  );
};
