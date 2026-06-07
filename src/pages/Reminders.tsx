import { useState } from 'react';
import { 
  Plus, 
  ChevronLeft, 
  Search, 
  Bell, 
  Sun, 
  Heart, 
  Car, 
  Receipt, 
  Home, 
  Plane, 
  CreditCard, 
  Briefcase, 
  ListTodo,
  Calendar,
  Clock,
  Repeat,
  CheckSquare,
  Trash2,
  Edit2,
  Sparkles,
  X,
  GripVertical
} from 'lucide-react';
import { useStore } from '../store';
import { Modal } from '../components';
import type { Reminder, ReminderCategory, RecurrenceType, NotificationType, Priority } from '../store/types';

const categoryIcons: Record<ReminderCategory, typeof Bell> = {
  daily: Sun,
  health: Heart,
  car: Car,
  bills: Receipt,
  household: Home,
  travel: Plane,
  subscriptions: CreditCard,
  professional: Briefcase,
  general: ListTodo,
};

const categoryColors: Record<ReminderCategory, string> = {
  daily: 'from-[#f59e0b] to-[#f97316]',
  health: 'from-[#ec4899] to-[#f43f5e]',
  car: 'from-[#3b82f6] to-[#2563eb]',
  bills: 'from-[#ef4444] to-[#dc2626]',
  household: 'from-[#22c55e] to-[#16a34a]',
  travel: 'from-[#8b5cf6] to-[#7c3aed]',
  subscriptions: 'from-[#06b6d4] to-[#0891b2]',
  professional: 'from-[#6366f1] to-[#4f46e5]',
  general: 'from-[#64748b] to-[#475569]',
};

const categories: { id: ReminderCategory; name: string }[] = [
  { id: 'daily', name: 'Daily' },
  { id: 'health', name: 'Health' },
  { id: 'car', name: 'Car' },
  { id: 'bills', name: 'Bills' },
  { id: 'household', name: 'Household' },
  { id: 'travel', name: 'Travel' },
  { id: 'subscriptions', name: 'Subscriptions' },
  { id: 'professional', name: 'Professional' },
  { id: 'general', name: 'General Tasks' },
];

