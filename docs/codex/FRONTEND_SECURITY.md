# Frontend - Security

## Visão Geral

O sistema de segurança do frontend é responsável por proteger a aplicação React contra vulnerabilidades e ataques. Ele implementa estratégias de segurança em camadas, validação de dados e proteção contra ataques comuns para garantir a integridade e confidencialidade da aplicação.

## Estratégias de Segurança

### 1. Autenticação e Autorização

**Responsabilidade:** Sistema de autenticação e autorização seguro.

**Implementação:**
```typescript
// src/security/auth.ts
export interface AuthConfig {
  tokenKey: string;
  refreshTokenKey: string;
  tokenExpiry: number;
  refreshTokenExpiry: number;
  secureStorage: boolean;
  httpOnly: boolean;
  sameSite: 'strict' | 'lax' | 'none';
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  permissions: string[];
  lastLogin: Date;
  isActive: boolean;
}

export class AuthManager {
  private static instance: AuthManager;
  private config: AuthConfig;
  private user: User | null = null;
  private token: string | null = null;
  private refreshToken: string | null = null;
  
  static getInstance(): AuthManager {
    if (!AuthManager.instance) {
      AuthManager.instance = new AuthManager();
    }
    return AuthManager.instance;
  }
  
  constructor() {
    this.config = {
      tokenKey: 'auth_token',
      refreshTokenKey: 'refresh_token',
      tokenExpiry: 15 * 60 * 1000, // 15 minutos
      refreshTokenExpiry: 7 * 24 * 60 * 60 * 1000, // 7 dias
      secureStorage: true,
      httpOnly: false,
      sameSite: 'strict',
    };
  }
  
  // Configurar autenticação
  setConfig(config: Partial<AuthConfig>) {
    this.config = { ...this.config, ...config };
  }
  
  // Fazer login
  async login(email: string, password: string): Promise<{ success: boolean; user?: User; error?: string }> {
    try {
      // Validar entrada
      if (!this.validateEmail(email)) {
        return { success: false, error: 'Email inválido' };
      }
      
      if (!this.validatePassword(password)) {
        return { success: false, error: 'Senha inválida' };
      }
      
      // Fazer requisição de login
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        return { success: false, error: error.message || 'Erro no login' };
      }
      
      const data = await response.json();
      
      // Armazenar tokens
      this.setToken(data.token);
      this.setRefreshToken(data.refreshToken);
      
      // Armazenar usuário
      this.user = data.user;
      
      // Armazenar no storage seguro
      this.storeUser(data.user);
      
      return { success: true, user: data.user };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'Erro de conexão' };
    }
  }
  
  // Fazer logout
  async logout(): Promise<void> {
    try {
      // Fazer requisição de logout
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
        },
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Limpar dados locais
      this.clearAuth();
    }
  }
  
  // Verificar se está autenticado
  isAuthenticated(): boolean {
    return !!this.token && !!this.user;
  }
  
  // Obter usuário atual
  getCurrentUser(): User | null {
    return this.user;
  }
  
  // Obter token
  getToken(): string | null {
    return this.token;
  }
  
  // Verificar permissão
  hasPermission(permission: string): boolean {
    if (!this.user) return false;
    return this.user.permissions.includes(permission);
  }
  
  // Verificar papel
  hasRole(role: string): boolean {
    if (!this.user) return false;
    return this.user.role === role;
  }
  
  // Renovar token
  async refreshAuthToken(): Promise<boolean> {
    try {
      if (!this.refreshToken) return false;
      
      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken: this.refreshToken }),
      });
      
      if (!response.ok) return false;
      
      const data = await response.json();
      
      this.setToken(data.token);
      this.setRefreshToken(data.refreshToken);
      
      return true;
    } catch (error) {
      console.error('Token refresh error:', error);
      return false;
    }
  }
  
  // Validar email
  private validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
  
  // Validar senha
  private validatePassword(password: string): boolean {
    // Pelo menos 8 caracteres, 1 maiúscula, 1 minúscula, 1 número
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
    return passwordRegex.test(password);
  }
  
  // Armazenar token
  private setToken(token: string) {
    this.token = token;
    this.storeToken(token);
  }
  
  // Armazenar refresh token
  private setRefreshToken(refreshToken: string) {
    this.refreshToken = refreshToken;
    this.storeRefreshToken(refreshToken);
  }
  
  // Armazenar token no storage
  private storeToken(token: string) {
    if (this.config.secureStorage) {
      // Usar sessionStorage para maior segurança
      sessionStorage.setItem(this.config.tokenKey, token);
    } else {
      localStorage.setItem(this.config.tokenKey, token);
    }
  }
  
  // Armazenar refresh token no storage
  private storeRefreshToken(refreshToken: string) {
    if (this.config.secureStorage) {
      localStorage.setItem(this.config.refreshTokenKey, refreshToken);
    } else {
      localStorage.setItem(this.config.refreshTokenKey, refreshToken);
    }
  }
  
  // Armazenar usuário
  private storeUser(user: User) {
    const userData = JSON.stringify(user);
    if (this.config.secureStorage) {
      sessionStorage.setItem('user_data', userData);
    } else {
      localStorage.setItem('user_data', userData);
    }
  }
  
  // Limpar autenticação
  private clearAuth() {
    this.user = null;
    this.token = null;
    this.refreshToken = null;
    
    // Limpar storage
    if (this.config.secureStorage) {
      sessionStorage.removeItem(this.config.tokenKey);
      sessionStorage.removeItem('user_data');
    } else {
      localStorage.removeItem(this.config.tokenKey);
      localStorage.removeItem('user_data');
    }
    
    localStorage.removeItem(this.config.refreshTokenKey);
  }
}
```

