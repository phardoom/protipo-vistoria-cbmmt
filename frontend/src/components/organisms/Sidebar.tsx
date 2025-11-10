import React from 'react';
import { CheckCircle2 } from 'lucide-react';

export interface SidebarItem {
  id: string;
  label: string;
  completed?: boolean;
  active?: boolean;
  subItems?: SidebarItem[];
}

interface SidebarProps {
  title?: string;
  items: SidebarItem[];
  currentStep?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  title = 'Navegação',
  items,
  currentStep 
}) => {
  return (
    <aside className="w-64 bg-gray-100 min-h-screen border-r border-gray-200">
      {/* Header da Sidebar */}
      <div className="bg-error-600 text-white px-4 py-3">
        <h2 className="text-sm font-semibold">{title}</h2>
      </div>

      {/* Conteúdo da Sidebar */}
      <div className="p-4 space-y-4">
        {items.map((item) => (
          <div key={item.id}>
            {/* Item Principal */}
            <div
              className={`flex items-center space-x-2 py-2 ${
                item.active
                  ? 'text-gray-900 font-semibold'
                  : item.completed
                  ? 'text-gray-700'
                  : 'text-gray-400'
              }`}
            >
              {item.completed && (
                <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
              )}
              <span className="text-sm">{item.label}</span>
            </div>

            {/* Sub-itens */}
            {item.subItems && item.subItems.length > 0 && (
              <div className="ml-6 mt-1 space-y-1">
                {item.subItems.map((subItem) => (
                  <div
                    key={subItem.id}
                    className={`py-1 text-xs ${
                      subItem.active
                        ? 'text-gray-700 font-medium'
                        : 'text-gray-400'
                    }`}
                  >
                    {subItem.label}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </aside>
  );
};

