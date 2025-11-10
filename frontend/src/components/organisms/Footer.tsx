import React from 'react';

interface FooterProps {
  version?: string;
  build?: string;
  buildDate?: string;
}

export const Footer: React.FC<FooterProps> = ({ 
  version = '1.0.0',
  build = '1.0.0',
  buildDate = new Date().toLocaleString('pt-BR')
}) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-800 text-gray-300 py-4">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="text-center text-xs">
          <p>
            ©{currentYear} Corpo de Bombeiros Militar do Estado de Mato Grosso{' '}
            <span className="mx-1">•</span>
            F{version} {build} {buildDate}
          </p>
        </div>
      </div>
    </footer>
  );
};