### 2. Validação de Dados

**Responsabilidade:** Sistema de validação de dados seguro.

**Implementação:**
```typescript
// src/security/validation.ts
export interface ValidationRule {
  field: string;
  type: 'string' | 'number' | 'email' | 'url' | 'date' | 'boolean' | 'array' | 'object';
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: RegExp;
  custom?: (value: any) => boolean | string;
  sanitize?: (value: any) => any;
}

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string[]>;
  sanitizedData: any;
}

export class DataValidator {
  private static instance: DataValidator;
  private rules: Map<string, ValidationRule[]>;
  
  static getInstance(): DataValidator {
    if (!DataValidator.instance) {
      DataValidator.instance = new DataValidator();
    }
    return DataValidator.instance;
  }
  
  constructor() {
    this.rules = new Map();
  }
  
  // Definir regras de validação
  setRules(schema: string, rules: ValidationRule[]) {
    this.rules.set(schema, rules);
  }
  
  // Validar dados
  validate(schema: string, data: any): ValidationResult {
    const rules = this.rules.get(schema);
    if (!rules) {
      return {
        isValid: true,
        errors: {},
        sanitizedData: data,
      };
    }
    
    const errors: Record<string, string[]> = {};
    const sanitizedData: any = {};
    
    rules.forEach(rule => {
      const value = data[rule.field];
      const fieldErrors: string[] = [];
      
      // Verificar se é obrigatório
      if (rule.required && (value === undefined || value === null || value === '')) {
        fieldErrors.push(`${rule.field} é obrigatório`);
      }
      
      // Se o campo não é obrigatório e está vazio, pular validações
      if (!rule.required && (value === undefined || value === null || value === '')) {
        sanitizedData[rule.field] = value;
        return;
      }
      
      // Validar tipo
      if (!this.validateType(value, rule.type)) {
        fieldErrors.push(`${rule.field} deve ser do tipo ${rule.type}`);
      }
      
      // Validar comprimento (para strings)
      if (rule.type === 'string' && typeof value === 'string') {
        if (rule.minLength && value.length < rule.minLength) {
          fieldErrors.push(`${rule.field} deve ter pelo menos ${rule.minLength} caracteres`);
        }
        if (rule.maxLength && value.length > rule.maxLength) {
          fieldErrors.push(`${rule.field} deve ter no máximo ${rule.maxLength} caracteres`);
        }
      }
      
      // Validar valor numérico
      if (rule.type === 'number' && typeof value === 'number') {
        if (rule.min !== undefined && value < rule.min) {
          fieldErrors.push(`${rule.field} deve ser maior ou igual a ${rule.min}`);
        }
        if (rule.max !== undefined && value > rule.max) {
          fieldErrors.push(`${rule.field} deve ser menor ou igual a ${rule.max}`);
        }
      }
      
      // Validar padrão
      if (rule.pattern && typeof value === 'string' && !rule.pattern.test(value)) {
        fieldErrors.push(`${rule.field} não atende ao padrão requerido`);
      }
      
      // Validação customizada
      if (rule.custom) {
        const customResult = rule.custom(value);
        if (customResult !== true) {
          fieldErrors.push(typeof customResult === 'string' ? customResult : `${rule.field} é inválido`);
        }
      }
      
      // Sanitizar dados
      if (rule.sanitize) {
        sanitizedData[rule.field] = rule.sanitize(value);
      } else {
        sanitizedData[rule.field] = value;
      }
      
      if (fieldErrors.length > 0) {
        errors[rule.field] = fieldErrors;
      }
    });
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors,
      sanitizedData,
    };
  }
  
  // Validar tipo
  private validateType(value: any, type: string): boolean {
    switch (type) {
      case 'string':
        return typeof value === 'string';
      case 'number':
        return typeof value === 'number' && !isNaN(value);
      case 'email':
        return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      case 'url':
        return typeof value === 'string' && /^https?:\/\/.+/.test(value);
      case 'date':
        return value instanceof Date || !isNaN(Date.parse(value));
      case 'boolean':
        return typeof value === 'boolean';
      case 'array':
        return Array.isArray(value);
      case 'object':
        return typeof value === 'object' && value !== null && !Array.isArray(value);
      default:
        return true;
    }
  }
  
  // Sanitizar string
  sanitizeString(value: string): string {
    return value
      .trim()
      .replace(/[<>]/g, '') // Remover tags HTML
      .replace(/javascript:/gi, '') // Remover javascript:
      .replace(/on\w+=/gi, ''); // Remover event handlers
  }
  
  // Sanitizar HTML
  sanitizeHTML(value: string): string {
    const div = document.createElement('div');
    div.textContent = value;
    return div.innerHTML;
  }
  
  // Sanitizar URL
  sanitizeURL(value: string): string {
    try {
      const url = new URL(value);
      return url.toString();
    } catch {
      return '';
    }
  }
  
  // Sanitizar número
  sanitizeNumber(value: any): number {
    const num = Number(value);
    return isNaN(num) ? 0 : num;
  }
  
  // Sanitizar email
  sanitizeEmail(value: string): string {
    return value.toLowerCase().trim();
  }
}
```

