import { 
  Sun, 
  Droplet, 
  Dumbbell, 
  Moon, 
  Flame, 
  Trophy, 
  CheckCircle2,
  Plus,
  X,
  RotateCcw
} from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../store';
import { ProgressRing } from '../components';

const routineConfig = {
  morning: { icon: Sun, color: 'from-[#f59e0b] to-[#f97316]', label: 'Morning Routine' },
  hydration: { icon: Droplet, color: 'from-[#06b6d4] to-[#0891b2]', label: 'Hydration Goal' },
  workout: { icon: Dumbbell, color: 'from-[#22c55e] to-[#16a34a]', label: 'Daily Workout' },
  evening: { icon: Moon, color: 'from-[#8b5cf6] to-[#7c3aed]', label: 'Evening Routine' },
};

export function Routines() {
  const { routines, toggleRoutineItem, addRoutineItem, logWater, showToast } = useStore();
  const [showAddItem, setShowAddItem] = useState<string | null>(null);
  const [newItemText, setNewItemText] = useState('');

  const getCompletionRate = (routineId: string) => {
    const routine = routines.find((r) => r.id === routineId);
    if (!routine || routine.items.length === 0) return 0;
    const completed = routine.items.filter((i) => i.completed).length;
    return Math.round((completed / routine.items.length) * 100);
  };

  const getOverallProgress = () => {
    const totalItems = routines.reduce((sum, r) => sum + r.items.length, 0);
    const completedItems = routines.reduce((sum, r) => sum + r.items.filter((i) => i.completed).length, 0);
    if (totalItems === 0) return 0;
    return Math.round((completedItems / totalItems) * 100);
  };

  const handleAddItem = (routineId: string) => {
    if (!newItemText.trim()) return;
    addRoutineItem(routineId, { text: newItemText, completed: false });
    setNewItemText('');
    setShowAddItem(null);
    showToast('Item added!', 'success');
  };

  const handleQuickWater = () => {
    logWater(1);
    showToast('Water logged!', 'success');
  };

  const overallProgress = getOverallProgress();

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Daily Routines</h2>
          <p className="text-[--text-muted]">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        </div>
      </div>

      {/* Overall Progress */}
      <div className="card gradient-border">
        <div className="flex items-center gap-6">
          <ProgressRing progress={overallProgress} size={100}>
            <div className="text-center">
              <span className="text-2xl font-bold font-mono">{overallProgress}%</span>
            </div>
          </ProgressRing>
          <div className="flex-1">
            <h3 className="font-semibold text-lg mb-1">Today's Progress</h3>
            <p className="text-[--text-muted] mb-3">
              {routines.reduce((sum, r) => sum + r.items.filter((i) => i.completed).length, 0)} of{' '}
              {routines.reduce((sum, r) => sum + r.items.length, 0)} tasks completed
            </p>
            <div className="flex gap-2">
              <span className="badge badge-success flex items-center gap-1">
                <Flame size={12} />
                {Math.max(...routines.map((r) => r.streak))} day streak
              </span>
              <span className="badge badge-info flex items-center gap-1">
                <Trophy size={12} />
                Best: {Math.max(...routines.map((r) => r.bestStreak))} days
              </span>
            </div>
          </div>
          <button onClick={handleQuickWater} className="btn-secondary flex items-center gap-2">
            <Droplet size={18} />
            Log Water
          </button>
        </div>
      </div>

      {/* Routines Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {routines.map((routine, index) => {
          const config = routineConfig[routine.id as keyof typeof routineConfig];
          if (!config) return null;
          const Icon = config.icon;
          const completion = getCompletionRate(routine.id);

          return (
            <div
              key={routine.id}
              className="card"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${config.color} flex items-center justify-center`}>
                    <Icon className="text-white" size={24} />
                  </div>
                  <div>
                    <h3 className="font-semibold">{config.label}</h3>
                    <div className="flex items-center gap-2 text-sm text-[--text-muted]">
                      <span className="flex items-center gap-1">
                        <Flame size={12} className={routine.streak > 0 ? 'text-[--warning]' : ''} />
                        {routine.streak} day streak
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-mono text-[--accent-cyan]">{completion}%</span>
                  <div className="w-20 h-2 bg-[--bg-tertiary] rounded-full overflow-hidden">
                    <div
                      className={`h-full bg-gradient-to-r ${config.color} rounded-full transition-all duration-500`}
                      style={{ width: `${completion}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                {routine.items.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => toggleRoutineItem(routine.id, item.id)}
                    className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors text-left"
                  >
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors
                      ${item.completed 
                        ? 'bg-[--success] border-[--success]' 
                        : 'border-[--text-muted] hover:border-[--accent-cyan]'
                      }
                    `}>
                      {item.completed && <CheckCircle2 size={14} className="text-white" />}
                    </div>
                    <span className={`flex-1 ${item.completed ? 'line-through text-[--text-muted]' : ''}`}>
                      {item.text}
                    </span>
                    {item.time && (
                      <span className="text-xs text-[--text-muted]">{item.time}</span>
                    )}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setShowAddItem(routine.id)}
                className="w-full mt-3 py-2 border border-dashed border-white/20 rounded-xl text-sm text-[--text-muted] hover:border-[--accent-cyan] hover:text-[--accent-cyan] transition-colors flex items-center justify-center gap-2"
              >
                <Plus size={16} />
                Add Item
              </button>

              {showAddItem === routine.id && (
                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={newItemText}
                    onChange={(e) => setNewItemText(e.target.value)}
                    placeholder="New item..."
                    className="flex-1"
                    autoFocus
                    onKeyDown={(e) => e.key === 'Enter' && handleAddItem(routine.id)}
                  />
                  <button onClick={() => handleAddItem(routine.id)} className="btn-primary px-4">
                    Add
                  </button>
                  <button onClick={() => { setShowAddItem(null); setNewItemText(''); }} className="btn-secondary px-3">
                    <X size={18} />
                  </button>
                </div>
              )}

              {routine.streak === 0 && routine.bestStreak > 0 && (
                <div className="mt-4 p-3 rounded-xl bg-[--warning]/10 border border-[--warning]/20">
                  <p className="text-sm text-[--warning] flex items-center gap-2">
                    <RotateCcw size={16} />
                    Streak broken! Start fresh today.
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Tips Section */}
      <div className="card bg-gradient-to-br from-[--bg-secondary] to-[--bg-tertiary]">
        <h3 className="font-semibold mb-3">Tips for Building Habits</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-white/5">
            <div className="w-8 h-8 rounded-lg bg-[--accent-cyan]/20 flex items-center justify-center mb-2">
              <span className="text-[--accent-cyan] font-bold">1</span>
            </div>
            <h4 className="font-medium mb-1">Start Small</h4>
            <p className="text-sm text-[--text-muted]">Begin with just 2-3 habits and build from there.</p>
          </div>
          <div className="p-4 rounded-xl bg-white/5">
            <div className="w-8 h-8 rounded-lg bg-[--accent-purple]/20 flex items-center justify-center mb-2">
              <span className="text-[--accent-purple] font-bold">2</span>
            </div>
            <h4 className="font-medium mb-1">Consistency Over Intensity</h4>
            <p className="text-sm text-[--text-muted]">Doing a little every day beats occasional sprints.</p>
          </div>
          <div className="p-4 rounded-xl bg-white/5">
            <div className="w-8 h-8 rounded-lg bg-[--success]/20 flex items-center justify-center mb-2">
              <span className="text-[--success] font-bold">3</span>
            </div>
            <h4 className="font-medium mb-1">Stack Habits</h4>
            <p className="text-sm text-[--text-muted]">Attach new habits to existing ones for better retention.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
