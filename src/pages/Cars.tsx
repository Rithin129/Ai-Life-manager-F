import { useState } from 'react';
import { Car, Plus, Gauge, Wrench, DollarSign, Trash2, Edit2 } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { useStore } from '../store';
import { Modal } from '../components';

const COLORS = ['#06b6d4', '#8b5cf6', '#22c55e', '#f59e0b', '#ef4444'];

export function Cars() {
  const { cars, addCar, updateCar, deleteCar, addMaintenanceLog, showToast } = useStore();
  const [showCarModal, setShowCarModal] = useState(false);
  const [showLogModal, setShowLogModal] = useState(false);
  const [selectedCarId, setSelectedCarId] = useState<string | null>(null);
  const [editingCar, setEditingCar] = useState<string | null>(null);

  const [carForm, setCarForm] = useState({ make: '', model: '', year: new Date().getFullYear(), type: 'sedan', mileage: 0, vin: '' });
  const [logForm, setLogForm] = useState({ serviceType: '', date: '', mileage: 0, cost: 0, notes: '' });

  const serviceTypes = ['Oil Change', 'Tire Rotation', 'Brake Service', 'Air Filter', 'Transmission', 'Battery', 'Coolant Flush', 'Other'];

  const handleAddCar = () => {
    if (!carForm.make || !carForm.model) {
      showToast('Please enter make and model', 'error');
      return;
    }
    if (editingCar) {
      updateCar(editingCar, carForm);
      showToast('Car updated!', 'success');
    } else {
      addCar(carForm);
      showToast('Car added!', 'success');
    }
    setShowCarModal(false);
    setCarForm({ make: '', model: '', year: new Date().getFullYear(), type: 'sedan', mileage: 0, vin: '' });
    setEditingCar(null);
  };

  const handleAddLog = () => {
    if (!logForm.serviceType || !logForm.date) {
      showToast('Please fill required fields', 'error');
      return;
    }
    if (selectedCarId) {
      addMaintenanceLog(selectedCarId, logForm);
      showToast('Maintenance logged!', 'success');
    }
    setShowLogModal(false);
    setLogForm({ serviceType: '', date: '', mileage: 0, cost: 0, notes: '' });
  };

  const totalSpend = cars.reduce((sum, car) => sum + car.maintenanceLogs.reduce((s, l) => s + l.cost, 0), 0);

  const serviceData = serviceTypes.map(type => ({
    name: type,
    value: cars.reduce((sum, car) => sum + car.maintenanceLogs.filter(l => l.serviceType === type).reduce((s, l) => s + l.cost, 0), 0),
  })).filter(d => d.value > 0);

  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const date = new Date();
    date.setMonth(date.getMonth() - 5 + i);
    const monthStr = date.toLocaleDateString('en-US', { month: 'short' });
    const monthSpend = cars.reduce((sum, car) => sum + car.maintenanceLogs.filter(l => {
      const logMonth = new Date(l.date).getMonth();
      return logMonth === date.getMonth();
    }).reduce((s, l) => s + l.cost, 0), 0);
    return { month: monthStr, amount: monthSpend };
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Car Maintenance</h2>
        <button onClick={() => { setEditingCar(null); setCarForm({ make: '', model: '', year: new Date().getFullYear(), type: 'sedan', mileage: 0, vin: '' }); setShowCarModal(true); }} className="btn-primary flex items-center gap-2">
          <Plus size={18} />
          Add Car
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card text-center">
          <Car className="mx-auto text-[--accent-cyan] mb-2" size={24} />
          <p className="text-2xl font-bold font-mono">{cars.length}</p>
          <p className="text-sm text-[--text-muted]">Vehicles</p>
        </div>
        <div className="card text-center">
          <DollarSign className="mx-auto text-[--warning] mb-2" size={24} />
          <p className="text-2xl font-bold font-mono">${totalSpend.toFixed(0)}</p>
          <p className="text-sm text-[--text-muted]">Total Spent</p>
        </div>
        <div className="card text-center">
          <Wrench className="mx-auto text-[--accent-purple] mb-2" size={24} />
          <p className="text-2xl font-bold font-mono">{cars.reduce((sum, c) => sum + c.maintenanceLogs.length, 0)}</p>
          <p className="text-sm text-[--text-muted]">Service Records</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold mb-4">Spend by Service</h3>
          {serviceData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={serviceData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label>
                  {serviceData.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(value: unknown) => `$${value}`} contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-[--text-muted] py-8">No maintenance records</p>
          )}
        </div>

        <div className="card">
          <h3 className="font-semibold mb-4">Monthly Spending</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={monthlyData}>
              <XAxis dataKey="month" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip formatter={(value: unknown) => `$${value}`} contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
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

      <div className="space-y-4">
        {cars.map(car => (
          <div key={car.id} className="card">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center">
                  <Car className="text-white" size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">{car.make} {car.model}</h3>
                  <p className="text-sm text-[--text-muted]">{car.year} • {car.type}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => { setSelectedCarId(car.id); setShowLogModal(true); }} className="btn-secondary text-sm">
                  <Plus size={16} className="mr-1" /> Log Service
                </button>
                <button onClick={() => { setEditingCar(car.id); setCarForm({ make: car.make, model: car.model, year: car.year, type: car.type, mileage: car.mileage, vin: car.vin || '' }); setShowCarModal(true); }} className="p-2 hover:bg-white/10 rounded-lg">
                  <Edit2 size={16} />
                </button>
                <button onClick={() => { deleteCar(car.id); showToast('Car removed', 'info'); }} className="p-2 hover:bg-[--danger]/20 rounded-lg text-[--danger]">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="p-3 rounded-lg bg-[--bg-tertiary] text-center">
                <Gauge className="mx-auto text-[--accent-cyan] mb-1" size={20} />
                <p className="font-mono font-bold">{car.mileage.toLocaleString()}</p>
                <p className="text-xs text-[--text-muted]">Miles</p>
              </div>
              <div className="p-3 rounded-lg bg-[--bg-tertiary] text-center">
                <Wrench className="mx-auto text-[--accent-purple] mb-1" size={20} />
                <p className="font-mono font-bold">{car.maintenanceLogs.length}</p>
                <p className="text-xs text-[--text-muted]">Services</p>
              </div>
              <div className="p-3 rounded-lg bg-[--bg-tertiary] text-center">
                <DollarSign className="mx-auto text-[--warning] mb-1" size={20} />
                <p className="font-mono font-bold">${car.maintenanceLogs.reduce((s, l) => s + l.cost, 0)}</p>
                <p className="text-xs text-[--text-muted]">Total Cost</p>
              </div>
            </div>

            {car.maintenanceLogs.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-[--text-muted]">Recent Services</p>
                {car.maintenanceLogs.slice(-3).reverse().map(log => (
                  <div key={log.id} className="flex items-center justify-between p-3 rounded-lg bg-[--bg-tertiary]">
                    <div>
                      <p className="font-medium">{log.serviceType}</p>
                      <p className="text-xs text-[--text-muted]">{new Date(log.date).toLocaleDateString()} • {log.mileage.toLocaleString()} mi</p>
                    </div>
                    <span className="font-mono">${log.cost}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        {cars.length === 0 && (
          <div className="text-center py-12">
            <Car size={64} className="mx-auto text-[--text-muted] mb-4 opacity-30" />
            <p className="text-[--text-muted] mb-4">No cars added yet</p>
            <button onClick={() => setShowCarModal(true)} className="btn-primary">Add Your First Car</button>
          </div>
        )}
      </div>

      <Modal isOpen={showCarModal} onClose={() => setShowCarModal(false)} title={editingCar ? 'Edit Car' : 'Add Car'} size="md">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Make</label>
              <input type="text" value={carForm.make} onChange={e => setCarForm(p => ({ ...p, make: e.target.value }))} className="w-full" placeholder="Toyota" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Model</label>
              <input type="text" value={carForm.model} onChange={e => setCarForm(p => ({ ...p, model: e.target.value }))} className="w-full" placeholder="Camry" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Year</label>
              <input type="number" value={carForm.year} onChange={e => setCarForm(p => ({ ...p, year: parseInt(e.target.value) }))} className="w-full" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Type</label>
              <select value={carForm.type} onChange={e => setCarForm(p => ({ ...p, type: e.target.value }))} className="w-full">
                <option value="sedan">Sedan</option>
                <option value="suv">SUV</option>
                <option value="truck">Truck</option>
                <option value="coupe">Coupe</option>
                <option value="hatchback">Hatchback</option>
                <option value="van">Van</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Current Mileage</label>
            <input type="number" value={carForm.mileage || ''} onChange={e => setCarForm(p => ({ ...p, mileage: parseInt(e.target.value) || 0 }))} className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">VIN (optional)</label>
            <input type="text" value={carForm.vin} onChange={e => setCarForm(p => ({ ...p, vin: e.target.value }))} className="w-full" placeholder="Optional" />
          </div>
          <div className="flex gap-3 pt-4">
            <button onClick={() => setShowCarModal(false)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleAddCar} className="btn-primary flex-1">{editingCar ? 'Update' : 'Add Car'}</button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={showLogModal} onClose={() => setShowLogModal(false)} title="Log Maintenance" size="sm">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Service Type</label>
            <select value={logForm.serviceType} onChange={e => setLogForm(p => ({ ...p, serviceType: e.target.value }))} className="w-full">
              <option value="">Select service...</option>
              {serviceTypes.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Date</label>
              <input type="date" value={logForm.date} onChange={e => setLogForm(p => ({ ...p, date: e.target.value }))} className="w-full" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Mileage</label>
              <input type="number" value={logForm.mileage || ''} onChange={e => setLogForm(p => ({ ...p, mileage: parseInt(e.target.value) || 0 }))} className="w-full" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Cost ($)</label>
            <input type="number" value={logForm.cost || ''} onChange={e => setLogForm(p => ({ ...p, cost: parseFloat(e.target.value) || 0 }))} className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Notes</label>
            <textarea value={logForm.notes} onChange={e => setLogForm(p => ({ ...p, notes: e.target.value }))} className="w-full min-h-[60px] resize-none" />
          </div>
          <div className="flex gap-3 pt-4">
            <button onClick={() => setShowLogModal(false)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleAddLog} className="btn-primary flex-1">Log Service</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