### 3. Proteção contra Ataques

**Responsabilidade:** Sistema de proteção contra ataques comuns.

**Implementação:**
```typescript
// src/security/attackProtection.ts
export interface SecurityConfig {
  enableCSP: boolean;
  enableXSSProtection: boolean;
  enableCSRFProtection: boolean;
  enableClickjackingProtection: boolean;
  enableMimeSniffingProtection: boolean;
  enableReferrerPolicy: boolean;
  enableHSTS: boolean;
  maxRequestSize: number;
  rateLimitWindow: number;
  rateLimitMaxRequests: number;
}

export interface RateLimitInfo {
  count: number;
  resetTime: number;
  blocked: boolean;
}

export class AttackProtection {
  private static instance: AttackProtection;
  private config: SecurityConfig;
  private rateLimitMap: Map<string, RateLimitInfo>;
  private blockedIPs: Set<string>;
  
  static getInstance(): AttackProtection {
    if (!AttackProtection.instance) {
      AttackProtection.instance = new AttackProtection();
    }
    return AttackProtection.instance;
  }
  
  constructor() {
    this.config = {
      enableCSP: true,
      enableXSSProtection: true,
      enableCSRFProtection: true,
      enableClickjackingProtection: true,
      enableMimeSniffingProtection: true,
      enableReferrerPolicy: true,
      enableHSTS: true,
      maxRequestSize: 10 * 1024 * 1024, // 10MB
      rateLimitWindow: 15 * 60 * 1000, // 15 minutos
      rateLimitMaxRequests: 100,
    };
    
    this.rateLimitMap = new Map();
    this.blockedIPs = new Set();
  }
  
  // Configurar segurança
  setConfig(config: Partial<SecurityConfig>) {
    this.config = { ...this.config, ...config };
  }
  
  // Aplicar headers de segurança
  applySecurityHeaders() {
    if (this.config.enableCSP) {
      this.setCSPHeader();
    }
    
    if (this.config.enableXSSProtection) {
      this.setXSSProtectionHeader();
    }
    
    if (this.config.enableClickjackingProtection) {
      this.setClickjackingProtectionHeader();
    }
    
    if (this.config.enableMimeSniffingProtection) {
      this.setMimeSniffingProtectionHeader();
    }
    
    if (this.config.enableReferrerPolicy) {
      this.setReferrerPolicyHeader();
    }
    
    if (this.config.enableHSTS) {
      this.setHSTSHeader();
    }
  }
  
  // Configurar Content Security Policy
  private setCSPHeader() {
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https:",
      "font-src 'self'",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; ');
    
    // Aplicar CSP via meta tag
    const meta = document.createElement('meta');
    meta.setAttribute('http-equiv', 'Content-Security-Policy');
    meta.setAttribute('content', csp);
    document.head.appendChild(meta);
  }
  
  // Configurar proteção XSS
  private setXSSProtectionHeader() {
    const meta = document.createElement('meta');
    meta.setAttribute('http-equiv', 'X-XSS-Protection');
    meta.setAttribute('content', '1; mode=block');
    document.head.appendChild(meta);
  }
  
  // Configurar proteção contra clickjacking
  private setClickjackingProtectionHeader() {
    const meta = document.createElement('meta');
    meta.setAttribute('http-equiv', 'X-Frame-Options');
    meta.setAttribute('content', 'DENY');
    document.head.appendChild(meta);
  }
  
  // Configurar proteção contra MIME sniffing
  private setMimeSniffingProtectionHeader() {
    const meta = document.createElement('meta');
    meta.setAttribute('http-equiv', 'X-Content-Type-Options');
    meta.setAttribute('content', 'nosniff');
    document.head.appendChild(meta);
  }
  
  // Configurar política de referrer
  private setReferrerPolicyHeader() {
    const meta = document.createElement('meta');
    meta.setAttribute('name', 'referrer');
    meta.setAttribute('content', 'strict-origin-when-cross-origin');
    document.head.appendChild(meta);
  }
  
  // Configurar HSTS
  private setHSTSHeader() {
    const meta = document.createElement('meta');
    meta.setAttribute('http-equiv', 'Strict-Transport-Security');
    meta.setAttribute('content', 'max-age=31536000; includeSubDomains');
    document.head.appendChild(meta);
  }
  
  // Verificar rate limit
  checkRateLimit(identifier: string): boolean {
    const now = Date.now();
    const rateLimitInfo = this.rateLimitMap.get(identifier);
    
    if (!rateLimitInfo) {
      this.rateLimitMap.set(identifier, {
        count: 1,
        resetTime: now + this.config.rateLimitWindow,
        blocked: false,
      });
      return true;
    }
    
    // Resetar contador se a janela expirou
    if (now > rateLimitInfo.resetTime) {
      rateLimitInfo.count = 1;
      rateLimitInfo.resetTime = now + this.config.rateLimitWindow;
      rateLimitInfo.blocked = false;
      return true;
    }
    
    // Incrementar contador
    rateLimitInfo.count++;
    
    // Verificar se excedeu o limite
    if (rateLimitInfo.count > this.config.rateLimitMaxRequests) {
      rateLimitInfo.blocked = true;
      this.blockedIPs.add(identifier);
      return false;
    }
    
    return true;
  }
  
  // Verificar se está bloqueado
  isBlocked(identifier: string): boolean {
    return this.blockedIPs.has(identifier);
  }
  
  // Desbloquear
  unblock(identifier: string) {
    this.blockedIPs.delete(identifier);
    this.rateLimitMap.delete(identifier);
  }
  
  // Verificar tamanho da requisição
  checkRequestSize(size: number): boolean {
    return size <= this.config.maxRequestSize;
  }
  
  // Detectar tentativa de XSS
  detectXSS(input: string): boolean {
    const xssPatterns = [
      /<script[^>]*>.*?<\/script>/gi,
      /javascript:/gi,
      /on\w+\s*=/gi,
      /<iframe[^>]*>.*?<\/iframe>/gi,
      /<object[^>]*>.*?<\/object>/gi,
      /<embed[^>]*>.*?<\/embed>/gi,
      /<link[^>]*>.*?<\/link>/gi,
      /<meta[^>]*>.*?<\/meta>/gi,
    ];
    
    return xssPatterns.some(pattern => pattern.test(input));
  }
  
  // Detectar tentativa de SQL injection
  detectSQLInjection(input: string): boolean {
    const sqlPatterns = [
      /('|(\\')|(;)|(\-\-)|(\|)|(\*)|(%)|(union)|(select)|(insert)|(update)|(delete)|(drop)|(create)|(alter)|(exec)|(execute))/gi,
    ];
    
    return sqlPatterns.some(pattern => pattern.test(input));
  }
  
  // Detectar tentativa de CSRF
  detectCSRF(token: string, expectedToken: string): boolean {
    return token === expectedToken;
  }
  
  // Gerar token CSRF
  generateCSRFToken(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }
  
  // Validar token CSRF
  validateCSRFToken(token: string, expectedToken: string): boolean {
    return token === expectedToken;
  }
  
  // Sanitizar entrada
  sanitizeInput(input: string): string {
    return input
      .replace(/[<>]/g, '') // Remover tags HTML
      .replace(/javascript:/gi, '') // Remover javascript:
      .replace(/on\w+=/gi, '') // Remover event handlers
      .replace(/['"]/g, '') // Remover aspas
      .replace(/[;]/g, '') // Remover ponto e vírgula
      .replace(/[|]/g, '') // Remover pipe
      .replace(/[*]/g, '') // Remover asterisco
      .replace(/[%]/g, '') // Remover porcentagem
      .trim();
  }
  
  // Obter estatísticas de segurança
  getSecurityStats(): {
    blockedIPs: number;
    rateLimitEntries: number;
    totalRequests: number;
    blockedRequests: number;
  } {
    let totalRequests = 0;
    let blockedRequests = 0;
    
    this.rateLimitMap.forEach(info => {
      totalRequests += info.count;
      if (info.blocked) {
        blockedRequests++;
      }
    });
    
    return {
      blockedIPs: this.blockedIPs.size,
      rateLimitEntries: this.rateLimitMap.size,
      totalRequests,
      blockedRequests,
    };
  }
}
```

