import React from 'react';
import { Search, X } from 'lucide-react';
import { Select } from '../atoms/Select';
import { DateInput } from '../atoms/DateInput';
import { Button } from '../atoms/Button';
import { PscipFilters } from '../../types';

export interface FilterBarProps {
  filters: PscipFilters;
  onFiltersChange: (filters: PscipFilters) => void;
  onClearFilters: () => void;
  isLoading?: boolean;
}

const cidadesMT = [
  { value: 'todos', label: 'Todas as cidades' },
  { value: 'Cuiabá', label: 'Cuiabá' },
  { value: 'Várzea Grande', label: 'Várzea Grande' },
  { value: 'Rondonópolis', label: 'Rondonópolis' },
  { value: 'Sinop', label: 'Sinop' },
  { value: 'Cáceres', label: 'Cáceres' },
  { value: 'Sorriso', label: 'Sorriso' },
  { value: 'Tangará da Serra', label: 'Tangará da Serra' },
  { value: 'Barra do Garças', label: 'Barra do Garças' },
  { value: 'Primavera do Leste', label: 'Primavera do Leste' }
];

const statusOptions = [
  { value: 'todos', label: 'Todos os status' },
  { value: 'aprovado', label: 'Aprovado' },
  { value: 'pendente', label: 'Pendente' },
  { value: 'reprovado', label: 'Reprovado' }
];

const riscoOptions = [
  { value: 'todos', label: 'Todos os riscos' },
  { value: 'baixo', label: 'Baixo' },
  { value: 'medio', label: 'Médio' },
  { value: 'alto', label: 'Alto' }
];

const tipoOcupacaoOptions = [
  { value: 'todos', label: 'Todos os tipos' },
  { value: 'comercial', label: 'Comercial' },
  { value: 'industrial', label: 'Industrial' },
  { value: 'residencial', label: 'Residencial' }
];

const normaTecnicaOptions = [
  { value: 'todos', label: 'Todas as normas' },
  { value: 'NTCB 01/2025', label: 'NTCB 01/2025' },
  { value: 'NTCB 02/2025', label: 'NTCB 02/2025' },
  { value: 'NTCB 03/2025', label: 'NTCB 03/2025' }
];

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  onFiltersChange,
  onClearFilters,
  isLoading = false
}) => {
  const handleFilterChange = (key: keyof PscipFilters, value: string) => {
    onFiltersChange({
      ...filters,
      [key]: value === 'todos' ? undefined : value
    });
  };

  const hasActiveFilters = Object.values(filters).some(value => value !== undefined);

  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <Search className="h-5 w-5 mr-2 text-blue-600" />
          Filtros de Processos PSCIP
        </h3>
        {hasActiveFilters && (
          <Button
            variant="outline"
            size="sm"
            onClick={onClearFilters}
            disabled={isLoading}
            className="text-red-600 hover:text-red-700"
          >
            <X className="h-4 w-4 mr-1" />
            Limpar Filtros
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {/* Cidade */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Cidade
          </label>
          <Select
            options={cidadesMT}
            value={filters.cidade || 'todos'}
            onChange={(value) => handleFilterChange('cidade', value)}
            placeholder="Selecione a cidade"
            disabled={isLoading}
          />
        </div>

        {/* Status */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <Select
            options={statusOptions}
            value={filters.status || 'todos'}
            onChange={(value) => handleFilterChange('status', value)}
            placeholder="Selecione o status"
            disabled={isLoading}
          />
        </div>

        {/* Risco */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nível de Risco
          </label>
          <Select
            options={riscoOptions}
            value={filters.risco || 'todos'}
            onChange={(value) => handleFilterChange('risco', value)}
            placeholder="Selecione o risco"
            disabled={isLoading}
          />
        </div>

        {/* Tipo de Ocupação */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tipo de Ocupação
          </label>
          <Select
            options={tipoOcupacaoOptions}
            value={filters.tipoOcupacao || 'todos'}
            onChange={(value) => handleFilterChange('tipoOcupacao', value)}
            placeholder="Selecione o tipo"
            disabled={isLoading}
          />
        </div>

        {/* Responsável Técnico */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Responsável Técnico
          </label>
          <input
            type="text"
            value={filters.responsavelTecnico || ''}
            onChange={(e) => handleFilterChange('responsavelTecnico', e.target.value)}
            placeholder="Nome ou CREA do RT"
            disabled={isLoading}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
          />
        </div>

        {/* Norma Técnica */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Norma Técnica
          </label>
          <Select
            options={normaTecnicaOptions}
            value={filters.normaTecnica || 'todos'}
            onChange={(value) => handleFilterChange('normaTecnica', value)}
            placeholder="Selecione a norma"
            disabled={isLoading}
          />
        </div>

        {/* Data Início */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Data Início
          </label>
          <DateInput
            value={filters.dataInicio}
            onChange={(value) => handleFilterChange('dataInicio', value)}
            placeholder="Data início"
            disabled={isLoading}
            max={filters.dataFim}
          />
        </div>

        {/* Data Fim */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Data Fim
          </label>
          <DateInput
            value={filters.dataFim}
            onChange={(value) => handleFilterChange('dataFim', value)}
            placeholder="Data fim"
            disabled={isLoading}
            min={filters.dataInicio}
          />
        </div>
      </div>
    </div>
  );
};
