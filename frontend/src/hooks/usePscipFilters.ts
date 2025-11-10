import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { apiService } from '../services/api';
import { PscipProcess, PscipFilters, ExportFormat, User } from '../types';

interface UsePscipFiltersReturn {
  processes: PscipProcess[];
  filters: PscipFilters;
  responsaveisTecnicos: User[];
  isLoading: boolean;
  isExporting: boolean;
  currentPage: number;
  totalPages: number;
  totalCount: number;
  setFilters: (filters: PscipFilters) => void;
  clearFilters: () => void;
  updateElegibilidade: (id: string, elegivel: boolean, observacao?: string) => Promise<void>;
  assignResponsavel: (id: string, responsavelId: string) => Promise<void>;
  exportProcesses: (format: ExportFormat) => Promise<void>;
  goToPage: (page: number) => void;
}

const ITEMS_PER_PAGE = 20;

export const usePscipFilters = (): UsePscipFiltersReturn => {
  const [processes, setProcesses] = useState<PscipProcess[]>([]);
  const [filters, setFilters] = useState<PscipFilters>({});
  const [responsaveisTecnicos, setResponsaveisTecnicos] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  // Debounce para filtros
  const [debouncedFilters, setDebouncedFilters] = useState<PscipFilters>({});

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedFilters(filters);
      setCurrentPage(1); // Reset para primeira página ao filtrar
    }, 500);

    return () => clearTimeout(timer);
  }, [filters]);

  // Carregar responsáveis técnicos
  useEffect(() => {
    const loadResponsaveis = async () => {
      try {
        const responsaveis = await apiService.getAllResponsaveis();
        setResponsaveisTecnicos(responsaveis.filter(r => r.role === 'responsavel_tecnico'));
      } catch (error) {
        console.error('Erro ao carregar responsáveis técnicos:', error);
      }
    };

    loadResponsaveis();
  }, []);

  // Carregar processos filtrados
  useEffect(() => {
    const loadProcesses = async () => {
      setIsLoading(true);
      try {
        const filteredProcesses = await apiService.filterPscipProcesses(debouncedFilters);
        setProcesses(filteredProcesses);
        setTotalCount(filteredProcesses.length);
      } catch (error) {
        console.error('Erro ao carregar processos:', error);
        toast.error('Erro ao carregar processos PSCIP');
        setProcesses([]);
        setTotalCount(0);
      } finally {
        setIsLoading(false);
      }
    };

    loadProcesses();
  }, [debouncedFilters]);

  const clearFilters = useCallback(() => {
    setFilters({});
  }, []);

  const updateElegibilidade = useCallback(async (id: string, elegivel: boolean, observacao?: string) => {
    try {
      await apiService.updatePscipElegibilidade(id, elegivel, observacao);
      
      // Atualizar processo local
      setProcesses(prev => prev.map(process => 
        process.id === id 
          ? { ...process, autoVistoriaElegivel: elegivel, observacoes: observacao ? `${process.observacoes || ''} | ${observacao}`.trim() : process.observacoes }
          : process
      ));

      toast.success(`Processo ${elegivel ? 'marcado como elegível' : 'marcado como não elegível'} com sucesso!`);
    } catch (error) {
      console.error('Erro ao atualizar elegibilidade:', error);
      toast.error('Erro ao atualizar elegibilidade do processo');
    }
  }, []);

  const assignResponsavel = useCallback(async (id: string, responsavelId: string) => {
    try {
      const updatedProcess = await apiService.assignResponsavelToPscip(id, responsavelId);
      
      // Atualizar processo local
      setProcesses(prev => prev.map(process => 
        process.id === id ? updatedProcess : process
      ));

      toast.success('Responsável técnico atribuído com sucesso!');
    } catch (error) {
      console.error('Erro ao atribuir responsável:', error);
      toast.error('Erro ao atribuir responsável técnico');
    }
  }, []);

  const exportProcesses = useCallback(async (format: ExportFormat) => {
    setIsExporting(true);
    try {
      const blob = await apiService.exportPscipProcesses(filters, format);
      
      // Criar link de download
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `processos-pscip-${new Date().toISOString().split('T')[0]}.${format === 'pdf' ? 'pdf' : 'xlsx'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success(`Exportação em ${format.toUpperCase()} realizada com sucesso!`);
    } catch (error) {
      console.error('Erro ao exportar processos:', error);
      toast.error('Erro ao exportar processos');
    } finally {
      setIsExporting(false);
    }
  }, [filters]);

  const goToPage = useCallback((page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  }, [totalPages]);

  // Paginar processos
  const paginatedProcesses = processes.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  return {
    processes: paginatedProcesses,
    filters,
    responsaveisTecnicos,
    isLoading,
    isExporting,
    currentPage,
    totalPages,
    totalCount,
    setFilters,
    clearFilters,
    updateElegibilidade,
    assignResponsavel,
    exportProcesses,
    goToPage
  };
};
