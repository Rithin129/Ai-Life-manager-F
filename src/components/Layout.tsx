import { useStore } from '../store';
import { Sidebar, SIDEBAR_WIDTH, SIDEBAR_COLLAPSED } from './Sidebar';
import { DeviceSwitcher } from './DeviceSwitcher';
import { Toast } from './Toast';
import { useState, useEffect } from 'react';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { activeSection } = useStore();
  const [sidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const sidebarWidth = sidebarCollapsed ? SIDEBAR_COLLAPSED : SIDEBAR_WIDTH;

  return (
    <div className="min-h-screen bg-[--bg-primary]">
      <Sidebar />
      
      <main 
        className={`
          min-h-screen transition-all duration-300 ease-out
          ${isMobile ? 'ml-0' : `ml-[${sidebarWidth}px]`}
        `}
        style={{ 
          marginLeft: isMobile ? 0 : sidebarWidth,
          transitionTimingFunction: 'ease-out'
        }}
      >
        <header className={`
          sticky top-0 z-30 backdrop-blur-xl bg-[--bg-primary]/80 border-b border-white/5
          ${isMobile ? 'pt-16' : ''}
        `}>
          <div className="px-6 lg:px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              {isMobile && <div className="w-10" />}
              <h2 className="text-xl lg:text-2xl font-bold capitalize tracking-tight">{activeSection}</h2>
            </div>
            <DeviceSwitcher />
          </div>
        </header>

        <div className={`px-4 lg:px-6 xl:px-8 pb-8 ${isMobile ? 'max-w-[100%]' : ''}`}>
          {children}
        </div>
      </main>

      <Toast />
    </div>
  );
}
