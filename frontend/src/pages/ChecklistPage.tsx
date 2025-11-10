import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Loading } from '../components/atoms';
import { StepsNavigation, Step } from '../components/molecules/StepsNavigation';
import { ChecklistStep, ChecklistStepData } from '../components/molecules/ChecklistStep';
import { apiService } from '../services/api';
import type { ChecklistItem as ChecklistItemType, Vistoria } from '../types';
import { 
  ArrowLeft, 
  Save, 
  ChevronLeft, 
  ChevronRight,
  AlertCircle
} from 'lucide-react';

interface ChecklistResponse {
  id: string;
  conformidade: 'sim' | 'nao' | 'na';
  observacao?: string;
  fotos?: string[];
  coordenadas?: {
    latitude: number;
    longitude: number;
  };
}

// Definição das etapas do checklist
const CHECKLIST_STEPS = [
  {
    id: 'saidas-emergencia',
    title: 'Saídas de Emergência',
    description: 'Verificação de rotas de fuga e acessos'
  },
  {
    id: 'sinalizacao-emergencia',
    title: 'Sinalização',
    description: 'Placas e sinalização de emergência'
  },
  {
    id: 'iluminacao-emergencia',
    title: 'Iluminação',
    description: 'Sistema de iluminação de emergência'
  },
  {
    id: 'sistema-extintores',
    title: 'Extintores',
    description: 'Sistema de extintores de incêndio'
  },
  {
    id: 'sistema-hidrantes',
    title: 'Hidrantes',
    description: 'Sistema de hidrantes e mangotinhos'
  },
  {
    id: 'deteccao-alarme',
    title: 'Detecção',
    description: 'Sistema de detecção e alarme'
  },
  {
    id: 'protecao-passiva',
    title: 'Proteção Passiva',
    description: 'Elementos de proteção passiva'
  },
  {
    id: 'riscos-especificos',
    title: 'Riscos Específicos',
    description: 'Riscos específicos da edificação'
  }
];

