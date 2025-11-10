import React from 'react';
import { ChevronRight, CheckCircle, Circle } from 'lucide-react';

export interface Step {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  current: boolean;
}

interface StepsNavigationProps {
  steps: Step[];
  onStepClick: (stepId: string) => void;
  className?: string;
}

export const StepsNavigation: React.FC<StepsNavigationProps> = ({
  steps,
  onStepClick,
  className = ''
}) => {
  return (
    <nav className={`bg-white border-b border-gray-200 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <button
                  onClick={() => onStepClick(step.id)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    step.current
                      ? 'bg-blue-100 text-blue-700 border border-blue-200'
                      : step.completed
                      ? 'bg-green-100 text-green-700 border border-green-200 hover:bg-green-200'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {step.completed ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : (
                    <Circle className="w-4 h-4" />
                  )}
                  <span className="hidden sm:block">{step.title}</span>
                </button>
                
                {index < steps.length - 1 && (
                  <ChevronRight className="w-4 h-4 text-gray-400 mx-2" />
                )}
              </div>
            ))}
          </div>
          
          <div className="text-sm text-gray-500">
            Etapa {steps.findIndex(s => s.current) + 1} de {steps.length}
          </div>
        </div>
      </div>
    </nav>
  );
};
