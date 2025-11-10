import React from 'react';

interface ComplianceBadgeProps {
  status: 'conforme' | 'nao-conforme' | 'na' | 'pendente' | 'ok' | 'warning' | 'error';
  className?: string;
  title?: string;
}

export const ComplianceBadge: React.FC<ComplianceBadgeProps> = ({ status, className = '', title }) => {
  const variants: Record<string, string> = {
    'conforme': 'bg-green-100 text-green-800 border-green-200',
    'ok': 'bg-green-100 text-green-800 border-green-200',
    'nao-conforme': 'bg-red-100 text-red-800 border-red-200',
    'error': 'bg-red-100 text-red-800 border-red-200',
    'na': 'bg-gray-100 text-gray-800 border-gray-200',
    'pendente': 'bg-yellow-100 text-yellow-800 border-yellow-200',
    'warning': 'bg-yellow-100 text-yellow-800 border-yellow-200',
  };

  const labels: Record<string, string> = {
    'conforme': 'Conforme',
    'ok': 'OK',
    'nao-conforme': 'Não Conforme',
    'error': 'Erro',
    'na': 'N/A',
    'pendente': 'Pendente',
    'warning': 'Aviso',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium border ${variants[status]} ${className}`}
      title={title}
    >
      {labels[status] || status}
    </span>
  );
};

