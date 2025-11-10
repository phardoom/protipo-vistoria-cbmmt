import React from 'react';

interface AngularListProps {
  children: React.ReactNode;
  className?: string;
}

interface AngularListItemProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
}

export const AngularList: React.FC<AngularListProps> = ({
  children,
  className = ''
}) => {
  return (
    <div className={`bg-white rounded-lg border border-gray-200 overflow-hidden mat-elevation-1 ${className}`}>
      {children}
    </div>
  );
};

export const AngularListItem: React.FC<AngularListItemProps> = ({
  children,
  onClick,
  className = '',
  disabled = false
}) => {
  const baseClasses = 'px-4 py-3 border-b border-gray-100 last:border-b-0 transition-colors mat-list-item';
  const interactiveClasses = onClick && !disabled 
    ? 'hover:bg-gray-50 cursor-pointer' 
    : '';
  const disabledClasses = disabled ? 'opacity-50 cursor-not-allowed' : '';

  return (
    <div
      onClick={disabled ? undefined : onClick}
      className={`
        ${baseClasses}
        ${interactiveClasses}
        ${disabledClasses}
        ${className}
      `}
    >
      {children}
    </div>
  );
};
