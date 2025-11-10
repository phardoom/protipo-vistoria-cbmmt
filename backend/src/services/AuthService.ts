import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, LoginRequest, LoginResponse } from '../types';
import { UserRepository } from '../repositories';

export class AuthService {
  private userRepository: UserRepository;
  private readonly JWT_SECRET = process.env.JWT_SECRET || 'sistema-vistoria-cbmmt-secret-key';
  private readonly JWT_EXPIRES_IN = '24h';

  constructor() {
    this.userRepository = new UserRepository();
  }

  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const { email, password } = credentials;

    // Buscar usuário
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new Error('Credenciais inválidas');
    }

    // Verificar senha (simulado - em produção seria hash)
    const isValidPassword = await this.validatePassword(password, email);
    if (!isValidPassword) {
      throw new Error('Credenciais inválidas');
    }

    // Gerar token JWT
    const token = jwt.sign(
      { 
        userId: user.id, 
        email: user.email, 
        role: user.role 
      },
      this.JWT_SECRET,
      { expiresIn: this.JWT_EXPIRES_IN }
    );

    return {
      user,
      token
    };
  }

  async validateToken(token: string): Promise<User | null> {
    try {
      const decoded = jwt.verify(token, this.JWT_SECRET) as any;
      const user = await this.userRepository.findById(decoded.userId);
      return user;
    } catch (error) {
      return null;
    }
  }

  private async validatePassword(password: string, email: string): Promise<boolean> {
    // Simulação de validação de senha
    // Em produção, seria comparado com hash bcrypt
    const validCredentials = [
      { email: 'super_admin@vistoria.com', password: '123456' },
      { email: 'admin@vistoria.com', password: '123456' },
      { email: 'rt@vistoria.com', password: '123456' }
    ];

    return validCredentials.some(cred => 
      cred.email === email && cred.password === password
    );
  }

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }

  async comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }
}
