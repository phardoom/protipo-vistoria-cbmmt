import React from 'react';
import { ChevronDown } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'onChange'> {
  options?: SelectOption[];
  value?: string;
  onChange?: ((e: React.ChangeEvent<HTMLSelectElement>) => void) | ((value: string) => void);
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export const Select: React.FC<SelectProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Selecione...',
  disabled = false,
  className = '',
  children,
  ...rest
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (!onChange) return;
    
    // Suporta ambos os padrões:
    // 1. onChange(value: string) - usado no FilterBar
    // 2. onChange(e: React.ChangeEvent<HTMLSelectElement>) - usado no UnidadeForm
    
    // Tenta chamar como função que recebe string primeiro
    try {
      // Verifica se é uma função que espera string (padrão antigo)
      const fn = onChange as any;
      if (fn.length === 1) {
        // Pode ser ambos, então tenta string primeiro
        fn(e.target.value);
        return;
      }
    } catch {
      // Se falhar, continua para tentar com evento
    }
    
    // Chama com evento (padrão novo)
    (onChange as (e: React.ChangeEvent<HTMLSelectElement>) => void)(e);
  };

  return (
    <div className={`relative ${className}`}>
      <select
        value={value || ''}
        onChange={handleChange}
        disabled={disabled}
        className={`
          w-full px-3 py-2 pr-10 text-sm border border-gray-300 rounded-lg
          bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
          disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed
          appearance-none cursor-pointer
          ${disabled ? 'opacity-50' : ''}
        `}
        {...rest}
      >
        {placeholder && !children && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {children || (options?.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        )))}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
    </div>
  );
};
