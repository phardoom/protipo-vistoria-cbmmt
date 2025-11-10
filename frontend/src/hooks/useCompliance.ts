import { useCallback, useState } from 'react';
import { complianceService } from '../services/complianceService';
import type { ComplianceAudit } from '../types';

export interface ComplianceValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  legislacoesAplicaveis: string[];
}

export const useCompliance = () => {
  const [auditoria, setAuditoria] = useState<ComplianceAudit[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAudit = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await complianceService.listarAuditoria();
      setAuditoria(data);
    } catch (e) {
      setError('Falha ao carregar auditoria');
    } finally {
      setLoading(false);
    }
  }, []);

  const validarVistoria = async (vistoriaId: string): Promise<ComplianceValidationResult> => {
    return complianceService.validarVistoria(vistoriaId);
  };

  const validarLegislacaoVigente = async (legislacaoId: string, dataReferencia?: Date) => {
    return complianceService.validarLegislacaoVigente(legislacaoId, dataReferencia);
  };

  const gerarRelatorio = async (vistoriaId: string) => {
    return complianceService.gerarRelatorio(vistoriaId);
  };

  return {
    auditoria,
    loading,
    error,
    loadAudit,
    validarVistoria,
    validarLegislacaoVigente,
    gerarRelatorio,
  };
};

