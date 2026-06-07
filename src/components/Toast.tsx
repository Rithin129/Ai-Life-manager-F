import { CheckCircle, XCircle, Info, X } from 'lucide-react';
import { useStore } from '../store';

export function Toast() {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  const icons = {
    success: <CheckCircle className="text-[--success]" size={20} />,
    error: <XCircle className="text-[--danger]" size={20} />,
    info: <Info className="text-[--info]" size={20} />,
  };

  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <div key={toast.id} className="toast">
          {icons[toast.type]}
          <span className="flex-1">{toast.message}</span>
          <button 
            onClick={() => dismissToast(toast.id)}
            className="p-1 hover:bg-white/10 rounded-lg"
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