export const ChecklistPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [vistoria, setVistoria] = useState<Vistoria | null>(null);
  const [checklistItems, setChecklistItems] = useState<ChecklistItemType[]>([]);
  const [responses, setResponses] = useState<ChecklistResponse[]>([]);
  const [stepData, setStepData] = useState<Record<string, ChecklistStepData>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      
      // Carregar dados da vistoria
      const vistoriaData = await apiService.getVistoriaById(id!);
      setVistoria(vistoriaData);

      // Carregar checklist baseado no tipo de ocupação
      const checklistData = await apiService.getChecklistByTipo(vistoriaData.edificacao.tipoOcupacao);
      setChecklistItems(checklistData);

      // Inicializar respostas vazias
      const initialResponses: ChecklistResponse[] = checklistData.map(item => ({
        id: item.id,
        conformidade: 'na' as const,
        observacao: '',
        fotos: [],
        coordenadas: undefined
      }));
      setResponses(initialResponses);

    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      setError('Erro ao carregar dados da vistoria');
    } finally {
      setIsLoading(false);
    }
  };

  const updateResponse = (itemId: string, updates: Partial<ChecklistResponse>) => {
    setResponses(prev => prev.map(response => 
      response.id === itemId 
        ? { ...response, ...updates }
        : response
    ));
  };

  const updateStepData = (stepId: string, updates: Partial<ChecklistStepData>) => {
    setStepData(prev => ({
      ...prev,
      [stepId]: {
        ...prev[stepId],
        ...updates
      }
    }));
  };

  const calculateProgress = () => {
    const total = checklistItems.length;
    const completed = responses.filter(r => r.conformidade !== 'na').length;
    return total > 0 ? Math.round((completed / total) * 100) : 0;
  };

  // Persist checklist to backend
  const saveChecklistPersist = async () => {
    try {
      setIsSaving(true);
      const payload = responses.map(r => ({ id: r.id, conformidade: r.conformidade, observacao: r.observacao }));
      await apiService.updateChecklist(id!, payload as any);
      const progressData = await apiService.calculateProgress(checklistItems, responses as any);
      console.log('Checklist salvo:', { progress: progressData });
      alert('Checklist salvo com sucesso!');
    } catch (error) {
      console.error('Erro ao salvar checklist:', error);
      alert('Erro ao salvar checklist');
    } finally {
      setIsSaving(false);
    }
  };

  const saveChecklist = async () => {
    try {
      setIsSaving(true);
      
      const progressData = await apiService.calculateProgress(checklistItems, responses);

      // Aqui você salvaria as respostas no backend
      console.log('Checklist salvo:', { responses, progress: progressData });
      
      // Simular salvamento
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      alert('Checklist salvo com sucesso!');
      
    } catch (error) {
      console.error('Erro ao salvar checklist:', error);
      alert('Erro ao salvar checklist');
    } finally {
      setIsSaving(false);
    }
  };

  const getStepItems = (stepId: string) => {
    return checklistItems.filter(item => item.category.toLowerCase().replace(/\s+/g, '-') === stepId);
  };

  const getSteps = (): Step[] => {
    return CHECKLIST_STEPS.map((step, index) => {
      const stepItems = getStepItems(step.id);
      const completedItems = stepItems.filter(item => {
        const response = responses.find(r => r.id === item.id);
        return response && response.conformidade !== 'na';
      });
      
      return {
        id: step.id,
        title: step.title,
        description: step.description,
        completed: stepItems.length > 0 && completedItems.length === stepItems.length,
        current: index === currentStepIndex
      };
    });
  };

  const goToStep = (stepId: string) => {
    const stepIndex = CHECKLIST_STEPS.findIndex(step => step.id === stepId);
    if (stepIndex !== -1) {
      setCurrentStepIndex(stepIndex);
    }
  };

  const goToPreviousStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  const goToNextStep = () => {
    if (currentStepIndex < CHECKLIST_STEPS.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    }
  };

  const getCurrentStepData = (): ChecklistStepData => {
    const currentStep = CHECKLIST_STEPS[currentStepIndex];
    const stepItems = getStepItems(currentStep.id);
    const currentStepData = stepData[currentStep.id] || {};
    
    return {
      id: currentStep.id,
      title: currentStep.title,
      description: currentStep.description,
      stepDescription: currentStepData.stepDescription,
      stepPhotos: currentStepData.stepPhotos || [],
      items: stepItems.map(item => {
        const response = responses.find(r => r.id === item.id);
        return {
          id: item.id,
          title: item.description,
          description: item.description,
          category: item.category,
          required: item.required,
          legislacoes: item.legislacoes,
          status: response?.conformidade === 'sim' ? 'conforme' : 
                 response?.conformidade === 'nao' ? 'nao-conforme' : 'na',
          observations: response?.observacao,
          photos: response?.fotos?.map((foto, index) => ({
            id: `${item.id}_${index}`,
            url: foto,
            location: response?.coordenadas ? {
              lat: response.coordenadas.latitude,
              lng: response.coordenadas.longitude
            } : undefined,
            timestamp: new Date().toISOString()
          })) || []
        };
      })
    };
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loading />
      </div>
    );
  }

  if (error || !vistoria) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-8 text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Erro</h2>
          <p className="text-gray-600 mb-4">{error || 'Vistoria não encontrada'}</p>
          <Button onClick={() => navigate('/dashboard')} variant="outline">
            Voltar ao Dashboard
          </Button>
        </Card>
      </div>
    );
  }

  const currentProgress = calculateProgress();
  const steps = getSteps();
  const currentStepData = getCurrentStepData();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navegação por Etapas */}
      <StepsNavigation 
        steps={steps} 
        onStepClick={goToStep}
        className="sticky top-0 z-10"
      />

      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <Button
                onClick={() => navigate(`/vistoria/${id}`)}
                variant="outline"
                size="sm"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Checklist de Vistoria
                </h1>
                <p className="text-gray-600">
                  {vistoria.edificacao.endereco}, {vistoria.edificacao.numero} - {vistoria.edificacao.bairro}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-sm text-gray-500">Progresso Geral</div>
                <div className="text-2xl font-bold text-blue-600">{currentProgress}%</div>
              </div>
              <Button
                onClick={saveChecklistPersist}
                disabled={isSaving}
                className="bg-green-600 hover:bg-green-700"
              >
                {isSaving ? (
                  <Loading size="sm" />
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Salvar
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={async () => {
                  try {
                    setIsSaving(true);
                    const payload = responses.map(r => ({ id: r.id, conformidade: r.conformidade, observacao: r.observacao }));
                    await apiService.updateChecklist(id!, payload as any);
                    await apiService.finalizarVistoria(id!);
                    alert('Checklist enviado para aprovação');
                    navigate('/vistorias');
                  } catch (e) {
                    alert('Falha ao enviar para aprovação');
                  } finally {
                    setIsSaving(false);
                  }
                }}
                disabled={isSaving}
              >
                Enviar para Aprovação
              </Button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${currentProgress}%` }}
            />
          </div>
        </div>

        {/* Etapa Atual */}
        <ChecklistStep
          step={currentStepData}
          onItemUpdate={(itemId, updates) => {
            const response = responses.find(r => r.id === itemId);
            if (response) {
              updateResponse(itemId, {
                conformidade: updates.status === 'conforme' ? 'sim' : 
                           updates.status === 'nao-conforme' ? 'nao' : 'na',
                observacao: updates.observations
              });
            }
          }}
          onStepUpdate={(updates) => {
            updateStepData(currentStepData.id, updates);
          }}
          onPhotoPersist={async (photoData) => {
            try {
              if (!id) return;
              await apiService.addFoto(id, {
                base64: photoData.image,
                latitude: photoData.location.lat,
                longitude: photoData.location.lng,
                timestamp: new Date(photoData.timestamp),
                descricao: photoData.description || ''
              } as any);
            } catch (e) {
              // manter experiência do protótipo mesmo com falha
              console.error('Falha ao persistir foto', e);
            }
          }}
        />

        {/* Navegação entre Etapas */}
        <div className="flex items-center justify-between mt-8">
          <Button
            onClick={goToPreviousStep}
            disabled={currentStepIndex === 0}
            variant="outline"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Etapa Anterior
          </Button>

          <div className="flex items-center space-x-2">
            {steps.map((step) => (
              <div
                key={step.id}
                className={`w-3 h-3 rounded-full ${
                  step.completed 
                    ? 'bg-green-500' 
                    : step.current 
                    ? 'bg-blue-500' 
                    : 'bg-gray-300'
                }`}
              />
            ))}
          </div>

          <Button
            onClick={goToNextStep}
            disabled={currentStepIndex === CHECKLIST_STEPS.length - 1}
            className="bg-blue-600 hover:bg-blue-700"
          >
            Próxima Etapa
            <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        </div>

        {/* Resumo */}
        <Card className="mt-6 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Resumo do Checklist</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {responses.filter(r => r.conformidade === 'sim').length}
              </div>
              <div className="text-sm text-gray-500">Conformes</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {responses.filter(r => r.conformidade === 'nao').length}
              </div>
              <div className="text-sm text-gray-500">Não Conformes</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-600">
                {responses.filter(r => r.conformidade === 'na').length}
              </div>
              <div className="text-sm text-gray-500">Não Aplicáveis</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {responses.filter(r => r.fotos && r.fotos.length > 0).length}
              </div>
              <div className="text-sm text-gray-500">Com Fotos</div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
