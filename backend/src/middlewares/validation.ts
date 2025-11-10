import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../types';

export class ValidationMiddleware {
  static validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  static validateCPF(cpf: string): boolean {
    // Remove caracteres não numéricos
    const cleanCPF = cpf.replace(/\D/g, '');
    
    // Verifica se tem 11 dígitos
    if (cleanCPF.length !== 11) return false;
    
    // Verifica se não são todos os dígitos iguais
    if (/^(\d)\1{10}$/.test(cleanCPF)) return false;
    
    // Validação básica do CPF (algoritmo)
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += parseInt(cleanCPF.charAt(i)) * (10 - i);
    }
    let remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(cleanCPF.charAt(9))) return false;
    
    sum = 0;
    for (let i = 0; i < 10; i++) {
      sum += parseInt(cleanCPF.charAt(i)) * (11 - i);
    }
    remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(cleanCPF.charAt(10))) return false;
    
    return true;
  }

  static validatePhone(phone: string): boolean {
    const phoneRegex = /^\(\d{2}\)\s\d{4,5}-\d{4}$/;
    return phoneRegex.test(phone);
  }

  static validateCEP(cep: string): boolean {
    const cepRegex = /^\d{5}-?\d{3}$/;
    return cepRegex.test(cep);
  }

  static validateCoordinates(lat: number, lng: number): boolean {
    return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
  }

  static validateLoginRequest(req: Request, res: Response, next: NextFunction): void {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        error: 'Dados obrigatórios não fornecidos',
        message: 'Email e senha são obrigatórios'
      } as ApiResponse<null>);
      return;
    }

    if (!ValidationMiddleware.validateEmail(email)) {
      res.status(400).json({
        success: false,
        error: 'Email inválido',
        message: 'Formato de email inválido'
      } as ApiResponse<null>);
      return;
    }

    if (password.length < 6) {
      res.status(400).json({
        success: false,
        error: 'Senha muito curta',
        message: 'A senha deve ter pelo menos 6 caracteres'
      } as ApiResponse<null>);
      return;
    }

    next();
  }

  static validateEdificacaoRequest(req: Request, res: Response, next: NextFunction): void {
    const { 
      endereco, 
      numero, 
      bairro, 
      cidade, 
      cep, 
      tipoOcupacao,
      proprietario,
      responsavelTecnico,
      coordenadas
    } = req.body;

    const errors: string[] = [];

    // Validações obrigatórias
    if (!endereco) errors.push('Endereço é obrigatório');
    if (!numero) errors.push('Número é obrigatório');
    if (!bairro) errors.push('Bairro é obrigatório');
    if (!cidade) errors.push('Cidade é obrigatória');
    if (!cep) errors.push('CEP é obrigatório');
    if (!tipoOcupacao) errors.push('Tipo de ocupação é obrigatório');

    // Validação do tipo de ocupação
    if (tipoOcupacao && !['comercial', 'industrial', 'residencial'].includes(tipoOcupacao)) {
      errors.push('Tipo de ocupação inválido');
    }

    // Validação do CEP
    if (cep && !ValidationMiddleware.validateCEP(cep)) {
      errors.push('CEP inválido');
    }

    // Validação do proprietário
    if (!proprietario?.nome) errors.push('Nome do proprietário é obrigatório');
    if (!proprietario?.cpf) errors.push('CPF do proprietário é obrigatório');
    if (proprietario?.cpf && !ValidationMiddleware.validateCPF(proprietario.cpf)) {
      errors.push('CPF do proprietário inválido');
    }

    // Validação do responsável técnico
    if (!responsavelTecnico?.nome) errors.push('Nome do responsável técnico é obrigatório');
    if (!responsavelTecnico?.crea) errors.push('CREA do responsável técnico é obrigatório');

    // Validação das coordenadas
    if (!coordenadas?.latitude || !coordenadas?.longitude) {
      errors.push('Coordenadas são obrigatórias');
    } else if (!ValidationMiddleware.validateCoordinates(coordenadas.latitude, coordenadas.longitude)) {
      errors.push('Coordenadas inválidas');
    }

    if (errors.length > 0) {
      res.status(400).json({
        success: false,
        error: 'Dados inválidos',
        message: errors.join(', ')
      } as ApiResponse<null>);
      return;
    }

    next();
  }

  static validateChecklistRequest(req: Request, res: Response, next: NextFunction): void {
    const { checklist } = req.body;

    if (!Array.isArray(checklist)) {
      res.status(400).json({
        success: false,
        error: 'Checklist inválido',
        message: 'O checklist deve ser um array'
      } as ApiResponse<null>);
      return;
    }

    const errors: string[] = [];

    for (const item of checklist) {
      if (!item.id) {
        errors.push('ID do item é obrigatório');
        continue;
      }

      if (!item.conformidade || !['sim', 'nao', 'na'].includes(item.conformidade)) {
        errors.push(`Conformidade inválida para item ${item.id}`);
      }
    }

    if (errors.length > 0) {
      res.status(400).json({
        success: false,
        error: 'Checklist inválido',
        message: errors.join(', ')
      } as ApiResponse<null>);
      return;
    }

    next();
  }

  static validatePscipVistoriaRequest(req: Request, res: Response, next: NextFunction): void {
    const { pscipId } = req.body;

    if (!pscipId || typeof pscipId !== 'string') {
      res.status(400).json({
        success: false,
        error: 'Processo PSCIP inválido',
        message: 'Informe um identificador de processo PSCIP válido'
      } as ApiResponse<null>);
      return;
    }

    next();
  }
}
