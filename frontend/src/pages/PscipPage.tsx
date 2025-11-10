import React from 'react';
import { PscipFilterSection } from '../components/organisms/PscipFilterSection';
import { usePscipFilters } from '../hooks/usePscipFilters';

export const PscipPage: React.FC = () => {
  const pscipFilters = usePscipFilters();

  return (
    <div className="bg-gray-50 min-h-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">PSCIP e Auto‑vistorias</h1>
          <p className="text-gray-600">Visualize processos PSCIP e suas auto‑vistorias derivadas; filtre, exporte e gerencie elegibilidade</p>
        </div>
        <PscipFilterSection
          processes={pscipFilters.processes}
          filters={pscipFilters.filters}
          onFiltersChange={pscipFilters.setFilters}
          onClearFilters={pscipFilters.clearFilters}
          onUpdateElegibilidade={pscipFilters.updateElegibilidade}
          onAssignResponsavel={pscipFilters.assignResponsavel}
          onExport={pscipFilters.exportProcesses}
          responsaveisTecnicos={pscipFilters.responsaveisTecnicos.map(rt => ({
            id: rt.id,
            name: rt.name,
            crea: rt.crea || ''
          }))}
          isLoading={pscipFilters.isLoading}
          isExporting={pscipFilters.isExporting}
          currentPage={pscipFilters.currentPage}
          totalPages={pscipFilters.totalPages}
          onPageChange={pscipFilters.goToPage}
        />
      </div>
    </div>
  );
};
