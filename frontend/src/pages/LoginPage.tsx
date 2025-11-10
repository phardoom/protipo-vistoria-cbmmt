import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthContext } from '../contexts/AuthContext';
import { Button, Input, Card } from '../components/atoms';
import { LayoutWrapper } from '../components/organisms';
import { Mail, Lock, AlertCircle } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoading } = useAuthContext();
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState<string | null>(null);

  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      await login(formData);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao fazer login');
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleDemoLogin = (type: 'admin' | 'rt' | 'super_admin') => {
    const credentials = type === 'admin' 
      ? { email: 'admin@vistoria.com', password: '123456' }
      : type === 'rt'
      ? { email: 'rt@vistoria.com', password: '123456' }
      : { email: 'super_admin@vistoria.com', password: '123456' };
    
    setFormData(credentials);
  };

  // Versão e build para o footer
  const version = import.meta.env.VITE_APP_VERSION || '1.0.0';
  const build = import.meta.env.VITE_APP_BUILD || '1.0.0';
  const buildDate = new Date().toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  return (
    <LayoutWrapper
      showHeader={true}
      footerVersion={version}
      footerBuild={build}
      footerBuildDate={buildDate}
    >
      <div className="min-h-full bg-white flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          {/* Logo e Título */}
          <div className="text-center">
            <div className="mx-auto h-20 w-20 bg-error-600 rounded-full flex items-center justify-center shadow-lg mb-4">
              <div className="h-16 w-16 bg-white rounded-full flex items-center justify-center">
                <div className="h-12 w-12 bg-error-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-xl">CB</span>
                </div>
              </div>
            </div>
            <h2 className="text-2xl font-bold text-gray-900">
              Sistema de Vistoria Digital
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Corpo de Bombeiros Militar de Mato Grosso
            </p>
          </div>

          {/* Form */}
          <Card>
            <div className="p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="bg-error-50 border border-error-200 rounded-md p-4">
                    <div className="flex">
                      <AlertCircle className="h-5 w-5 text-error-400 flex-shrink-0" />
                      <div className="ml-3">
                        <p className="text-sm text-error-800">{error}</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  <Input
                    label="Email"
                    name="email"
                    type="email"
                    placeholder="seu@email.com"
                    required
                    value={formData.email}
                    onChange={(value) => handleChange('email', value)}
                    disabled={isLoading}
                  />

                  <Input
                    label="Senha"
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    required
                    value={formData.password}
                    onChange={(value) => handleChange('password', value)}
                    disabled={isLoading}
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-error-600 hover:bg-error-700 text-white"
                  loading={isLoading}
                  disabled={isLoading}
                >
                  {isLoading ? 'Entrando...' : 'Entrar'}
                </Button>
              </form>

              {/* Demo Credentials */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <p className="text-sm text-gray-600 text-center mb-4">
                  Credenciais de demonstração:
                </p>
                <div className="space-y-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => handleDemoLogin('super_admin')}
                    disabled={isLoading}
                  >
                    <Mail className="h-4 w-4 mr-2" />
                    Login como Super Admin
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => handleDemoLogin('admin')}
                    disabled={isLoading}
                  >
                    <Mail className="h-4 w-4 mr-2" />
                    Login como Administrador
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => handleDemoLogin('rt')}
                    disabled={isLoading}
                  >
                    <Lock className="h-4 w-4 mr-2" />
                    Login como Responsável Técnico
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </LayoutWrapper>
  );
};
