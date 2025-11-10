import { useAuthContext } from '../contexts/AuthContext';

export const useAdmin = () => {
  const { user } = useAuthContext();
  
  return {
    isAdmin: user?.role === 'admin' || user?.role === 'super_admin',
    isSuperAdmin: user?.role === 'super_admin',
    isResponsavelTecnico: user?.role === 'responsavel_tecnico',
    user
  };
};
