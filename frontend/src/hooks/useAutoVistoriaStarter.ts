import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { apiService } from '../services/api';
import { useVistoriaContext } from '../contexts/VistoriaContext';
import type { Vistoria } from '../types';

interface StartOptions {
  redirect?: boolean;
}

export const useAutoVistoriaStarter = () => {
  const navigate = useNavigate();
  const { setVistoriaAtual } = useVistoriaContext();
  const [startingId, setStartingId] = useState<string | null>(null);

  const startAutoVistoria = useCallback(
    async (pscipId: string, options?: StartOptions): Promise<Vistoria | void> => {
      const shouldRedirect = options?.redirect ?? true;

      try {
        setStartingId(pscipId);
        const vistoria = await apiService.startAutoVistoria(pscipId);

        setVistoriaAtual(vistoria);
        toast.success('Auto-vistoria iniciada com sucesso!');

        if (shouldRedirect) {
          if (!vistoria?.id) {
            console.error('Vistoria criada sem ID valido para redirecionamento', vistoria);
            toast.error('Vistoria criada, mas nao foi possivel abrir o checklist.');
          } else {
            navigate(`/vistoria/${vistoria.id}/checklist`);
          }
        }

        return vistoria;
      } catch (error) {
        console.error('Erro ao iniciar auto-vistoria:', error);
        const message = error instanceof Error ? error.message : 'Erro ao iniciar auto-vistoria';
        toast.error(message);
        throw error;
      } finally {
        setStartingId(null);
      }
    },
    [navigate, setVistoriaAtual]
  );

  return {
    startAutoVistoria,
    startingId,
  };
};
