import React from 'react';

interface AngularCardProps {
  children: React.ReactNode;
  className?: string;
  elevation?: 1 | 2 | 3 | 4 | 5;
  padding?: 'none' | 'small' | 'medium' | 'large';
}

export const AngularCard: React.FC<AngularCardProps> = ({
  children,
  className = '',
  elevation = 2,
  padding = 'medium'
}) => {
  const elevationClasses = {
    1: 'shadow-sm',
    2: 'shadow-md',
    3: 'shadow-lg',
    4: 'shadow-xl',
    5: 'shadow-2xl'
  };

  const paddingClasses = {
    none: '',
    small: 'p-3',
    medium: 'p-6',
    large: 'p-8'
  };

  return (
    <div
      className={`
        bg-white rounded-lg border border-gray-200
        mat-card mat-elevation-${elevation}
        ${paddingClasses[padding]}
        ${className}
      `}
    >
      {children}
    </div>
  );
};
