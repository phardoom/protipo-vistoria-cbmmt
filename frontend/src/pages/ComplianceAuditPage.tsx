import React, { useEffect, useState } from 'react';
import { useAdmin } from '../hooks/useAdmin';
import { Button, Card, Input, Loading } from '../components/atoms';
import { complianceService } from '../services/complianceService';
import type { ComplianceAudit } from '../types';

export const ComplianceAuditPage: React.FC = () => {
  const { isSuperAdmin } = useAdmin();
  const [auditoria, setAuditoria] = useState<ComplianceAudit[]>([]);
  const [loading, setLoading] = useState(true);

  const [vistoriaId, setVistoriaId] = useState('');
  const [legislacaoId, setLegislacaoId] = useState('');
  const [relatorio, setRelatorio] = useState<any | null>(null);
  const [validacao, setValidacao] = useState<any | null>(null);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      const data = await complianceService.listarAuditoria();
      setAuditoria(data);
    } finally {
      setLoading(false);
    }
  };

  const gerarRelatorio = async () => {
    if (!vistoriaId) return;
    try {
      const r = await complianceService.gerarRelatorio(vistoriaId);
      setRelatorio(r);
    } catch {
      alert('Falha ao gerar relatório');
    }
  };

  const validarLegislacao = async () => {
    if (!legislacaoId) return;
    try {
      const v = await complianceService.validarLegislacaoVigente(legislacaoId);
      setValidacao(v);
    } catch {
      alert('Falha ao validar legislação');
    }
  };

  if (!isSuperAdmin) {
    return (
      <div className="max-w-5xl mx-auto p-6">
        <Card className="p-8 text-center">
          <div className="text-xl font-semibold text-gray-900">Acesso negado</div>
          <div className="text-gray-600 mt-2">Apenas Super Admin pode acessar auditoria e relatórios de compliance.</div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Auditoria e Relatórios de Compliance</h1>
        <p className="text-gray-600">Visualize logs e gere relatórios de conformidade.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          <Card className="p-4">
            <div className="font-semibold text-gray-900 mb-3">Logs de Auditoria</div>
            {loading && (
              <div className="p-6 text-center"><Loading /></div>
            )}
            {!loading && auditoria.length === 0 && (
              <div className="text-sm text-gray-600">Nenhum log registrado.</div>
            )}
            <div className="space-y-2">
              {auditoria.map(a => (
                <div key={a.id} className="border rounded p-3 text-sm">
                  <div className="flex items-center justify-between">
                    <div className="font-medium">{a.tipo_acao.toUpperCase()}</div>
                    <div className="text-xs text-gray-500">{new Date(a.timestamp).toLocaleString('pt-BR')}</div>
                  </div>
                  <div className="text-gray-700">Origem: {a.tabela_origem} • Registro: {a.registro_id}</div>
                  {a.legislacao_id && (
                    <div className="text-gray-600">Legislação: {a.legislacao_id} {a.versao_aplicavel ? `(v${a.versao_aplicavel})` : ''}</div>
                  )}
                  {a.detalhes && (
                    <div className="text-gray-600">{a.detalhes}</div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-4 space-y-3">
            <div className="font-semibold text-gray-900">Relatório por Vistoria</div>
            <Input label="ID da Vistoria" name="vistoria" value={vistoriaId} onChange={setVistoriaId} />
            <Button onClick={gerarRelatorio}>Gerar Relatório</Button>
            {relatorio && (
              <div className="mt-2 text-sm text-gray-700">
                <div>Itens validados: {relatorio.itensValidados}</div>
                <div>Conformes: {relatorio.itensConformes} • Não conformes: {relatorio.itensNaoConformes}</div>
                <div>Legislações aplicáveis: {relatorio.resultado.legislacoesAplicaveis.join(', ')}</div>
              </div>
            )}
          </Card>

          <Card className="p-4 space-y-3">
            <div className="font-semibold text-gray-900">Validar Legislação Vigente</div>
            <Input label="ID da Legislação" name="leg" value={legislacaoId} onChange={setLegislacaoId} />
            <Button onClick={validarLegislacao}>Validar</Button>
            {validacao && (
              <div className="mt-2 text-sm text-gray-700">
                {validacao.isValid ? 'Vigente' : 'Não vigente'} em {new Date(validacao.dataReferencia).toLocaleString('pt-BR')}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
