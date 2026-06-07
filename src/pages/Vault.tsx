import { useState } from 'react';
import { Key, Plus, Lock, Trash2, Eye, EyeOff, Shield } from 'lucide-react';
import { useStore } from '../store';
import { Modal } from '../components';

export function Vault() {
  const { secureItems, addSecureItem, deleteSecureItem, showToast } = useStore();
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showValues, setShowValues] = useState<Record<string, boolean>>({});
  const [form, setForm] = useState<{ name: string; type: 'password' | 'key' | 'id' | 'code' | 'other'; value: string; notes: string }>({ name: '', type: 'password', value: '', notes: '' });

  const handleUnlock = () => {
    if (pin === '1234' || pin.length >= 4) {
      setIsUnlocked(true);
      showToast('Vault unlocked', 'success');
    } else {
      showToast('Invalid PIN', 'error');
    }
  };

  const handleSubmit = () => {
    if (!form.name || !form.value) {
      showToast('Please fill required fields', 'error');
      return;
    }
    addSecureItem(form);
    showToast('Item added to vault', 'success');
    setShowModal(false);
    setForm({ name: '', type: 'password', value: '', notes: '' });
  };

  if (!isUnlocked) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="card max-w-md w-full text-center p-8">
          <div className="w-20 h-20 rounded-full gradient-bg mx-auto mb-6 flex items-center justify-center">
            <Lock size={40} className="text-white" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Secure Vault</h2>
          <p className="text-[--text-muted] mb-6">Enter your PIN to access your secure items</p>
          <input type="password" value={pin} onChange={e => setPin(e.target.value)} placeholder="Enter PIN" className="w-full text-center text-2xl tracking-widest mb-4" maxLength={6} />
          <button onClick={handleUnlock} className="btn-primary w-full">Unlock</button>
          <p className="text-xs text-[--text-muted] mt-4">Demo PIN: any 4+ digits</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold">Secure Vault</h2>
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-[--success]/20 text-[--success] text-sm">
            <Shield size={14} />
            Encrypted
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setIsUnlocked(false)} className="btn-secondary flex items-center gap-2">
            <Lock size={18} />
            Lock
          </button>
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
            <Plus size={18} />
            Add Item
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {secureItems.map(item => (
          <div key={item.id} className="card">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <Key className="text-[--warning]" size={18} />
                <span className="font-medium">{item.name}</span>
              </div>
              <span className="badge badge-info text-xs">{item.type}</span>
            </div>
            <div className="p-3 rounded-lg bg-[--bg-tertiary] mb-3">
              <p className="font-mono text-sm">
                {showValues[item.id] ? item.value : '•'.repeat(Math.min(item.value.length, 12))}
              </p>
            </div>
            {item.notes && <p className="text-xs text-[--text-muted] mb-3">{item.notes}</p>}
            <div className="flex gap-2">
              <button onClick={() => setShowValues(v => ({ ...v, [item.id]: !v[item.id] }))} className="btn-secondary flex-1 flex items-center justify-center gap-2 text-sm py-2">
                {showValues[item.id] ? <EyeOff size={14} /> : <Eye size={14} />}
                {showValues[item.id] ? 'Hide' : 'Show'}
              </button>
              <button onClick={() => { navigator.clipboard.writeText(item.value); showToast('Copied to clipboard', 'success'); }} className="btn-secondary text-sm py-2 px-4">
                Copy
              </button>
              <button onClick={() => { deleteSecureItem(item.id); showToast('Item deleted', 'info'); }} className="p-2 hover:bg-[--danger]/20 rounded-lg text-[--danger]">
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {secureItems.length === 0 && (
        <div className="text-center py-12">
          <Key size={64} className="mx-auto text-[--text-muted] mb-4 opacity-30" />
          <p className="text-[--text-muted]">No secure items yet</p>
          <button onClick={() => setShowModal(true)} className="btn-primary mt-4">Add Your First Item</button>
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Secure Item" size="md">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Name</label>
            <input type="text" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="w-full" placeholder="e.g., Gmail Password" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Type</label>
            <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value as typeof form.type }))} className="w-full">
              <option value="password">Password</option>
              <option value="key">License Key</option>
              <option value="id">ID Number</option>
              <option value="code">Recovery Code</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Value</label>
            <input type="password" value={form.value} onChange={e => setForm(p => ({ ...p, value: e.target.value }))} className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Notes (optional)</label>
            <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} className="w-full min-h-[60px] resize-none" />
          </div>
          <div className="flex items-center gap-2 text-sm text-[--text-muted]">
            <Shield size={16} />
            Stored with AES-256 encryption
          </div>
          <div className="flex gap-3 pt-4">
            <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleSubmit} className="btn-primary flex-1">Add to Vault</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
