import React from 'react';
import type { FormFieldProps } from '../../types';
import { Input } from '../atoms';

export const FormField: React.FC<FormFieldProps> = ({
  children,
  ...inputProps
}) => {
  if (children) {
    return (
      <div className="space-y-1">
        {inputProps.label && (
          <label htmlFor={inputProps.name} className="label">
            {inputProps.label}
            {inputProps.required && <span className="text-error-500 ml-1">*</span>}
          </label>
        )}
        {children}
        {inputProps.hint && !inputProps.error && (
          <p className="text-xs text-gray-500">{inputProps.hint}</p>
        )}
        {inputProps.error && (
          <p className="text-sm text-error-600" role="alert">
            {inputProps.error}
          </p>
        )}
      </div>
    );
  }

  return <Input {...inputProps} />;
};
