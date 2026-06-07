import { 
  LayoutDashboard, 
  Bell, 
  Heart, 
  Briefcase, 
  Receipt, 
  Car, 
  CreditCard, 
  Plane, 
  StickyNote, 
  Key, 
  Puzzle, 
  Bot, 
  Sun, 
  Menu, 
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useStore } from '../store';
import { useState, useEffect } from 'react';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'reminders', label: 'Reminders', icon: Bell },
  { id: 'routines', label: 'Daily Routines', icon: Sun },
  { id: 'professional', label: 'Professional', icon: Briefcase },
  { id: 'health', label: 'Health', icon: Heart },
  { id: 'bills', label: 'Bills', icon: Receipt },
  { id: 'cars', label: 'Cars', icon: Car },
  { id: 'subscriptions', label: 'Subscriptions', icon: CreditCard },
  { id: 'travel', label: 'Travel', icon: Plane },
  { id: 'notes', label: 'Notes', icon: StickyNote },
  { id: 'vault', label: 'Secure Vault', icon: Key },
  { id: 'games', label: 'Mind Games', icon: Puzzle },
  { id: 'ai', label: 'AI Assistant', icon: Bot },
];

const SIDEBAR_WIDTH = 260;
const SIDEBAR_COLLAPSED = 72;

export function Sidebar() {
  const { activeSection, setActiveSection } = useStore();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <>
      {/* Mobile Menu Button */}
      {isMobile && !mobileOpen && (
        <button
          onClick={() => setMobileOpen(true)}
          className="fixed top-4 left-4 z-[60] p-3 rounded-xl bg-[--bg-secondary]/95 backdrop-blur-xl border border-white/10 shadow-lg"
        >
          <Menu size={22} />
        </button>
      )}

      {/* Mobile Overlay */}
      {isMobile && mobileOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[55]"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed left-0 top-0 h-full glass-strong z-[60]
          transition-all duration-300 ease-out flex flex-col
          ${isMobile 
            ? `w-[280px] ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`
            : collapsed 
              ? `w-[${SIDEBAR_COLLAPSED}px] hover:w-[${SIDEBAR_WIDTH}px]` : `w-[${SIDEBAR_WIDTH}px]`
          }
          group/sidebar
        `}
        style={{ 
          width: isMobile ? undefined : (collapsed ? SIDEBAR_COLLAPSED : SIDEBAR_WIDTH)
        }}
      >
        {/* Logo & Header */}
        <div className="p-4 border-b border-white/10 flex items-center gap-3 min-h-[72px]">
          <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center flex-shrink-0 shadow-lg shadow-cyan-500/20">
            <span className="text-white font-bold text-lg">L</span>
          </div>
          <div className={`overflow-hidden transition-all duration-300 ${collapsed && !isMobile ? 'opacity-0 w-0' : 'opacity-100'}`}>
            <h1 className="font-bold text-lg gradient-text whitespace-nowrap">LifeOS</h1>
            <p className="text-xs text-[--text-muted]">AI Life Manager</p>
          </div>
          {isMobile && (
            <button 
              onClick={() => setMobileOpen(false)} 
              className="ml-auto p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 scrollbar-thin">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveSection(item.id);
                  if (isMobile) setMobileOpen(false);
                }}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1
                  transition-all duration-200 group relative
                  ${isActive 
                    ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-white' 
                    : 'text-[--text-secondary] hover:bg-white/5 hover:text-white'
                  }
                `}
                title={collapsed && !isMobile ? item.label : undefined}
              >
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full gradient-bg" />
                )}
                <Icon size={20} className={`flex-shrink-0 ${isActive ? 'text-cyan-400' : ''}`} />
                <span className={`font-medium whitespace-nowrap transition-all duration-300 ${collapsed && !isMobile ? 'opacity-0 w-0' : 'opacity-100'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Collapse Toggle (Desktop only) */}
        {!isMobile && (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="absolute -right-3 top-[84px] w-6 h-6 rounded-full bg-[--bg-secondary] border border-white/10 flex items-center justify-center hover:bg-[--accent-cyan]/20 transition-colors z-10 shadow-lg"
          >
            {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        )}

        {/* User Profile */}
        <div className="p-4 border-t border-white/10">
          <div className={`flex items-center gap-3 px-3 py-3 rounded-xl bg-white/5 transition-all duration-300 ${collapsed && !isMobile ? 'justify-center' : ''}`}>
            <div className="w-10 h-10 rounded-full gradient-bg flex items-center justify-center flex-shrink-0 shadow-lg shadow-purple-500/20">
              <span className="text-white font-semibold text-sm">AJ</span>
            </div>
            <div className={`overflow-hidden transition-all duration-300 ${collapsed && !isMobile ? 'opacity-0 w-0' : ''}`}>
              <p className="font-medium text-sm whitespace-nowrap">Alex Johnson</p>
              <p className="text-xs text-[--accent-cyan]">Premium Plan</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

export { SIDEBAR_WIDTH, SIDEBAR_COLLAPSED };
