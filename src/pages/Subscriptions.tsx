import { useState, useMemo } from 'react';
import { CreditCard, Plus, Calendar, Trash2, Edit2, AlertCircle, ExternalLink } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { useStore } from '../store';
import { Modal } from '../components';

const CHART_COLORS = ['#06b6d4', '#8b5cf6', '#22c55e', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6', '#f97316'];

type BillingCycle = 'monthly' | 'yearly' | 'weekly';

export function Subscriptions() {
  const { subscriptions, addSubscription, updateSubscription, deleteSubscription, showToast } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);

  const [form, setForm] = useState<{ name: string; amount: number; billingCycle: BillingCycle; nextRenewal: string; category: string; website: string; active: boolean }>({ name: '', amount: 0, billingCycle: 'monthly', nextRenewal: '', category: 'Entertainment', website: '', active: true });

  const categories = ['Entertainment', 'Productivity', 'Health & Fitness', 'News & Media', 'Cloud Storage', 'Music', 'Gaming', 'Other'];

  const monthlyTotal = subscriptions.filter(s => s.active).reduce((sum, s) => sum + (s.billingCycle === 'monthly' ? s.amount : s.billingCycle === 'yearly' ? s.amount / 12 : s.amount / 4), 0);
  const yearlyTotal = monthlyTotal * 12;

  const categoryData = categories.map(cat => ({
    name: cat,
    value: subscriptions.filter(s => s.category === cat && s.active).reduce((sum, s) => sum + (s.billingCycle === 'monthly' ? s.amount : s.billingCycle === 'yearly' ? s.amount / 12 : s.amount / 4), 0),
  })).filter(d => d.value > 0);

  const handleSubmit = () => {
    if (!form.name || !form.amount || !form.nextRenewal) {
      showToast('Please fill required fields', 'error');
      return;
    }
    if (editing) {
      updateSubscription(editing, form);
      showToast('Subscription updated!', 'success');
    } else {
      addSubscription(form);
      showToast('Subscription added!', 'success');
    }
    setShowModal(false);
    setForm({ name: '', amount: 0, billingCycle: 'monthly', nextRenewal: '', category: 'Entertainment', website: '', active: true });
    setEditing(null);
  };

  const upcomingRenewals = useMemo(() => {
    const weekFromNow = new Date();
    weekFromNow.setDate(weekFromNow.getDate() + 7);
    return subscriptions
      .filter(s => s.active && new Date(s.nextRenewal) <= weekFromNow)
      .sort((a, b) => new Date(a.nextRenewal).getTime() - new Date(b.nextRenewal).getTime());
  }, [subscriptions]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Subscriptions</h2>
        <button onClick={() => { setEditing(null); setForm({ name: '', amount: 0, billingCycle: 'monthly', nextRenewal: '', category: 'Entertainment', website: '', active: true }); setShowModal(true); }} className="btn-primary flex items-center gap-2 h-10 px-4">
          <Plus size={18} />
          Add New
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-5 flex flex-row items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/15 flex items-center justify-center flex-shrink-0">
            <CreditCard className="text-cyan-400" size={24} />
          </div>
          <div>
            <p className="text-2xl font-bold font-mono">${monthlyTotal.toFixed(0)}</p>
            <p className="text-sm text-slate-400">Monthly Spend</p>
          </div>
        </div>
        <div className="card p-5 flex flex-row items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/15 flex items-center justify-center flex-shrink-0">
            <Calendar className="text-amber-400" size={24} />
          </div>
          <div>
            <p className="text-2xl font-bold font-mono">${yearlyTotal.toFixed(0)}</p>
            <p className="text-sm text-slate-400">Yearly Total</p>
          </div>
        </div>
        <div className="card p-5 flex flex-row items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-500/15 flex items-center justify-center flex-shrink-0">
            <CreditCard className="text-purple-400" size={24} />
          </div>
          <div>
            <p className="text-2xl font-bold font-mono">{subscriptions.filter(s => s.active).length}</p>
            <p className="text-sm text-slate-400">Active Services</p>
          </div>
        </div>
      </div>

      {/* Upcoming Renewals */}
      {upcomingRenewals.length > 0 && (
        <div className="card p-5 border-l-4 border-l-amber-500">
          <div className="flex items-center gap-2 mb-4">
            <AlertCircle className="text-amber-400" size={20} />
            <h3 className="font-semibold">Upcoming Renewals</h3>
            <span className="ml-auto text-xs text-slate-500">Next 7 days</span>
          </div>
          <div className="space-y-2">
            {upcomingRenewals.map(sub => (
              <div key={sub.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-slate-700/50 flex items-center justify-center">
                    <CreditCard size={16} className="text-slate-400" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">{sub.name}</p>
                    <p className="text-xs text-slate-500">Renews {new Date(sub.nextRenewal).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                  </div>
                </div>
                <span className="font-mono font-bold text-amber-400">${sub.amount}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Chart */}
        <div className="xl:col-span-2 card p-5">
          <h3 className="font-semibold text-lg mb-4">Spending Breakdown</h3>
          {categoryData.length > 0 ? (
            <div className="flex flex-col items-center">
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {categoryData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: unknown) => `$${Number(value).toFixed(0)}`} 
                    contentStyle={{ backgroundColor: '#0f0f1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap justify-center gap-3 mt-4">
                {categoryData.map((item, index) => (
                  <div key={item.name} className="flex items-center gap-2 text-xs">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }} />
                    <span className="text-slate-400">{item.name}</span>
                    <span className="text-slate-300 font-medium">${item.value.toFixed(0)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="w-16 h-16 rounded-full bg-slate-800/50 flex items-center justify-center mb-4">
                <CreditCard size={32} className="text-slate-600" />
              </div>
              <p className="text-slate-500 text-sm">No subscriptions yet</p>
            </div>
          )}
        </div>

        {/* Subscription List */}
        <div className="xl:col-span-3 card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg">All Subscriptions</h3>
            <span className="text-xs text-slate-500">{subscriptions.length} total</span>
          </div>
          <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
            {subscriptions.map(sub => (
              <div key={sub.id} className="group flex items-center gap-4 p-4 rounded-xl bg-slate-800/30 hover:bg-slate-800/60 transition-colors">
                <div className="w-10 h-10 rounded-lg gradient-bg flex items-center justify-center flex-shrink-0 shadow-lg">
                  <CreditCard className="text-white" size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold truncate">{sub.name}</p>
                    <span className={`badge text-xs px-2 py-0.5 ${sub.active ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700 text-slate-400'}`}>
                      {sub.active ? 'Active' : 'Paused'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                    <span>{sub.category}</span>
                    <span>•</span>
                    <span className="capitalize">{sub.billingCycle}</span>
                    <span>•</span>
                    <span>Renews {new Date(sub.nextRenewal).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-mono font-bold text-lg">${sub.amount}</p>
                  <p className="text-xs text-slate-500">/{sub.billingCycle === 'yearly' ? 'yr' : sub.billingCycle === 'weekly' ? 'wk' : 'mo'}</p>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {sub.website && (
                    <a href={sub.website} target="_blank" rel="noopener noreferrer" className="p-2 hover:bg-slate-700 rounded-lg transition-colors">
                      <ExternalLink size={14} className="text-slate-400" />
                    </a>
                  )}
                  <button onClick={() => { setEditing(sub.id); setForm({ name: sub.name, amount: sub.amount, billingCycle: sub.billingCycle, nextRenewal: sub.nextRenewal, category: sub.category, website: sub.website || '', active: sub.active }); setShowModal(true); }} className="p-2 hover:bg-slate-700 rounded-lg transition-colors">
                    <Edit2 size={14} className="text-slate-400" />
                  </button>
                  <button onClick={() => { deleteSubscription(sub.id); showToast('Subscription deleted', 'info'); }} className="p-2 hover:bg-red-500/20 rounded-lg transition-colors">
                    <Trash2 size={14} className="text-red-400" />
                  </button>
                </div>
              </div>
            ))}
            {subscriptions.length === 0 && (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-full bg-slate-800/50 flex items-center justify-center mx-auto mb-4">
                  <CreditCard size={32} className="text-slate-600" />
                </div>
                <p className="text-slate-500">No subscriptions added yet</p>
                <button onClick={() => setShowModal(true)} className="btn-primary mt-4">
                  Add Your First Subscription
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Subscription' : 'Add Subscription'} size="md">
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-2 text-slate-300">Service Name</label>
            <input type="text" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="w-full bg-slate-800/50 border-slate-700" placeholder="Netflix, Spotify, etc." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-slate-300">Amount ($)</label>
              <input type="number" value={form.amount || ''} onChange={e => setForm(p => ({ ...p, amount: parseFloat(e.target.value) || 0 }))} className="w-full bg-slate-800/50 border-slate-700" placeholder="9.99" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2 text-slate-300">Billing Cycle</label>
              <select value={form.billingCycle} onChange={e => setForm(p => ({ ...p, billingCycle: e.target.value as BillingCycle }))} className="w-full bg-slate-800/50 border-slate-700">
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
                <option value="weekly">Weekly</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-slate-300">Next Renewal</label>
              <input type="date" value={form.nextRenewal} onChange={e => setForm(p => ({ ...p, nextRenewal: e.target.value }))} className="w-full bg-slate-800/50 border-slate-700" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2 text-slate-300">Category</label>
              <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))} className="w-full bg-slate-800/50 border-slate-700">
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2 text-slate-300">Website URL (optional)</label>
            <input type="url" value={form.website} onChange={e => setForm(p => ({ ...p, website: e.target.value }))} className="w-full bg-slate-800/50 border-slate-700" placeholder="https://..." />
          </div>
          <div className="flex items-center gap-3 pt-2">
            <input type="checkbox" id="active" checked={form.active} onChange={e => setForm(p => ({ ...p, active: e.target.checked }))} className="w-5 h-5" />
            <label htmlFor="active" className="text-sm text-slate-300">Active subscription</label>
          </div>
          <div className="flex gap-3 pt-4">
            <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleSubmit} className="btn-primary flex-1">{editing ? 'Update' : 'Add Subscription'}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
