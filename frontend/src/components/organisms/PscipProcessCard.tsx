import React from 'react';
import { Card, Button, Badge } from '../atoms';
import type { PscipProcess } from '../../types';
import { Shield, ClipboardCheck, AlertTriangle, Loader2, CheckCircle } from 'lucide-react';

interface PscipProcessCardProps {
  process: PscipProcess;
  onStart?: (pscipId: string) => void;
  isStarting?: boolean;
  showPreparationStatus?: boolean;
  mode?: 'admin' | 'responsavel';
}

type BadgeVariant = 'success' | 'warning' | 'error' | 'info' | 'gray';

const RESPONSAVEL_ACTIONS = [
  {
    id: 'checklist',
    titulo: 'Checklist digital',
    descricao:
      'Responsavel tecnico confirma cada item de seguranca da instalacao conforme NTCB 01/2025.',
  },
  {
    id: 'fotos',
    titulo: 'Registro fotografico',
    descricao:
      'Capturar fotos georreferenciadas dos sistemas implantados (hidrantes, alarmes, sinalizacao).',
  },
  {
    id: 'documentos',
    titulo: 'Documentos complementares',
    descricao:
      'Anexar laudos, ART atualizada e comprovantes de manutencao preventiva dos equipamentos.',
  },
  {
    id: 'declaracao',
    titulo: 'Declaracao de responsabilidade',
    descricao:
      'Assinar termo digital confirmando que a edificacao cumpre as exigencias do PSCIP aprovado.',
  },
];

const riscoVariantMap: Record<PscipProcess['risco'], BadgeVariant> = {
  baixo: 'success',
  medio: 'warning',
  alto: 'error',
};

const statusVariantMap: Record<PscipProcess['status'], { label: string; variant: BadgeVariant }> = {
  aprovado: { label: 'PSCIP aprovado', variant: 'success' },
  pendente: { label: 'PSCIP pendente', variant: 'warning' },
  reprovado: { label: 'PSCIP reprovado', variant: 'error' },
};

export const PscipProcessCard: React.FC<PscipProcessCardProps> = ({
  process,
  onStart,
  isStarting = false,
  showPreparationStatus = true,
  mode = 'responsavel',
}) => {
  const elegivel = process.autoVistoriaElegivel;
  const emAutoVistoria =
    !elegivel && (process.observacoes?.toLowerCase().includes('auto-vistoria') ?? false);
  const { edificacao, responsavelTecnico } = process;
  const isAdminView = mode === 'admin';
  const statusInfo = statusVariantMap[process.status];

  return (
    <Card
      className={`hover:shadow-gov-lg transition-all duration-200 ${
        emAutoVistoria ? 'border-2 border-blue-200' : ''
      }`}
    >
      <div className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-3">
              <Shield className="h-6 w-6 text-primary-600" />
              <h3 className="text-lg font-semibold text-gray-900">
                Processo {process.numeroProcesso}
              </h3>
            </div>
            <p className="text-sm text-gray-600 mt-1">
              Aprovado em {new Date(process.dataAprovacao).toLocaleDateString('pt-BR')} • Risco{' '}
              {process.risco.toUpperCase()}
            </p>
          </div>
          <Badge variant={elegivel ? 'success' : emAutoVistoria ? 'info' : 'warning'}>
            {elegivel
              ? 'Elegível para Auto-vistoria'
              : emAutoVistoria
              ? 'Auto-vistoria em andamento'
              : 'Em preparação'}
          </Badge>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge variant={riscoVariantMap[process.risco]}>
            Risco {process.risco.toUpperCase()}
          </Badge>
          <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
          <Badge variant="gray">{process.normaTecnica}</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-gray-800 uppercase tracking-wide">
              Edificação
            </h4>
            <p className="text-sm text-gray-700">
              {edificacao.endereco}, {edificacao.numero}
            </p>
            <p className="text-sm text-gray-500">
              {edificacao.bairro} • {edificacao.cidade} • CEP {edificacao.cep}
            </p>
            <p className="text-sm text-gray-500">
              Ocupação: {edificacao.tipoOcupacao.toUpperCase()}
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-gray-800 uppercase tracking-wide">
              Responsável Técnico
            </h4>
            <p className="text-sm text-gray-700">{responsavelTecnico.nome}</p>
            <p className="text-sm text-gray-500">CREA {responsavelTecnico.crea}</p>
            <p className="text-sm text-gray-500">{responsavelTecnico.telefone}</p>
            <p className="text-sm text-gray-500">{responsavelTecnico.email}</p>
          </div>
        </div>

        {process.observacoes && (
          <div
            className={`rounded-md border p-3 text-sm ${
              emAutoVistoria
                ? 'bg-blue-50 border-blue-200 text-blue-700'
                : 'bg-gray-50 border-gray-200 text-gray-600'
            }`}
          >
            {process.observacoes}
          </div>
        )}

        {isAdminView && (
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-gray-800 uppercase tracking-wide">
              Fluxo do responsavel tecnico
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {RESPONSAVEL_ACTIONS.map((acao) => (
                <div
                  key={acao.id}
                  className="rounded-md border border-gray-200 bg-gray-50 p-3 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-900">{acao.titulo}</span>
                    <Badge variant="warning">Pendente</Badge>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">{acao.descricao}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {elegivel && onStart && !isAdminView ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <ClipboardCheck className="h-4 w-4 text-success-600" />
              <span>Pronto para auto-vistoria digital</span>
            </div>
            <Button
              onClick={() => onStart(process.id)}
              loading={isStarting}
              disabled={isStarting}
              className="flex items-center space-x-2"
            >
              {isStarting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle className="h-4 w-4" />
              )}
              <span>Iniciar Auto-vistoria</span>
            </Button>
          </div>
        ) : (
          showPreparationStatus && (
            <div
              className={`flex items-center space-x-2 text-sm ${
                emAutoVistoria ? 'text-blue-600' : 'text-warning-600'
              }`}
            >
              <AlertTriangle className="h-4 w-4" />
              <span>
                {emAutoVistoria
                  ? 'Auto-vistoria digital iniciada para este processo.'
                  : 'Este processo está em fase de preparação para auto-vistoria.'}
              </span>
            </div>
          )
        )}
      </div>
    </Card>
  );
};
