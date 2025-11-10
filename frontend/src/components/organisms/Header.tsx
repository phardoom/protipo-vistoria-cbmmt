import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../contexts/AuthContext';
import { useAdmin } from '../../hooks/useAdmin';
import { Shield, LogOut, User as UserIcon, Menu, Users, BarChart3, Home, FileText, Building2 } from 'lucide-react';

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthContext();
  const { isAdmin } = useAdmin();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleLogoClick = () => {
    navigate('/dashboard');
  };

  return (
    <header className="bg-error-600 text-white shadow-md">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <button
              onClick={handleLogoClick}
              className="flex items-center space-x-3 hover:opacity-90 transition-opacity"
            >
              <div className="h-10 w-10 bg-white rounded-full flex items-center justify-center shadow-md">
                <Shield className="h-6 w-6 text-error-600" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-lg font-bold text-white">
                  SST/BM
                </h1>
              </div>
            </button>
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <button
              onClick={() => navigate('/dashboard')}
              className="text-white hover:text-gray-200 px-3 py-2 text-sm font-medium transition-colors flex items-center space-x-1"
            >
              <Home className="w-4 h-4" />
              <span>Home</span>
            </button>
            
            {isAdmin ? (
              <>
                <button
                  onClick={() => navigate('/responsaveis')}
                  className="text-white hover:text-gray-200 px-3 py-2 text-sm font-medium transition-colors flex items-center space-x-1"
                >
                  <Users className="w-4 h-4" />
                  <span>Responsáveis</span>
                </button>
                <button
                  onClick={() => navigate('/unidades')}
                  className="text-white hover:text-gray-200 px-3 py-2 text-sm font-medium transition-colors flex items-center space-x-1"
                >
                  <Building2 className="w-4 h-4" />
                  <span>Unidades</span>
                </button>
                <button
                  onClick={() => navigate('/relatorios')}
                  className="text-white hover:text-gray-200 px-3 py-2 text-sm font-medium transition-colors flex items-center space-x-1"
                >
                  <BarChart3 className="w-4 h-4" />
                  <span>Relatórios</span>
                </button>
              </>
            ) : (
              <button
                onClick={() => navigate('/vistorias')}
                className="text-white hover:text-gray-200 px-3 py-2 text-sm font-medium transition-colors flex items-center space-x-1"
              >
                <FileText className="w-4 h-4" />
                <span>Minhas Vistorias</span>
              </button>
            )}
          </nav>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            {/* User Info */}
            <div className="hidden sm:flex items-center space-x-2 text-sm text-white">
              <UserIcon className="h-4 w-4" />
              <span className="font-medium">{user?.name?.toUpperCase()}</span>
            </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="flex items-center space-x-1 text-white hover:text-gray-200 px-3 py-2 text-sm font-medium transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sair</span>
            </button>

            {/* Mobile Menu Button */}
            <button className="md:hidden p-2 rounded-md text-white hover:bg-error-700">
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
