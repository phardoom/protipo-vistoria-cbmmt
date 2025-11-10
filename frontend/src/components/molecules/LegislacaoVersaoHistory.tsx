import React from 'react';
import type { LegislacaoVersao } from '../../types';
import { Card } from '../atoms';

interface LegislacaoVersaoHistoryProps {
  versoes: LegislacaoVersao[];
  className?: string;
}

export const LegislacaoVersaoHistory: React.FC<LegislacaoVersaoHistoryProps> = ({ versoes, className = '' }) => {
  return (
    <Card className={`p-4 ${className}`}>
      <div className="font-semibold text-gray-900 mb-3">Histórico de Versões</div>
      <div className="space-y-3">
        {versoes.length === 0 && (
          <div className="text-sm text-gray-500">Nenhuma versão cadastrada.</div>
        )}
        {versoes.map(v => (
          <div key={v.id} className="border border-gray-200 rounded p-3">
            <div className="flex items-center justify-between">
              <div className="font-medium">Versão {v.versao}</div>
              <div className="text-xs text-gray-500">Publicada: {new Date(v.data_publicacao).toLocaleDateString('pt-BR')}</div>
            </div>
            <div className="text-xs text-gray-500">Vigência: {new Date(v.data_vigencia).toLocaleDateString('pt-BR')}</div>
            {v.alteracoes && (
              <div className="text-sm text-gray-700 mt-2 whitespace-pre-wrap">{v.alteracoes}</div>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
};

