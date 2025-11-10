import React from 'react';
import type { Legislacao } from '../../types';
import { Badge, Card } from '../atoms';

interface ChecklistItemComplianceProps {
  legislacoes?: Legislacao[];
}

export const ChecklistItemCompliance: React.FC<ChecklistItemComplianceProps> = ({ legislacoes = [] }) => {
  if (!legislacoes || legislacoes.length === 0) {
    return (
      <div className="mt-2 text-xs text-gray-500">
        Nenhuma legislação vinculada a este item.
      </div>
    );
  }

  return (
    <div className="mt-3 space-y-2">
      <div className="text-xs text-gray-600 font-medium">Legislações aplicáveis</div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {legislacoes.map((l) => {
          const vigente = !l.data_revogacao && new Date(l.data_vigencia) <= new Date();
          return (
            <Card key={l.id} className="p-3">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs text-gray-500">{l.codigo}</div>
                  <div className="text-sm font-semibold text-gray-900 line-clamp-1" title={l.titulo}>{l.titulo}</div>
                  <div className="text-xs text-gray-500 mt-1">Versão: {l.versao_atual}</div>
                </div>
                <Badge className={vigente ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                  {vigente ? 'Vigente' : 'Revogada'}
                </Badge>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

