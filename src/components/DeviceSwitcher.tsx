import { Monitor, Smartphone } from 'lucide-react';
import { useStore } from '../store';

export function DeviceSwitcher() {
  const { viewMode, setViewMode } = useStore();

  return (
    <div className="flex items-center gap-2 bg-[--bg-secondary] rounded-full p-1 border border-white/10">
      <button
        onClick={() => setViewMode('desktop')}
        className={`
          flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium
          transition-all duration-200
          ${viewMode === 'desktop' 
            ? 'bg-gradient-to-r from-[#06b6d4] to-[#8b5cf6] text-white' 
            : 'text-[--text-muted] hover:text-white'
          }
        `}
      >
        <Monitor size={16} />
        <span className="hidden sm:inline">Desktop</span>
      </button>
      <button
        onClick={() => setViewMode('mobile')}
        className={`
          flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium
          transition-all duration-200
          ${viewMode === 'mobile' 
            ? 'bg-gradient-to-r from-[#06b6d4] to-[#8b5cf6] text-white' 
            : 'text-[--text-muted] hover:text-white'
          }
        `}
      >
        <Smartphone size={16} />
        <span className="hidden sm:inline">Mobile</span>
      </button>
    </div>
  );
}
