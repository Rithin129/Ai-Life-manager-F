import { useState } from 'react';
import { Receipt, Plus, Calendar, DollarSign, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { useStore } from '../store';
import { Modal } from '../components';
import type { Bill, RecurrenceType } from '../store/types';

const COLORS = ['#06b6d4', '#8b5cf6', '#22c55e', '#f59e0b', '#ef4444', '#ec4899'];

const categories = ['Rent', 'Utilities', 'Insurance', 'Subscriptions', 'Credit Cards', 'Loans', 'Other'];

export function Bills() {
  const { bills, addBill, updateBill, deleteBill, markBillPaid, showToast } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [editingBill, setEditingBill] = useState<Bill | null>(null);

  const [form, setForm] = useState({
    name: '',
    amount: 0,
    dueDate: '',
    category: 'Other',
    recurrence: 'monthly' as RecurrenceType,
    notes: '',
  });

  const today = new Date();
  const sevenDaysFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);

  const upcomingBills = bills.filter(b => b.status !== 'paid' && new Date(b.dueDate) <= sevenDaysFromNow);
  const paidBills = bills.filter(b => b.status === 'paid');
  const overdueBills = bills.filter(b => b.status === 'overdue');

  const categoryData = categories.map(cat => ({
    name: cat,
    value: bills.filter(b => b.category === cat && b.status !== 'paid').reduce((sum, b) => sum + b.amount, 0),
  })).filter(d => d.value > 0);

  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const date = new Date();
    date.setMonth(date.getMonth() - 5 + i);
    const monthStr = date.toLocaleDateString('en-US', { month: 'short' });
    const monthBills = bills.filter(b => {
      const billMonth = new Date(b.dueDate).getMonth();
      return billMonth === date.getMonth() && b.status === 'paid';
    });
    return {
      month: monthStr,
      amount: monthBills.reduce((sum, b) => sum + b.amount, 0),
    };
  });

  const totalMonthly = bills.filter(b => b.status !== 'paid').reduce((sum, b) => sum + b.amount, 0);

  const resetForm = () => {
    setForm({
      name: '',
      amount: 0,
      dueDate: '',
      category: 'Other',
      recurrence: 'monthly',
      notes: '',
    });
    setEditingBill(null);
  };

  const handleSubmit = () => {
    if (!form.name.trim() || !form.amount || !form.dueDate) {
      showToast('Please fill all required fields', 'error');
      return;
    }

    const status = new Date(form.dueDate) < today ? 'overdue' : 'upcoming';

    if (editingBill) {
      updateBill(editingBill.id, { ...form, status });
      showToast('Bill updated!', 'success');
    } else {
      addBill({ ...form, status });
      showToast('Bill added!', 'success');
    }
    setShowModal(false);
    resetForm();
  };

  const openEdit = (bill: Bill) => {
    setEditingBill(bill);
    setForm({
      name: bill.name,
      amount: bill.amount,
      dueDate: bill.dueDate,
      category: bill.category,
      recurrence: bill.recurrence,
      notes: bill.notes || '',
    });
    setShowModal(true);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Bills & Payments</h2>
        <button onClick={() => { resetForm(); setShowModal(true); }} className="btn-primary flex items-center gap-2">
          <Plus size={18} />
          Add Bill
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card text-center">
          <DollarSign className="mx-auto text-[--warning] mb-2" size={24} />
          <p className="text-2xl font-bold font-mono">${totalMonthly.toFixed(0)}</p>
          <p className="text-sm text-[--text-muted]">Monthly Total</p>
        </div>
        <div className="card text-center">
          <Calendar className="mx-auto text-[--info] mb-2" size={24} />
          <p className="text-2xl font-bold font-mono">{upcomingBills.length}</p>
          <p className="text-sm text-[--text-muted]">Due Soon</p>
        </div>
        <div className="card text-center">
          <CheckCircle2 className="mx-auto text-[--success] mb-2" size={24} />
          <p className="text-2xl font-bold font-mono">{paidBills.length}</p>
          <p className="text-sm text-[--text-muted]">Paid This Month</p>
        </div>
        <div className="card text-center">
          <AlertCircle className="mx-auto text-[--danger] mb-2" size={24} />
          <p className="text-2xl font-bold font-mono">{overdueBills.length}</p>
          <p className="text-sm text-[--text-muted]">Overdue</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold mb-4">Spending by Category</h3>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label>
                  {categoryData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
<Tooltip formatter={(value) => `$${value}`} contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-[--text-muted] py-8">No bills to display</p>
          )}
        </div>

        <div className="card">
          <h3 className="font-semibold mb-4">Monthly Trend</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={monthlyData}>
              <XAxis dataKey="month" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip formatter={(value) => `$${value}`} contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
              <Bar dataKey="amount" fill="url(#gradient)" radius={[4, 4, 0, 0]} />
              <defs>
                <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#06b6d4" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bills List */}
      <div className="card">
        <h3 className="font-semibold mb-4">All Bills</h3>
        <div className="space-y-3">
          {bills.map(bill => (
            <div key={bill.id} className={`p-4 rounded-xl bg-[--bg-tertiary] flex items-center gap-4 ${bill.status === 'overdue' ? 'border-l-4 border-[--danger]' : ''}`}>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                bill.status === 'paid' ? 'bg-[--success]/20' :
                bill.status === 'overdue' ? 'bg-[--danger]/20' : 'bg-[--warning]/20'
              }`}>
                <Receipt className={bill.status === 'paid' ? 'text-[--success]' : bill.status === 'overdue' ? 'text-[--danger]' : 'text-[--warning]'} size={20} />
              </div>
              <div className="flex-1">
                <p className="font-medium">{bill.name}</p>
                <p className="text-sm text-[--text-muted]">{bill.category} • Due {new Date(bill.dueDate).toLocaleDateString()}</p>
              </div>
              <span className="font-mono font-bold">${bill.amount}</span>
              <span className={`badge ${
                bill.status === 'paid' ? 'badge-success' :
                bill.status === 'overdue' ? 'badge-danger' : 'badge-warning'
              }`}>
                {bill.status}
              </span>
              <div className="flex gap-2">
                {bill.status !== 'paid' && (
                  <button onClick={() => markBillPaid(bill.id)} className="btn-secondary text-sm py-1 px-3">
                    Mark Paid
                  </button>
                )}
                <button onClick={() => openEdit(bill)} className="p-2 hover:bg-white/10 rounded-lg">
                  Edit
                </button>
                <button onClick={() => { deleteBill(bill.id); showToast('Bill deleted', 'info'); }} className="p-2 hover:bg-[--danger]/20 rounded-lg text-[--danger]">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
          {bills.length === 0 && (
            <div className="text-center py-8">
              <Receipt size={48} className="mx-auto text-[--text-muted] mb-3 opacity-50" />
              <p className="text-[--text-muted]">No bills added yet</p>
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={showModal} onClose={() => { setShowModal(false); resetForm(); }} title={editingBill ? 'Edit Bill' : 'Add Bill'} size="md">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Bill Name</label>
            <input type="text" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="w-full" placeholder="e.g., Netflix Subscription" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Amount</label>
            <input type="number" value={form.amount || ''} onChange={e => setForm(p => ({ ...p, amount: parseFloat(e.target.value) || 0 }))} className="w-full" placeholder="0.00" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Due Date</label>
              <input type="date" value={form.dueDate} onChange={e => setForm(p => ({ ...p, dueDate: e.target.value }))} className="w-full" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Category</label>
              <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))} className="w-full">
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Recurrence</label>
            <select value={form.recurrence} onChange={e => setForm(p => ({ ...p, recurrence: e.target.value as RecurrenceType }))} className="w-full">
              <option value="none">One-time</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Notes</label>
            <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} className="w-full min-h-[60px] resize-none" placeholder="Optional notes..." />
          </div>
          <div className="flex gap-3 pt-4">
            <button onClick={() => { setShowModal(false); resetForm(); }} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleSubmit} className="btn-primary flex-1">{editingBill ? 'Update' : 'Add Bill'}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
