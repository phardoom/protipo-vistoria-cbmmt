import React, { useState, useEffect } from 'react';
import { Button, Input, Select, Card } from '../atoms';
import { apiService } from '../../services/api';
import type { Unidade, CreateUnidadeRequest, UpdateUnidadeRequest, TipoUnidade } from '../../types';
import { toast } from 'react-toastify';

interface UnidadeFormProps {
  unidade?: Unidade;
  onSave: () => void;
  onCancel: () => void;
}

export const UnidadeForm: React.FC<UnidadeFormProps> = ({ unidade, onSave, onCancel }) => {
  const [formData, setFormData] = useState<CreateUnidadeRequest>({
    codigo: unidade?.codigo || '',
    nome: unidade?.nome || '',
    nomeCompleto: unidade?.nomeCompleto || '',
    tipo: unidade?.tipo || 'batalhao',
    cidade: unidade?.cidade || '',
    unidadePaiId: unidade?.unidadePaiId
  });
  const [unidades, setUnidades] = useState<Unidade[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadUnidades();
  }, []);

  const loadUnidades = async () => {
    try {
      const data = await apiService.getAllUnidades({ ativo: true });
      // Filtrar a própria unidade se estiver editando
      const filtered = unidade 
        ? data.filter(u => u.id !== unidade.id)
        : data;
      setUnidades(filtered);
    } catch (error) {
      console.error('Erro ao carregar unidades:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (unidade) {
        const updateData: UpdateUnidadeRequest = formData;
        await apiService.updateUnidade(unidade.id, updateData);
        toast.success('Unidade atualizada com sucesso');
      } else {
        await apiService.createUnidade(formData);
        toast.success('Unidade criada com sucesso');
      }
      onSave();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao salvar unidade');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Código *
            </label>
            <Input
              value={formData.codigo}
              onChange={(e) => setFormData({ ...formData, codigo: e.target.value })}
              placeholder="Ex: 1BBM"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tipo *
            </label>
            <Select
              value={formData.tipo}
              onChange={(e) => setFormData({ ...formData, tipo: e.target.value as TipoUnidade })}
              required
            >
              <option value="batalhao">Batalhão</option>
              <option value="companhia">Companhia</option>
              <option value="pelotao">Pelotão</option>
            </Select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nome *
            </label>
            <Input
              value={formData.nome}
              onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
              placeholder="Ex: 1º Batalhão Bombeiro Militar"
              required
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nome Completo *
            </label>
            <Input
              value={formData.nomeCompleto}
              onChange={(e) => setFormData({ ...formData, nomeCompleto: e.target.value })}
              placeholder="Ex: 1º Batalhão Bombeiro Militar '1º BBM - Cacique'"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cidade *
            </label>
            <Input
              value={formData.cidade}
              onChange={(e) => setFormData({ ...formData, cidade: e.target.value })}
              placeholder="Ex: Cuiabá"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Unidade Pai (Opcional)
            </label>
            <Select
              value={formData.unidadePaiId || ''}
              onChange={(e) => setFormData({ ...formData, unidadePaiId: e.target.value || undefined })}
            >
              <option value="">Nenhuma</option>
              {unidades.map(u => (
                <option key={u.id} value={u.id}>
                  {u.codigo} - {u.nome}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" disabled={loading}>
            {loading ? 'Salvando...' : unidade ? 'Atualizar' : 'Criar'}
          </Button>
        </div>
      </form>
    </Card>
  );
};

