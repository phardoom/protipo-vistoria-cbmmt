import { useEffect, useState, useCallback } from 'react';
import { legislacaoService } from '../services/legislacaoService';
import type { Legislacao, LegislacaoVersao } from '../types';

export const useLegislacoes = () => {
  const [legislacoes, setLegislacoes] = useState<Legislacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (vigentes?: boolean) => {
    setLoading(true);
    setError(null);
    try {
      const data = await legislacaoService.listarLegislacoes(vigentes);
      setLegislacoes(data);
    } catch (e) {
      setError('Falha ao carregar legislações');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const getVersoes = async (id: string): Promise<LegislacaoVersao[]> => {
    return legislacaoService.listarVersoes(id);
  };

  return {
    legislacoes,
    loading,
    error,
    reload: load,
    getVersoes,
  };
};

