import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Loading } from '../components/atoms';
import { apiService } from '../services/api';
import type { PscipProcess } from '../types';
import { toast } from 'react-toastify';
import { PscipProcessCard } from '../components/organisms/PscipProcessCard';
import { useAutoVistoriaStarter } from '../hooks/useAutoVistoriaStarter';
import { ArrowLeft, CheckCircle, FileText, ClipboardList, AlertTriangle } from 'lucide-react';

export const CadastroEdificacaoPage: React.FC = () => {
  const navigate = useNavigate();
  const { startAutoVistoria, startingId } = useAutoVistoriaStarter();

  const [processos, setProcessos] = useState<PscipProcess[]>([]);
  const [isLoadingProcessos, setIsLoadingProcessos] = useState(true);

  useEffect(() => {
    carregarProcessos();
  }, []);

  const carregarProcessos = async () => {
    try {
      setIsLoadingProcessos(true);
      const data = await apiService.getPscipProcesses();
      setProcessos(data);
    } catch (error) {
      console.error('Erro ao carregar processos PSCIP:', error);
      toast.error('Não foi possível carregar os processos PSCIP');
    } finally {
      setIsLoadingProcessos(false);
    }
  };

  const processosElegiveis = useMemo(
    () => processos.filter((processo) => processo.autoVistoriaElegivel),
    [processos]
  );

  const processosPendentes = useMemo(
    () => processos.filter((processo) => !processo.autoVistoriaElegivel),
    [processos]
  );

  const processosEmAutoVistoria = useMemo(
    () =>
      processosPendentes.filter(
        (processo) =>
          processo.observacoes?.toLowerCase().includes('auto-vistoria') ?? false
      ),
    [processosPendentes]
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              onClick={() => navigate('/dashboard')}
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Voltar</span>
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Auto-vistoria Digital</h1>
              <p className="text-sm text-gray-600">
                Processos PSCIP aprovados conforme NTCB 01/2025 para edificações de risco médio
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <div className="p-6 space-y-4">
              <div className="flex items-center space-x-2">
                <FileText className="h-5 w-5 text-primary-600" />
                <h2 className="text-lg font-semibold text-gray-900">Fluxo PSCIP aprovado</h2>
              </div>
              <ol className="space-y-3 text-sm text-gray-700 list-decimal list-inside">
                <li>PSCIP analisado e aprovado pelo CBMMT com base na NTCB 01/2025.</li>
                <li>Execução das medidas de segurança previstas no projeto aprovado.</li>
                <li>Processo habilitado para auto-vistoria digital em edificações de risco médio.</li>
                <li>Vistoria digital confirma conformidade para emissão do ASCIP.</li>
              </ol>
            </div>
          </Card>

          <Card>
            <div className="p-6 space-y-4">
              <div className="flex items-center space-x-2">
                <ClipboardList className="h-5 w-5 text-primary-600" />
                <h2 className="text-lg font-semibold text-gray-900">Resumo</h2>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span>Total de Processos</span>
                  <span className="font-semibold text-gray-900">{processos.length}</span>
                </div>
                <div className="flex items-center justify-between text-success-600">
                  <span>Elegíveis para Auto-vistoria</span>
                  <span className="font-semibold">{processosElegiveis.length}</span>
                </div>
                <div className="flex items-center justify-between text-warning-600">
                  <span>Em Preparação</span>
                  <span className="font-semibold">{processosPendentes.length}</span>
                </div>
                <div className="flex items-center justify-between text-blue-600">
                  <span>Auto-vistoria em andamento</span>
                  <span className="font-semibold">{processosEmAutoVistoria.length}</span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900 flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-success-600" />
              <span>Processos aptos à Auto-vistoria</span>
            </h2>
            <Button variant="outline" size="sm" onClick={carregarProcessos} disabled={isLoadingProcessos}>
              Atualizar lista
            </Button>
          </div>

          {isLoadingProcessos ? (
            <div className="bg-white border border-gray-200 rounded-lg p-12 flex justify-center">
              <Loading text="Carregando processos PSCIP..." />
            </div>
          ) : processosElegiveis.length === 0 ? (
            <Card>
              <div className="p-8 text-center space-y-3">
                <CheckCircle className="h-10 w-10 mx-auto text-gray-300" />
                <p className="text-sm text-gray-600">
                  Nenhum processo PSCIP aprovado está elegível para auto-vistoria no momento.
                </p>
              </div>
            </Card>
          ) : (
            <div className="space-y-4">
              {processosElegiveis.map((processo) => (
                <PscipProcessCard
                  key={processo.id}
                  process={processo}
                  onStart={() => startAutoVistoria(processo.id)}
                  isStarting={startingId === processo.id}
                />
              ))}
            </div>
          )}
        </section>

        <section>
          <div className="flex items-center space-x-2 mb-4">
            <AlertTriangle className="h-5 w-5 text-warning-600" />
            <h2 className="text-xl font-semibold text-gray-900">Processos em preparação</h2>
          </div>

          {isLoadingProcessos ? (
            <div className="bg-white border border-gray-200 rounded-lg p-12 flex justify-center">
              <Loading text="Carregando processos PSCIP..." />
            </div>
          ) : processosPendentes.length === 0 ? (
            <Card>
              <div className="p-8 text-center space-y-3">
                <ClipboardList className="h-10 w-10 mx-auto text-gray-300" />
                <p className="text-sm text-gray-600">
                  Todos os processos aprovados estão aptos à auto-vistoria.
                </p>
              </div>
            </Card>
          ) : (
            <div className="space-y-4">
              {processosPendentes.map((processo) => (
                <PscipProcessCard key={processo.id} process={processo} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
