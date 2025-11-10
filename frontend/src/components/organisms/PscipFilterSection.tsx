import React from 'react';
import { FilterBar } from '../molecules/FilterBar';
import { PscipListItem } from '../molecules/PscipListItem';
import { ExportButton } from '../molecules/ExportButton';
import { Loading } from '../atoms/Loading';
import { Button } from '../atoms/Button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PscipProcess, PscipFilters, ExportFormat } from '../../types';

export interface PscipFilterSectionProps {
  processes: PscipProcess[];
  filters: PscipFilters;
  onFiltersChange: (filters: PscipFilters) => void;
  onClearFilters: () => void;
  onUpdateElegibilidade: (id: string, elegivel: boolean, observacao?: string) => void;
  onAssignResponsavel: (id: string, responsavelId: string) => void;
  onExport: (format: ExportFormat) => void;
  responsaveisTecnicos: Array<{ id: string; name: string; crea: string }>;
  isLoading?: boolean;
  isExporting?: boolean;
  currentPage?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
}

export const PscipFilterSection: React.FC<PscipFilterSectionProps> = ({
  processes,
  filters,
  onFiltersChange,
  onClearFilters,
  onUpdateElegibilidade,
  onAssignResponsavel,
  onExport,
  responsaveisTecnicos,
  isLoading = false,
  isExporting = false,
  currentPage = 1,
  totalPages = 1,
  onPageChange
}) => {
  const processosElegiveis = processes.filter(p => p.autoVistoriaElegivel);
  const processosNaoElegiveis = processes.filter(p => !p.autoVistoriaElegivel);

  const handlePageChange = (page: number) => {
    if (onPageChange && page >= 1 && page <= totalPages) {
      onPageChange(page);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-96 flex items-center justify-center">
        <Loading size="lg" text="Carregando processos..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Barra de Filtros */}
      <FilterBar
        filters={filters}
        onFiltersChange={onFiltersChange}
        onClearFilters={onClearFilters}
        isLoading={isLoading}
      />

      {/* Estatísticas e Ações */}
      <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <div className="text-sm text-gray-600">
              <span className="font-medium text-gray-900">{processes.length}</span> processos encontrados
            </div>
            <div className="text-sm text-gray-600">
              <span className="font-medium text-green-600">{processosElegiveis.length}</span> aptos para auto-vistoria
            </div>
            <div className="text-sm text-gray-600">
              <span className="font-medium text-red-600">{processosNaoElegiveis.length}</span> não aptos
            </div>
          </div>
          
          <ExportButton
            onExport={onExport}
            isLoading={isExporting}
            disabled={processes.length === 0}
          />
        </div>
      </div>

      {/* Lista de Processos */}
      {processes.length === 0 ? (
        <div className="bg-white p-8 rounded-lg border border-gray-200 shadow-sm text-center">
          <div className="text-gray-400 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Nenhum processo encontrado
          </h3>
          <p className="text-gray-500 mb-4">
            Tente ajustar os filtros para encontrar processos PSCIP.
          </p>
          <Button
            variant="outline"
            onClick={onClearFilters}
          >
            Limpar Filtros
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {processes.map((process) => (
            <PscipListItem
              key={process.id}
              process={process}
              onUpdateElegibilidade={onUpdateElegibilidade}
              onAssignResponsavel={onAssignResponsavel}
              responsaveisTecnicos={responsaveisTecnicos}
              isLoading={isLoading}
            />
          ))}
        </div>
      )}

      {/* Paginação */}
      {totalPages > 1 && (
        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Página {currentPage} de {totalPages}
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage <= 1}
              >
                <ChevronLeft className="h-4 w-4" />
                Anterior
              </Button>
              
              {/* Números das páginas */}
              <div className="flex items-center space-x-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  
                  return (
                    <Button
                      key={pageNum}
                      variant={pageNum === currentPage ? 'primary' : 'outline'}
                      size="sm"
                      onClick={() => handlePageChange(pageNum)}
                      className="w-8 h-8 p-0"
                    >
                      {pageNum}
                    </Button>
                  );
                })}
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage >= totalPages}
              >
                Próxima
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