## Componentes de Segurança

### 1. Componente de Segurança

**Responsabilidade:** Componente principal de segurança.

**Implementação:**
```typescript
// src/components/security/SecurityProvider.tsx
import React, { createContext, useContext, useEffect, ReactNode } from 'react';
import { AuthManager } from '../../security/auth';
import { DataValidator } from '../../security/validation';
import { AttackProtection } from '../../security/attackProtection';

interface SecurityContextType {
  auth: AuthManager;
  validator: DataValidator;
  protection: AttackProtection;
  isSecure: boolean;
  enableSecurity: () => void;
  disableSecurity: () => void;
}

const SecurityContext = createContext<SecurityContextType | null>(null);

interface SecurityProviderProps {
  children: ReactNode;
  config?: {
    enableAuth?: boolean;
    enableValidation?: boolean;
    enableProtection?: boolean;
    securityHeaders?: boolean;
  };
}

export const SecurityProvider: React.FC<SecurityProviderProps> = ({ 
  children, 
  config = {} 
}) => {
  const [isSecure, setIsSecure] = useState(false);
  
  const auth = AuthManager.getInstance();
  const validator = DataValidator.getInstance();
  const protection = AttackProtection.getInstance();
  
  useEffect(() => {
    if (config.enableAuth) {
      // Configurar autenticação
      auth.setConfig({
        secureStorage: true,
        httpOnly: false,
        sameSite: 'strict',
      });
    }
    
    if (config.enableValidation) {
      // Configurar validação
      validator.setRules('user', [
        {
          field: 'email',
          type: 'email',
          required: true,
          sanitize: validator.sanitizeEmail,
        },
        {
          field: 'password',
          type: 'string',
          required: true,
          minLength: 8,
          pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/,
        },
        {
          field: 'name',
          type: 'string',
          required: true,
          minLength: 2,
          maxLength: 100,
          sanitize: validator.sanitizeString,
        },
      ]);
    }
    
    if (config.enableProtection) {
      // Configurar proteção
      protection.setConfig({
        enableCSP: true,
        enableXSSProtection: true,
        enableCSRFProtection: true,
        enableClickjackingProtection: true,
        enableMimeSniffingProtection: true,
        enableReferrerPolicy: true,
        enableHSTS: true,
        maxRequestSize: 10 * 1024 * 1024, // 10MB
        rateLimitWindow: 15 * 60 * 1000, // 15 minutos
        rateLimitMaxRequests: 100,
      });
    }
    
    if (config.securityHeaders) {
      // Aplicar headers de segurança
      protection.applySecurityHeaders();
    }
    
    setIsSecure(true);
  }, [config, auth, validator, protection]);
  
  const enableSecurity = () => {
    setIsSecure(true);
    protection.applySecurityHeaders();
  };
  
  const disableSecurity = () => {
    setIsSecure(false);
  };
  
  return (
    <SecurityContext.Provider value={{
      auth,
      validator,
      protection,
      isSecure,
      enableSecurity,
      disableSecurity,
    }}>
      {children}
    </SecurityContext.Provider>
  );
};

export const useSecurity = () => {
  const context = useContext(SecurityContext);
  if (!context) {
    throw new Error('useSecurity must be used within SecurityProvider');
  }
  return context;
};
```

