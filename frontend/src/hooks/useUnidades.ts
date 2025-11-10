import { useState, useEffect, useCallback } from 'react';
import { apiService } from '../services/api';
import type { Unidade, UnidadeFilters, UnidadeHierarquia } from '../types';
import { toast } from 'react-toastify';

export const useUnidades = (filters?: UnidadeFilters) => {
  const [unidades, setUnidades] = useState<Unidade[]>([]);
  const [hierarquia, setHierarquia] = useState<UnidadeHierarquia[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadUnidades = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiService.getAllUnidades(filters);
      setUnidades(data);
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Erro ao carregar unidades';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  const loadHierarquia = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiService.getHierarquiaUnidades();
      setHierarquia(data);
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Erro ao carregar hierarquia';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUnidades();
  }, [loadUnidades]);

  return {
    unidades,
    hierarquia,
    isLoading,
    error,
    reload: loadUnidades,
    loadHierarquia
  };
};

