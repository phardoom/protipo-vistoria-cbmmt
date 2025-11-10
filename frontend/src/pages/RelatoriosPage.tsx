import React from 'react';
import { Card } from '../components/atoms';

export const RelatoriosPage: React.FC = () => {
  return (
    <div className="bg-gray-50 min-h-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Relatórios</h1>
          <p className="text-gray-600">Protótipo de relatórios do sistema</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Resumo de Vistorias</h2>
            <p className="text-gray-600 text-sm">Em breve: filtros por período, status, RT, exportação.</p>
          </Card>
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">PSCIP x Auto‑Vistoria</h2>
            <p className="text-gray-600 text-sm">Em breve: indicadores de conversão e tempos médios.</p>
          </Card>
        </div>
      </div>
    </div>
  );
};