### 2. Hook de Segurança

**Responsabilidade:** Hook para gerenciar segurança.

**Implementação:**
```typescript
// src/hooks/useSecurity.ts
import { useCallback } from 'react';
import { useSecurity } from '../components/security/SecurityProvider';

export const useSecurity = () => {
  const { auth, validator, protection, isSecure } = useSecurity();
  
  // Fazer login
  const login = useCallback(async (email: string, password: string) => {
    return await auth.login(email, password);
  }, [auth]);
  
  // Fazer logout
  const logout = useCallback(async () => {
    await auth.logout();
  }, [auth]);
  
  // Verificar autenticação
  const isAuthenticated = useCallback(() => {
    return auth.isAuthenticated();
  }, [auth]);
  
  // Obter usuário atual
  const getCurrentUser = useCallback(() => {
    return auth.getCurrentUser();
  }, [auth]);
  
  // Verificar permissão
  const hasPermission = useCallback((permission: string) => {
    return auth.hasPermission(permission);
  }, [auth]);
  
  // Verificar papel
  const hasRole = useCallback((role: string) => {
    return auth.hasRole(role);
  }, [auth]);
  
  // Validar dados
  const validateData = useCallback((schema: string, data: any) => {
    return validator.validate(schema, data);
  }, [validator]);
  
  // Sanitizar entrada
  const sanitizeInput = useCallback((input: string) => {
    return protection.sanitizeInput(input);
  }, [protection]);
  
  // Detectar XSS
  const detectXSS = useCallback((input: string) => {
    return protection.detectXSS(input);
  }, [protection]);
  
  // Detectar SQL injection
  const detectSQLInjection = useCallback((input: string) => {
    return protection.detectSQLInjection(input);
  }, [protection]);
  
  // Verificar rate limit
  const checkRateLimit = useCallback((identifier: string) => {
    return protection.checkRateLimit(identifier);
  }, [protection]);
  
  // Gerar token CSRF
  const generateCSRFToken = useCallback(() => {
    return protection.generateCSRFToken();
  }, [protection]);
  
  // Validar token CSRF
  const validateCSRFToken = useCallback((token: string, expectedToken: string) => {
    return protection.validateCSRFToken(token, expectedToken);
  }, [protection]);
  
  // Obter estatísticas de segurança
  const getSecurityStats = useCallback(() => {
    return protection.getSecurityStats();
  }, [protection]);
  
  return {
    isSecure,
    login,
    logout,
    isAuthenticated,
    getCurrentUser,
    hasPermission,
    hasRole,
    validateData,
    sanitizeInput,
    detectXSS,
    detectSQLInjection,
    checkRateLimit,
    generateCSRFToken,
    validateCSRFToken,
    getSecurityStats,
  };
};
```

