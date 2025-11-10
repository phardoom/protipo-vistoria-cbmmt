import React from 'react';

export type StatusBadgeStatus =
    | 'ativo'
    | 'inativo'
    | 'pendente'
    | 'aprovada'
    | 'reprovada'
    | 'correcao_solicitada'
    | 'pendente_aprovacao'
    | 'em_andamento'
    | 'concluida'
    | 'aguardando_responsavel'
    | 'em_execucao'
    | 'aguardando_aprovacao';

interface StatusBadgeProps {
  status: StatusBadgeStatus;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'ativo':
        return {
          label: 'Ativo',
          className: 'bg-green-100 text-green-800 border-green-200'
        };
      case 'inativo':
        return {
          label: 'Inativo',
          className: 'bg-red-100 text-red-800 border-red-200'
        };
      case 'pendente':
        return {
          label: 'Pendente',
          className: 'bg-yellow-100 text-yellow-800 border-yellow-200'
        };
      case 'aprovada':
        return {
          label: 'Aprovada',
          className: 'bg-green-100 text-green-800 border-green-200'
        };
      case 'reprovada':
        return {
          label: 'Reprovada',
          className: 'bg-red-100 text-red-800 border-red-200'
        };
      case 'correcao_solicitada':
        return {
          label: 'Correção Solicitada',
          className: 'bg-orange-100 text-orange-800 border-orange-200'
        };
      case 'pendente_aprovacao':
        return {
          label: 'Pendente Aprovação',
          className: 'bg-blue-100 text-blue-800 border-blue-200'
        };
      case 'em_andamento':
        return {
          label: 'Em Andamento',
          className: 'bg-yellow-100 text-yellow-800 border-yellow-200'
        };
      case 'concluida':
        return {
          label: 'Concluída',
          className: 'bg-blue-100 text-blue-800 border-blue-200'
        };
      case 'aguardando_responsavel':
        return {
          label: 'Aguardando RT',
          className: 'bg-purple-100 text-purple-800 border-purple-200'
        };
      case 'em_execucao':
        return {
          label: 'Em Execução',
          className: 'bg-yellow-100 text-yellow-800 border-yellow-200'
        };
      case 'aguardando_aprovacao':
        return {
          label: 'Aguardando Aprovação',
          className: 'bg-blue-100 text-blue-800 border-blue-200'
        };
      default:
        return {
          label: 'Desconhecido',
          className: 'bg-gray-100 text-gray-800 border-gray-200'
        };
    }
  };

  const config = getStatusConfig();

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.className} ${className}`}>
      {config.label}
    </span>
  );
};
