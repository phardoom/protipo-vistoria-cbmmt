import React from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import { Sidebar, SidebarItem } from './Sidebar';

interface LayoutWrapperProps {
  children: React.ReactNode;
  showHeader?: boolean;
  showSidebar?: boolean;
  sidebarItems?: SidebarItem[];
  sidebarTitle?: string;
  currentStep?: string;
  footerVersion?: string;
  footerBuild?: string;
  footerBuildDate?: string;
}

export const LayoutWrapper: React.FC<LayoutWrapperProps> = ({
  children,
  showHeader = true,
  showSidebar = false,
  sidebarItems = [],
  sidebarTitle,
  currentStep,
  footerVersion,
  footerBuild,
  footerBuildDate,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Header */}
      {showHeader && <Header />}

      {/* Main Content Area */}
      <div className="flex flex-1">
        {/* Sidebar (se necessário) */}
        {showSidebar && sidebarItems.length > 0 && (
          <Sidebar
            title={sidebarTitle}
            items={sidebarItems}
            currentStep={currentStep}
          />
        )}

        {/* Content */}
        <main className={`flex-1 ${showSidebar ? '' : 'w-full'}`}>
          {children}
        </main>
      </div>

      {/* Footer */}
      <Footer
        version={footerVersion}
        build={footerBuild}
        buildDate={footerBuildDate}
      />
    </div>
  );
};