## Configuração de Segurança

### 1. Configuração Inicial

**Responsabilidade:** Configuração inicial do sistema de segurança.

**Implementação:**
```typescript
// src/security/index.ts
import { AuthManager } from './auth';
import { DataValidator } from './validation';
import { AttackProtection } from './attackProtection';

export const initSecurity = (config: {
  enableAuth?: boolean;
  enableValidation?: boolean;
  enableProtection?: boolean;
  securityHeaders?: boolean;
}) => {
  const auth = AuthManager.getInstance();
  const validator = DataValidator.getInstance();
  const protection = AttackProtection.getInstance();
  
  // Configurar autenticação
  if (config.enableAuth) {
    auth.setConfig({
      secureStorage: true,
      httpOnly: false,
      sameSite: 'strict',
    });
  }
  
  // Configurar validação
  if (config.enableValidation) {
    validator.setRules('user', [
      {
        field: 'email',
        type: 'email',
        required: true,
        sanitize: validator.sanitizeEmail,
      },
      {
        field: 'password',
        type: 'string',
        required: true,
        minLength: 8,
        pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/,
      },
      {
        field: 'name',
        type: 'string',
        required: true,
        minLength: 2,
        maxLength: 100,
        sanitize: validator.sanitizeString,
      },
    ]);
  }
  
  // Configurar proteção
  if (config.enableProtection) {
    protection.setConfig({
      enableCSP: true,
      enableXSSProtection: true,
      enableCSRFProtection: true,
      enableClickjackingProtection: true,
      enableMimeSniffingProtection: true,
      enableReferrerPolicy: true,
      enableHSTS: true,
      maxRequestSize: 10 * 1024 * 1024, // 10MB
      rateLimitWindow: 15 * 60 * 1000, // 15 minutos
      rateLimitMaxRequests: 100,
    });
  }
  
  // Aplicar headers de segurança
  if (config.securityHeaders) {
    protection.applySecurityHeaders();
  }
  
  return {
    auth,
    validator,
    protection,
  };
};

export { AuthManager, DataValidator, AttackProtection };
```

