import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider } from './contexts/AuthContext';
import { VistoriaProvider } from './contexts/VistoriaContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LayoutWrapper } from './components/organisms';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { CadastroEdificacaoPage } from './pages/CadastroEdificacaoPage';
import { VistoriaDetalhesPage } from './pages/VistoriaDetalhesPage';
import { ChecklistPage } from './pages/ChecklistPage';
import { ResponsaveisPage } from './pages/ResponsaveisPage';
import { VistoriasPage } from './pages/VistoriasPage';
import { RelatoriosPage } from './pages/RelatoriosPage';
import { PscipPage } from './pages/PscipPage';
import { GestaoLegislacoesPage } from './pages/GestaoLegislacoesPage';
import { ComplianceAuditPage } from './pages/ComplianceAuditPage';
import { UnidadesPage } from './pages/UnidadesPage';
import './index.css';
import './angular-material.css';

// Layout principal da aplicação
const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Versão e build podem vir de variáveis de ambiente ou configuração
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
      footerVersion={version}
      footerBuild={build}
      footerBuildDate={buildDate}
    >
      <div className="bg-white min-h-full">
        {children}
      </div>
    </LayoutWrapper>
  );
};

// Componente principal da aplicação
const App: React.FC = () => {
  return (
    <AuthProvider>
      <VistoriaProvider>
        <Router>
          <Routes>
            {/* Rota pública - Login */}
            <Route path="/login" element={<LoginPage />} />
            
            {/* Rotas protegidas */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <DashboardPage />
                  </AppLayout>
                </ProtectedRoute>
              }
          />

            <Route
              path="/vistorias"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <VistoriasPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/pscip"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <PscipPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/relatorios"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <RelatoriosPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/vistoria/nova"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <CadastroEdificacaoPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/vistoria/:id"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <VistoriaDetalhesPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/vistoria/:id/checklist"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ChecklistPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/responsaveis"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ResponsaveisPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/unidades"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <UnidadesPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/compliance/legislacoes"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <GestaoLegislacoesPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/compliance/auditoria"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ComplianceAuditPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            
            {/* Redirecionamento padrão */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            
            {/* Rota 404 */}
            <Route
              path="*"
              element={
                <div className="min-h-screen flex items-center justify-center">
                  <div className="text-center">
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
                    <p className="text-gray-600 mb-8">Página não encontrada</p>
                    <a
                      href="/dashboard"
                      className="btn btn-primary"
                    >
                      Voltar ao Dashboard
                    </a>
                  </div>
                </div>
              }
            />
          </Routes>
        </Router>
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
        />
      </VistoriaProvider>
    </AuthProvider>
  );
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
