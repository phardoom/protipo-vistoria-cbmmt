import React, { useState } from 'react';
import { Download, FileText, Table } from 'lucide-react';
import { Button } from '../atoms/Button';
import { ExportFormat } from '../../types';

export interface ExportButtonProps {
  onExport: (format: ExportFormat) => void;
  isLoading?: boolean;
  disabled?: boolean;
}

export const ExportButton: React.FC<ExportButtonProps> = ({
  onExport,
  isLoading = false,
  disabled = false
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleExport = (format: ExportFormat) => {
    onExport(format);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled || isLoading}
        className="flex items-center"
      >
        <Download className="h-4 w-4 mr-2" />
        Exportar
        {isLoading && <span className="ml-2">...</span>}
      </Button>

      {isOpen && (
        <>
          {/* Overlay para fechar o dropdown */}
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setIsOpen(false)}
          />
          
          {/* Dropdown */}
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-20">
            <div className="py-1">
              <button
                onClick={() => handleExport('pdf')}
                disabled={disabled || isLoading}
                className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FileText className="h-4 w-4 mr-3 text-red-600" />
                Exportar PDF
              </button>
              <button
                onClick={() => handleExport('excel')}
                disabled={disabled || isLoading}
                className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Table className="h-4 w-4 mr-3 text-green-600" />
                Exportar Excel
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