## Troubleshooting

### 1. Problemas Comuns

**Autenticação falha:**
- Verificar configuração
- Verificar tokens
- Verificar permissões

**Validação não funciona:**
- Verificar regras
- Verificar dados
- Verificar sanitização

**Proteção não ativa:**
- Verificar headers
- Verificar configuração
- Verificar navegador

### 2. Soluções

**Debug de Segurança:**
```typescript
// Debug de segurança
const debugSecurity = () => {
  const auth = AuthManager.getInstance();
  const validator = DataValidator.getInstance();
  const protection = AttackProtection.getInstance();
  
  console.log('Auth Status:', auth.isAuthenticated());
  console.log('Current User:', auth.getCurrentUser());
  console.log('Security Stats:', protection.getSecurityStats());
};
```

## Próximos Passos

### 1. Melhorias Planejadas
- Implementação de autenticação biométrica
- Adição de criptografia de ponta a ponta
- Implementação de auditoria de segurança
- Otimização de performance

### 2. Novas Funcionalidades
- Segurança para PWA
- Segurança para mobile
- Segurança para desktop
- Análise de segurança

### 3. Integração
- Integração com sistemas de autenticação
- Integração com ferramentas de segurança
- Integração com sistemas de monitoramento
- Integração com sistemas de auditoria