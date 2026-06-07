import { useState } from 'react';
import { Plane, Plus, Calendar, MapPin, Trash2, Edit2, Clock, CloudSun } from 'lucide-react';
import { useStore } from '../store';
import { Modal } from '../components';

export function Travel() {
  const { travelItems, addTravelItem, updateTravelItem, deleteTravelItem, showToast } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);

  type TravelType = 'flight' | 'hotel' | 'car_rental' | 'other';
  const [form, setForm] = useState<{ type: TravelType; title: string; startDate: string; endDate: string; location: string; confirmationNumber: string; notes: string }>({ type: 'flight', title: '', startDate: '', endDate: '', location: '', confirmationNumber: '', notes: '' });

  const handleSubmit = () => {
    if (!form.title || !form.startDate) {
      showToast('Please fill required fields', 'error');
      return;
    }
    if (editing) {
      updateTravelItem(editing, form);
      showToast('Travel item updated!', 'success');
    } else {
      addTravelItem(form);
      showToast('Travel item added!', 'success');
    }
    setShowModal(false);
    setForm({ type: 'flight', title: '', startDate: '', endDate: '', location: '', confirmationNumber: '', notes: '' });
    setEditing(null);
  };

  const upcomingTrips = travelItems
    .filter(t => new Date(t.startDate) >= new Date())
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Travel</h2>
        <button onClick={() => { setEditing(null); setForm({ type: 'flight', title: '', startDate: '', endDate: '', location: '', confirmationNumber: '', notes: '' }); setShowModal(true); }} className="btn-primary flex items-center gap-2">
          <Plus size={18} />
          Add Travel
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card text-center">
          <Plane className="mx-auto text-[--accent-cyan] mb-2" size={24} />
          <p className="text-2xl font-bold font-mono">{travelItems.filter(t => t.type === 'flight').length}</p>
          <p className="text-sm text-[--text-muted]">Flights</p>
        </div>
        <div className="card text-center">
          <Calendar className="mx-auto text-[--warning] mb-2" size={24} />
          <p className="text-2xl font-bold font-mono">{upcomingTrips.length}</p>
          <p className="text-sm text-[--text-muted]">Upcoming Trips</p>
        </div>
        <div className="card text-center">
          <MapPin className="mx-auto text-[--accent-purple] mb-2" size={24} />
          <p className="text-2xl font-bold font-mono">{new Set(travelItems.map(t => t.location)).size}</p>
          <p className="text-sm text-[--text-muted]">Destinations</p>
        </div>
      </div>

      <div className="card">
        <h3 className="font-semibold mb-4">Upcoming Travel</h3>
        <div className="space-y-4">
          {upcomingTrips.map(item => (
            <div key={item.id} className="p-4 rounded-xl bg-[--bg-tertiary]">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg gradient-bg flex items-center justify-center">
                    <Plane className="text-white" size={20} />
                  </div>
                  <div>
                    <p className="font-semibold">{item.title}</p>
                    <p className="text-sm text-[--text-muted] capitalize">{item.type}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => { setEditing(item.id); setForm({ type: item.type, title: item.title, startDate: item.startDate, endDate: item.endDate, location: item.location || '', confirmationNumber: item.confirmationNumber || '', notes: item.notes || '' }); setShowModal(true); }} className="p-2 hover:bg-white/10 rounded-lg">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => { deleteTravelItem(item.id); showToast('Deleted', 'info'); }} className="p-2 hover:bg-[--danger]/20 rounded-lg text-[--danger]">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2 text-[--text-muted]">
                  <Calendar size={14} />
                  {new Date(item.startDate).toLocaleDateString()} - {new Date(item.endDate).toLocaleDateString()}
                </div>
                {item.location && (
                  <div className="flex items-center gap-2 text-[--text-muted]">
                    <MapPin size={14} />
                    {item.location}
                  </div>
                )}
              </div>
              {item.confirmationNumber && (
                <div className="mt-2 p-2 rounded bg-[--bg-secondary] text-sm">
                  <span className="text-[--text-muted]">Confirmation: </span>
                  <span className="font-mono">{item.confirmationNumber}</span>
                </div>
              )}
              <div className="mt-3 flex gap-2">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[--info]/20 text-[--info] text-sm">
                  <Clock size={14} />
                  Check-in available 24h before
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[--warning]/20 text-[--warning] text-sm">
                  <CloudSun size={14} />
                  72°F, Partly Cloudy
                </div>
              </div>
            </div>
          ))}
          {upcomingTrips.length === 0 && (
            <div className="text-center py-8">
              <Plane size={48} className="mx-auto text-[--text-muted] mb-3 opacity-50" />
              <p className="text-[--text-muted]">No upcoming travel</p>
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Travel' : 'Add Travel'} size="md">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Type</label>
            <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value as TravelType }))} className="w-full">
              <option value="flight">Flight</option>
              <option value="hotel">Hotel</option>
              <option value="car_rental">Car Rental</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Title</label>
            <input type="text" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} className="w-full" placeholder="Flight to Paris" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Start Date</label>
              <input type="date" value={form.startDate} onChange={e => setForm(p => ({ ...p, startDate: e.target.value }))} className="w-full" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">End Date</label>
              <input type="date" value={form.endDate} onChange={e => setForm(p => ({ ...p, endDate: e.target.value }))} className="w-full" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Location</label>
            <input type="text" value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} className="w-full" placeholder="Paris, France" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Confirmation Number</label>
            <input type="text" value={form.confirmationNumber} onChange={e => setForm(p => ({ ...p, confirmationNumber: e.target.value }))} className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Notes</label>
            <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} className="w-full min-h-[60px] resize-none" />
          </div>
          <div className="flex gap-3 pt-4">
            <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleSubmit} className="btn-primary flex-1">{editing ? 'Update' : 'Add'}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
