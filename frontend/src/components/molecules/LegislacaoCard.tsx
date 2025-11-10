import React from 'react';
import type { Legislacao } from '../../types';
import { Card } from '../atoms';

interface LegislacaoCardProps {
  legislacao: Legislacao;
  showStatus?: boolean;
  onClick?: () => void;
  className?: string;
}

export const LegislacaoCard: React.FC<LegislacaoCardProps> = ({ legislacao, showStatus = true, onClick, className = '' }) => {
  const vigente = !legislacao.data_revogacao && new Date(legislacao.data_vigencia) <= new Date();
  const statusClass = vigente ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';

  return (
    <div onClick={onClick} className={`cursor-${onClick ? 'pointer' : 'default'}`}>
      <Card className={`p-4 hover:shadow transition-shadow ${className}`}>
        <div className="flex items-start justify-between">
          <div>
            <div className="text-xs text-gray-500">{legislacao.codigo}</div>
            <div className="font-semibold text-gray-900">{legislacao.titulo}</div>
            <div className="text-sm text-gray-600 mt-1">{legislacao.orgao_emissor} • {legislacao.tipo}</div>
          </div>
          {showStatus && (
            <span className={`px-2 py-1 rounded text-xs font-medium ${statusClass}`}>
              {vigente ? 'Vigente' : 'Revogada'}
            </span>
          )}
        </div>
        {legislacao.descricao && (
          <p className="text-sm text-gray-700 mt-3 line-clamp-3">{legislacao.descricao}</p>
        )}
        <div className="text-xs text-gray-500 mt-3">
          Vigência: {new Date(legislacao.data_vigencia).toLocaleDateString('pt-BR')}
          {legislacao.data_revogacao && ` • Revogada em: ${new Date(legislacao.data_revogacao).toLocaleDateString('pt-BR')}`}
        </div>
        <div className="text-xs text-gray-500 mt-1">Versão atual: {legislacao.versao_atual}</div>
      </Card>
    </div>
  );
};
