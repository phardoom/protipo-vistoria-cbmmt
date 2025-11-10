import React from 'react';
import type { TipoUnidade } from '../../types';

interface UnidadeBadgeProps {
  tipo: TipoUnidade;
  codigo?: string;
  className?: string;
}

export const UnidadeBadge: React.FC<UnidadeBadgeProps> = ({ tipo, codigo, className = '' }) => {
  const getTipoConfig = () => {
    switch (tipo) {
      case 'batalhao':
        return {
          label: 'Batalhão',
          className: 'bg-blue-100 text-blue-800 border-blue-200'
        };
      case 'companhia':
        return {
          label: 'Companhia',
          className: 'bg-green-100 text-green-800 border-green-200'
        };
      case 'pelotao':
        return {
          label: 'Pelotão',
          className: 'bg-purple-100 text-purple-800 border-purple-200'
        };
      default:
        return {
          label: 'Unidade',
          className: 'bg-gray-100 text-gray-800 border-gray-200'
        };
    }
  };

  const config = getTipoConfig();
  const displayText = codigo || config.label;

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.className} ${className}`}>
      {displayText}
    </span>
  );
};

