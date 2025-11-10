import { User } from '../types';
import { mockUsers } from '../repositories';

export class ResponsavelTecnicoService {
  getAll(): User[] {
    return mockUsers.filter(user => user.role === 'responsavel_tecnico');
  }

  getById(id: string): User | undefined {
    return mockUsers.find(user => user.id === id && user.role === 'responsavel_tecnico');
  }

  create(userData: Omit<User, 'id' | 'createdAt'>): User {
    const newUser: User = {
      id: `rt_${Date.now()}`,
      ...userData,
      role: 'responsavel_tecnico',
      status: userData.status || 'ativo',
      createdAt: new Date()
    };

    mockUsers.push(newUser);
    return newUser;
  }

  update(id: string, userData: Partial<Omit<User, 'id' | 'createdAt'>>): User | null {
    const userIndex = mockUsers.findIndex(user => user.id === id && user.role === 'responsavel_tecnico');
    
    if (userIndex === -1) {
      return null;
    }

    mockUsers[userIndex] = {
      ...mockUsers[userIndex],
      ...userData
    };

    return mockUsers[userIndex];
  }

  delete(id: string): boolean {
    const userIndex = mockUsers.findIndex(user => user.id === id && user.role === 'responsavel_tecnico');
    
    if (userIndex === -1) {
      return false;
    }

    // Soft delete - apenas marca como inativo
    mockUsers[userIndex].status = 'inativo';
    return true;
  }

  getAtivos(): User[] {
    return mockUsers.filter(user => 
      user.role === 'responsavel_tecnico' && 
      user.status === 'ativo'
    );
  }

  validateUserData(userData: any): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!userData.name || userData.name.trim().length < 2) {
      errors.push('Nome deve ter pelo menos 2 caracteres');
    }

    if (!userData.email || !this.isValidEmail(userData.email)) {
      errors.push('Email inválido');
    }

    if (!userData.crea || userData.crea.trim().length < 3) {
      errors.push('CREA deve ter pelo menos 3 caracteres');
    }

    if (!userData.telefone || userData.telefone.trim().length < 10) {
      errors.push('Telefone deve ter pelo menos 10 dígitos');
    }

    // Verificar se email já existe
    const existingUser = mockUsers.find(user => 
      user.email === userData.email && 
      user.id !== userData.id
    );
    
    if (existingUser) {
      errors.push('Email já está em uso');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}
