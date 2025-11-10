import React, { useState, useEffect } from 'react';
import { Button, Card } from '../atoms';
import { FormField } from '../molecules/FormField';
import type { User } from '../../types';
import { X, Save, User as UserIcon, Mail, Phone, FileText } from 'lucide-react';

interface ResponsavelFormProps {
  responsavel?: User | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Omit<User, 'id' | 'createdAt'>) => Promise<void>;
  title: string;
}

export const ResponsavelForm: React.FC<ResponsavelFormProps> = ({
  responsavel,
  isOpen,
  onClose,
  onSave,
  title
}) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    crea: '',
    telefone: '',
    status: 'ativo' as 'ativo' | 'inativo' | 'pendente'
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (responsavel) {
      setFormData({
        name: responsavel.name || '',
        email: responsavel.email || '',
        crea: responsavel.crea || '',
        telefone: responsavel.telefone || '',
        status: responsavel.status || 'ativo'
      });
    } else {
      setFormData({
        name: '',
        email: '',
        crea: '',
        telefone: '',
        status: 'ativo'
      });
    }
    setErrors({});
  }, [responsavel, isOpen]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Nome é obrigatório';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Nome deve ter pelo menos 2 caracteres';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email é obrigatório';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email inválido';
    }

    if (!formData.crea.trim()) {
      newErrors.crea = 'CREA é obrigatório';
    } else if (formData.crea.trim().length < 3) {
      newErrors.crea = 'CREA deve ter pelo menos 3 caracteres';
    }

    if (!formData.telefone.trim()) {
      newErrors.telefone = 'Telefone é obrigatório';
    } else if (formData.telefone.trim().length < 10) {
      newErrors.telefone = 'Telefone deve ter pelo menos 10 dígitos';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      await onSave({
        name: formData.name.trim(),
        email: formData.email.trim(),
        crea: formData.crea.trim(),
        telefone: formData.telefone.trim(),
        status: formData.status,
        role: 'responsavel_tecnico'
      });
      onClose();
    } catch (error) {
      console.error('Erro ao salvar responsável:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <UserIcon className="w-5 h-5 text-blue-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              label="Nome Completo"
              name="nome"
              placeholder="Digite o nome completo"
              required
              error={errors.name}
              value={formData.name}
              onChange={(value) => handleInputChange('name', value)}
              icon={<UserIcon className="w-4 h-4" />}
            />

            <FormField
              label="Email"
              name="email"
              type="email"
              placeholder="Digite o email"
              required
              error={errors.email}
              value={formData.email}
              onChange={(value) => handleInputChange('email', value)}
              icon={<Mail className="w-4 h-4" />}
            />

            <FormField
              label="CREA"
              name="crea"
              placeholder="Digite o número do CREA"
              required
              error={errors.crea}
              value={formData.crea}
              onChange={(value) => handleInputChange('crea', value)}
              icon={<FileText className="w-4 h-4" />}
            />

            <FormField
              label="Telefone"
              name="telefone"
              placeholder="(65) 99999-9999"
              required
              error={errors.telefone}
              value={formData.telefone}
              onChange={(value) => handleInputChange('telefone', value)}
              icon={<Phone className="w-4 h-4" />}
            />
          </div>

          <FormField
            label="Status"
            name="status"
            required
          >
            <select
              value={formData.status}
              onChange={(e) => handleInputChange('status', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ativo">Ativo</option>
              <option value="inativo">Inativo</option>
              <option value="pendente">Pendente</option>
            </select>
          </FormField>

          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Salvando...</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Save className="w-4 h-4" />
                  <span>Salvar</span>
                </div>
              )}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
