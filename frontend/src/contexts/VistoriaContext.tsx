import React, { createContext, useContext, useState, ReactNode } from 'react';
import type { VistoriaContextType, Vistoria, ChecklistResponse, Foto } from '../types';
import { apiService } from '../services/api';

const VistoriaContext = createContext<VistoriaContextType | undefined>(undefined);

interface VistoriaProviderProps {
  children: ReactNode;
}

export const VistoriaProvider: React.FC<VistoriaProviderProps> = ({ children }) => {
  const [vistoriaAtual, setVistoriaAtual] = useState<Vistoria | null>(null);

  const updateChecklist = (responses: ChecklistResponse[]) => {
    if (!vistoriaAtual) return;
    
    setVistoriaAtual({
      ...vistoriaAtual,
      checklist: responses,
    });
  };

  const addFoto = (foto: Omit<Foto, 'id'>) => {
    if (!vistoriaAtual) return;
    
    const newFoto: Foto = {
      ...foto,
      id: Date.now().toString(36) + Math.random().toString(36).substr(2),
    };
    
    setVistoriaAtual({
      ...vistoriaAtual,
      fotos: [...vistoriaAtual.fotos, newFoto],
    });
  };

  const removeFoto = (fotoId: string) => {
    if (!vistoriaAtual) return;
    
    setVistoriaAtual({
      ...vistoriaAtual,
      fotos: vistoriaAtual.fotos.filter(foto => foto.id !== fotoId),
    });
  };

  const finalizarVistoria = async (observacoesGerais?: string) => {
    if (!vistoriaAtual) return;
    
    try {
      const vistoriaFinalizada = await apiService.finalizarVistoria(
        vistoriaAtual.id,
        observacoesGerais
      );
      
      setVistoriaAtual(vistoriaFinalizada);
    } catch (error) {
      throw error;
    }
  };

  const value: VistoriaContextType = {
    vistoriaAtual,
    setVistoriaAtual,
    updateChecklist,
    addFoto,
    removeFoto,
    finalizarVistoria,
  };

  return (
    <VistoriaContext.Provider value={value}>
      {children}
    </VistoriaContext.Provider>
  );
};

export const useVistoriaContext = (): VistoriaContextType => {
  const context = useContext(VistoriaContext);
  if (context === undefined) {
    throw new Error('useVistoriaContext deve ser usado dentro de um VistoriaProvider');
  }
  return context;
};