export function Reminders() {
  const { reminders, templates, addReminder, updateReminder, deleteReminder, toggleReminderComplete, showToast } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<ReminderCategory | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showTemplates, setShowTemplates] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'general' as ReminderCategory,
    dueDate: new Date().toISOString().split('T')[0],
    time: '',
    recurrence: 'none' as RecurrenceType,
    notificationType: 'sound' as NotificationType,
    priority: 'medium' as Priority,
    checklist: [] as { id: string; text: string; completed: boolean }[],
    aiSuggestions: true,
  });

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      category: selectedCategory || 'general',
      dueDate: new Date().toISOString().split('T')[0],
      time: '',
      recurrence: 'none',
      notificationType: 'sound',
      priority: 'medium',
      checklist: [],
      aiSuggestions: true,
    });
    setEditingReminder(null);
  };

  const openCreateModal = (category: ReminderCategory = 'general') => {
    resetForm();
    setFormData((prev) => ({ ...prev, category }));
    setShowModal(true);
  };

  const openEditModal = (reminder: Reminder) => {
    setEditingReminder(reminder);
    setFormData({
      title: reminder.title,
      description: reminder.description || '',
      category: reminder.category,
      dueDate: reminder.dueDate,
      time: reminder.time || '',
      recurrence: reminder.recurrence,
      notificationType: reminder.notificationType,
      priority: reminder.priority,
      checklist: reminder.checklist,
      aiSuggestions: reminder.aiSuggestions,
    });
    setShowModal(true);
  };

  const handleSubmit = () => {
    if (!formData.title.trim()) {
      showToast('Please enter a title', 'error');
      return;
    }

    if (editingReminder) {
      updateReminder(editingReminder.id, formData);
      showToast('Reminder updated!', 'success');
    } else {
      addReminder({ ...formData, completed: false });
      showToast('Reminder created!', 'success');
    }
    setShowModal(false);
    resetForm();
  };

  const addChecklistItem = () => {
    setFormData((prev) => ({
      ...prev,
      checklist: [...prev.checklist, { id: crypto.randomUUID(), text: '', completed: false }],
    }));
  };

  const updateChecklistItem = (index: number, text: string) => {
    setFormData((prev) => ({
      ...prev,
      checklist: prev.checklist.map((item, i) => (i === index ? { ...item, text } : item)),
    }));
  };

  const removeChecklistItem = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      checklist: prev.checklist.filter((_, i) => i !== index),
    }));
  };

  const applyTemplate = (templateId: string) => {
    const template = templates.find((t) => t.id === templateId);
    if (template) {
      setFormData({
        title: template.title,
        description: template.description || '',
        category: template.category,
        dueDate: new Date().toISOString().split('T')[0],
        time: '',
        recurrence: template.recurrence,
        notificationType: template.notificationType,
        priority: template.priority,
        checklist: template.checklist.map((text) => ({ id: crypto.randomUUID(), text, completed: false })),
        aiSuggestions: true,
      });
      setShowTemplates(false);
      setShowModal(true);
    }
  };

  const filteredReminders = selectedCategory
    ? reminders.filter((r) => r.category === selectedCategory)
    : reminders;

  const searchFiltered = filteredReminders.filter(
    (r) =>
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedReminders = searchFiltered.sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  const categoryCount = (category: ReminderCategory) => reminders.filter((r) => r.category === category).length;

  const upcomingInCategory = (category: ReminderCategory) => {
    const today = new Date().toISOString().split('T')[0];
    return reminders
      .filter((r) => r.category === category && r.dueDate >= today && !r.completed)
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())[0];
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {!selectedCategory ? (
        <>
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Reminders</h2>
            <button onClick={() => openCreateModal()} className="btn-primary flex items-center gap-2">
              <Plus size={18} />
              New Reminder
            </button>
          </div>

          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[--text-muted]" size={20} />
            <input
              type="text"
              placeholder="Search reminders..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowTemplates(true)}
              className="btn-secondary flex items-center gap-2"
            >
              <Sparkles size={18} />
              Use Template
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((category, index) => {
              const Icon = categoryIcons[category.id];
              const count = categoryCount(category.id);
              const next = upcomingInCategory(category.id);
              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className="card text-left hover:scale-[1.02] transition-transform"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${categoryColors[category.id]} flex items-center justify-center`}>
                      <Icon className="text-white" size={24} />
                    </div>
                    {count > 0 && (
                      <span className="badge badge-info">{count}</span>
                    )}
                  </div>
                  <h3 className="font-semibold mb-1">{category.name}</h3>
                  {next ? (
                    <p className="text-sm text-[--text-muted]">
                      Next: {next.title.length > 25 ? next.title.slice(0, 25) + '...' : next.title}
                    </p>
                  ) : (
                    <p className="text-sm text-[--success]">All done!</p>
                  )}
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSelectedCategory(null)}
              className="p-2 hover:bg-white/10 rounded-lg"
            >
              <ChevronLeft size={24} />
            </button>
            <div className="flex-1">
              <h2 className="text-2xl font-bold capitalize">{selectedCategory}</h2>
              <p className="text-sm text-[--text-muted]">
                {categoryCount(selectedCategory)} reminder{categoryCount(selectedCategory) !== 1 ? 's' : ''}
              </p>
            </div>
            <button onClick={() => openCreateModal(selectedCategory)} className="btn-primary flex items-center gap-2">
              <Plus size={18} />
              Add
            </button>
          </div>

          <div className="space-y-3">
            {sortedReminders.length > 0 ? (
              sortedReminders.map((reminder, index) => (
                <div
                  key={reminder.id}
                  className={`card flex items-start gap-4 ${reminder.completed ? 'opacity-60' : ''}`}
                  style={{ animationDelay: `${index * 30}ms` }}
                >
                  <button
                    onClick={() => toggleReminderComplete(reminder.id)}
                    className={`mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors flex-shrink-0
                      ${reminder.completed ? 'bg-[--success] border-[--success]' : 'border-[--text-muted] hover:border-[--accent-cyan]'}
                    `}
                  >
                    {reminder.completed && <CheckSquare size={14} className="text-white" />}
                  </button>
                  
                  <div className="flex-1 min-w-0">
                    <p className={`font-medium ${reminder.completed ? 'line-through text-[--text-muted]' : ''}`}>
                      {reminder.title}
                    </p>
                    {reminder.description && (
                      <p className="text-sm text-[--text-muted] mt-1">{reminder.description}</p>
                    )}
                    
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-[--text-muted]">
                      <span className="flex items-center gap-1">
                        <Calendar size={12} />
                        {new Date(reminder.dueDate).toLocaleDateString()}
                      </span>
                      {reminder.time && (
                        <span className="flex items-center gap-1">
                          <Clock size={12} />
                          {reminder.time}
                        </span>
                      )}
                      {reminder.recurrence !== 'none' && (
                        <span className="flex items-center gap-1">
                          <Repeat size={12} />
                          {reminder.recurrence}
                        </span>
                      )}
                    </div>

                    {reminder.checklist.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {reminder.checklist.map((item) => (
                          <div key={item.id} className="flex items-center gap-2 text-sm">
                            <div className={`w-4 h-4 rounded border ${item.completed ? 'bg-[--success] border-[--success]' : 'border-[--text-muted]'}`} />
                            <span className={item.completed ? 'line-through text-[--text-muted]' : ''}>{item.text}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`badge ${
                      reminder.priority === 'high' ? 'badge-danger' :
                      reminder.priority === 'medium' ? 'badge-warning' : 'badge-success'
                    }`}>
                      {reminder.priority}
                    </span>
                    <button
                      onClick={() => openEditModal(reminder)}
                      className="p-2 hover:bg-white/10 rounded-lg"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => {
                        deleteReminder(reminder.id);
                        showToast('Reminder deleted', 'info');
                      }}
                      className="p-2 hover:bg-[--danger]/20 rounded-lg text-[--danger]"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <Bell size={48} className="mx-auto text-[--text-muted] mb-4 opacity-50" />
                <p className="text-[--text-muted] mb-4">No reminders in this category</p>
                <button onClick={() => openCreateModal(selectedCategory)} className="btn-primary">
                  Create First Reminder
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); resetForm(); }}
        title={editingReminder ? 'Edit Reminder' : 'New Reminder'}
        size="lg"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
              className="w-full"
              placeholder="Reminder title..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              className="w-full min-h-[80px] resize-none"
              placeholder="Optional description..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Due Date</label>
              <input
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData((prev) => ({ ...prev, dueDate: e.target.value }))}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Time</label>
              <input
                type="time"
                value={formData.time}
                onChange={(e) => setFormData((prev) => ({ ...prev, time: e.target.value }))}
                className="w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Priority</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData((prev) => ({ ...prev, priority: e.target.value as Priority }))}
                className="w-full"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Recurrence</label>
              <select
                value={formData.recurrence}
                onChange={(e) => setFormData((prev) => ({ ...prev, recurrence: e.target.value as RecurrenceType }))}
                className="w-full"
              >
                <option value="none">One time</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Notification</label>
            <select
              value={formData.notificationType}
              onChange={(e) => setFormData((prev) => ({ ...prev, notificationType: e.target.value as NotificationType }))}
              className="w-full"
            >
              <option value="sound">Sound</option>
              <option value="vibrate">Vibrate</option>
              <option value="silent">Silent</option>
              <option value="off">Off</option>
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium">Checklist</label>
              <button onClick={addChecklistItem} className="text-sm text-[--accent-cyan] hover:underline">
                + Add Item
              </button>
            </div>
            <div className="space-y-2">
              {formData.checklist.map((item, index) => (
                <div key={item.id} className="flex items-center gap-2">
                  <GripVertical size={16} className="text-[--text-muted]" />
                  <input
                    type="text"
                    value={item.text}
                    onChange={(e) => updateChecklistItem(index, e.target.value)}
                    className="flex-1"
                    placeholder="Checklist item..."
                  />
                  <button onClick={() => removeChecklistItem(index)} className="p-1 hover:bg-[--danger]/20 rounded">
                    <X size={16} className="text-[--danger]" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-white/10">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.aiSuggestions}
                onChange={(e) => setFormData((prev) => ({ ...prev, aiSuggestions: e.target.checked }))}
                className="w-5 h-5"
              />
              <span className="text-sm">Enable AI Suggestions</span>
            </label>
          </div>

          <div className="flex gap-3 pt-4">
            <button onClick={() => { setShowModal(false); resetForm(); }} className="btn-secondary flex-1">
              Cancel
            </button>
            <button onClick={handleSubmit} className="btn-primary flex-1">
              {editingReminder ? 'Update' : 'Create'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Templates Modal */}
      <Modal
        isOpen={showTemplates}
        onClose={() => setShowTemplates(false)}
        title="Use Template"
        size="md"
      >
        <div className="space-y-3">
          {templates.map((template) => {
            const Icon = categoryIcons[template.category];
            return (
              <button
                key={template.id}
                onClick={() => applyTemplate(template.id)}
                className="w-full card flex items-center gap-4 text-left hover:bg-white/5"
              >
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${categoryColors[template.category]} flex items-center justify-center`}>
                  <Icon className="text-white" size={20} />
                </div>
                <div className="flex-1">
                  <p className="font-medium">{template.name}</p>
                  <p className="text-sm text-[--text-muted]">{template.title}</p>
                </div>
              </button>
            );
          })}
        </div>
      </Modal>
    </div>
  );
}
