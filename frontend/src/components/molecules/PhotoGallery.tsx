import React, { useState } from 'react';
import { Camera, MapPin, Trash2, Download, X } from 'lucide-react';

interface Photo {
  id: string;
  image: string;
  location: { lat: number; lng: number };
  timestamp: string;
  description?: string;
}

interface PhotoGalleryProps {
  photos: Photo[];
  onAddPhoto: () => void;
  onRemovePhoto: (photoId: string) => void;
  stepTitle: string;
}

export const PhotoGallery: React.FC<PhotoGalleryProps> = ({
  photos,
  onAddPhoto,
  onRemovePhoto,
  stepTitle
}) => {
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);

  const downloadPhoto = (photo: Photo) => {
    const link = document.createElement('a');
    link.href = photo.image;
    link.download = `evidencia_${stepTitle.replace(/\s+/g, '_')}_${new Date(photo.timestamp).getTime()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-lg font-medium text-gray-900 flex items-center">
          <Camera className="w-5 h-5 mr-2 text-blue-600" />
          Evidências Fotográficas ({photos.length})
        </h4>
        <button
          onClick={onAddPhoto}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
        >
          <Camera className="w-4 h-4" />
          <span>Adicionar Foto</span>
        </button>
      </div>

      {photos.length === 0 ? (
        <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <Camera className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 mb-2">Nenhuma evidência fotográfica</p>
          <p className="text-sm text-gray-500">
            Adicione fotos com localização GPS para comprovar a conformidade desta etapa
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {photos.map((photo) => (
            <div key={photo.id} className="relative group">
              <div className="aspect-square bg-gray-200 rounded-lg overflow-hidden cursor-pointer"
                   onClick={() => setSelectedPhoto(photo)}>
                <img
                  src={photo.image}
                  alt={`Evidência ${stepTitle}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                />
              </div>
              
              {/* Overlay com informações */}
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 rounded-lg flex items-end">
                <div className="w-full p-2 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-1 text-xs">
                      <MapPin className="w-3 h-3" />
                      <span>GPS</span>
                    </div>
                    <div className="flex space-x-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          downloadPhoto(photo);
                        }}
                        className="p-1 bg-white bg-opacity-20 rounded hover:bg-opacity-30 transition-colors"
                      >
                        <Download className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemovePhoto(photo.id);
                        }}
                        className="p-1 bg-red-500 bg-opacity-80 rounded hover:bg-opacity-100 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Indicador de GPS */}
              <div className="absolute top-2 left-2 bg-green-600 text-white text-xs px-2 py-1 rounded flex items-center space-x-1">
                <MapPin className="w-3 h-3" />
                <span>GPS</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal para visualizar foto em tamanho grande */}
      {selectedPhoto && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
             onClick={() => setSelectedPhoto(null)}>
          <div className="max-w-4xl max-h-[90vh] bg-white rounded-lg overflow-hidden">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">
                Evidência Fotográfica - {stepTitle}
              </h3>
              <button
                onClick={() => setSelectedPhoto(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-4">
              <img
                src={selectedPhoto.image}
                alt="Evidência"
                className="w-full max-h-96 object-contain rounded-lg"
              />
              
              <div className="mt-4 bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-3">Informações da Evidência:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">📍 Localização GPS:</span>
                    <p className="text-gray-600">
                      {selectedPhoto.location.lat.toFixed(6)}, {selectedPhoto.location.lng.toFixed(6)}
                    </p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">📅 Data/Hora:</span>
                    <p className="text-gray-600">
                      {new Date(selectedPhoto.timestamp).toLocaleString('pt-BR')}
                    </p>
                  </div>
                  {selectedPhoto.description && (
                    <div className="md:col-span-2">
                      <span className="font-medium text-gray-700">📝 Descrição:</span>
                      <p className="text-gray-600">{selectedPhoto.description}</p>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="mt-4 flex space-x-3">
                <button
                  onClick={() => downloadPhoto(selectedPhoto)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Baixar Foto</span>
                </button>
                <button
                  onClick={() => onRemovePhoto(selectedPhoto.id)}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-2"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Remover</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
