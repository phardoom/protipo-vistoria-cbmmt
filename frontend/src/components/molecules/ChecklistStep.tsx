import React, { useState } from 'react';
import type { Legislacao } from '../../types';
import { ChecklistItem } from './ChecklistItem';
import { PhotoGallery } from './PhotoGallery';
import { PhotoEvidence } from './PhotoEvidence';
import { FileText } from 'lucide-react';
import { ChecklistItemCompliance } from './ChecklistItemCompliance';

export interface ChecklistStepData {
  id: string;
  title: string;
  description: string;
  stepDescription?: string;
  stepPhotos?: Array<{
    id: string;
    image: string;
    location: { lat: number; lng: number };
    timestamp: string;
    description?: string;
  }>;
  items: Array<{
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
    legislacoes?: Legislacao[];
  }>;
}

interface ChecklistStepProps {
  step: ChecklistStepData;
  onItemUpdate: (itemId: string, updates: Partial<ChecklistStepData['items'][0]>) => void;
  onStepUpdate: (updates: Partial<ChecklistStepData>) => void;
  className?: string;
  onPhotoPersist?: (photoData: { image: string; location: { lat: number; lng: number }; timestamp: string; description?: string; }) => Promise<void> | void;
}

export const ChecklistStep: React.FC<ChecklistStepProps> = ({
  step,
  onItemUpdate,
  onStepUpdate,
  className = '',
  onPhotoPersist
}) => {
  const [showPhotoCapture, setShowPhotoCapture] = useState(false);

  const handleAddPhoto = () => {
    setShowPhotoCapture(true);
  };

  const handlePhotoCapture = async (photoData: {
    image: string;
    location: { lat: number; lng: number };
    timestamp: string;
    description?: string;
  }) => {
    const newPhoto = {
      id: `photo_${Date.now()}`,
      ...photoData
    };

    onStepUpdate({
      stepPhotos: [...(step.stepPhotos || []), newPhoto]
    });

    if (onPhotoPersist) {
      try {
        await onPhotoPersist(photoData);
      } catch (e) {
        // silenciar erro no protótipo
      }
    }

    setShowPhotoCapture(false);
  };

  const handleRemovePhoto = (photoId: string) => {
    onStepUpdate({
      stepPhotos: step.stepPhotos?.filter(photo => photo.id !== photoId) || []
    });
  };

  const handleStepDescriptionChange = (description: string) => {
    onStepUpdate({ stepDescription: description });
  };

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <span className="text-blue-600 font-semibold text-sm">
              {step.id.split('-')[0].toUpperCase()}
            </span>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{step.title}</h2>
            <p className="text-gray-600">{step.description}</p>
          </div>
        </div>

        {/* Campo de descrição da etapa */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FileText className="w-4 h-4 inline mr-1" />
            Descrição da Etapa (opcional)
          </label>
          <textarea
            value={step.stepDescription || ''}
            onChange={(e) => handleStepDescriptionChange(e.target.value)}
            placeholder="Descreva observações gerais sobre esta etapa da vistoria..."
            className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows={3}
          />
        </div>

        {/* Galeria de fotos da etapa */}
        <div className="mb-6">
          <PhotoGallery
            photos={step.stepPhotos || []}
            onAddPhoto={handleAddPhoto}
            onRemovePhoto={handleRemovePhoto}
            stepTitle={step.title}
          />
        </div>
        
        {/* Itens do checklist */}
        <div className="space-y-4">
          {step.items.map((item) => (
            <div key={item.id}>
              <ChecklistItem
                item={item}
                onUpdate={(updates) => onItemUpdate(item.id, updates)}
              />
              <ChecklistItemCompliance legislacoes={item.legislacoes} />
            </div>
          ))}
        </div>
      </div>

      {/* Modal de captura de fotos */}
      {showPhotoCapture && (
        <PhotoEvidence
          onPhotoCapture={handlePhotoCapture}
          onClose={() => setShowPhotoCapture(false)}
        />
      )}
    </div>
  );
};
