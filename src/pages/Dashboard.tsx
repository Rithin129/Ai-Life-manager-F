import { useEffect } from 'react';
import { 
  Bell, 
  Droplet, 
  Receipt, 
  Calendar, 
  Heart, 
  CloudSun, 
  Sparkles,
  Plus,
  CheckCircle2,
  Clock,
  TrendingUp,
  Dumbbell,
  AlertCircle
} from 'lucide-react';
import { useStore } from '../store';
import { ProgressRing } from '../components';

const aiInsights = [
  "You're 80% more likely to achieve your goals when you break them into smaller tasks. Consider splitting your big reminder into daily micro-tasks!",
  "Consistency beats intensity. Your morning routine streak of 5 days is impressive - keep it going!",
  "Hydration tip: Drinking water first thing in the morning can boost your metabolism by 24%. Try it tomorrow!",
  "Your most productive hours seem to be between 9-11 AM. Schedule important tasks during this time.",
  "Remember: Progress, not perfection. Missing one workout doesn't define your fitness journey.",
  "Good sleep is the foundation of a productive day. Try setting a consistent bedtime.",
  "Your bills are well-managed! Consider setting up automatic payments for recurring items.",
  "You've completed 85% of your reminders this week. Great job staying on track!",
];

const getDailyInsight = (): string => {
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
  return aiInsights[dayOfYear % aiInsights.length];
};

export function Dashboard() {
  const { 
    reminders, 
    bills, 
    calendarEvents, 
    healthLogs, 
    meals,
    tasks,
    routines,
    setActiveSection,
    setWeather,
    weather,
    showToast,
    toggleReminderComplete,
    logWater
  } = useStore();

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (!weather) {
      setWeather({
        temp: 72,
        condition: 'Partly Cloudy',
        humidity: 45,
        wind: 8,
        forecast: [
          { day: 'Mon', temp: 70, condition: 'Sunny' },
          { day: 'Tue', temp: 68, condition: 'Cloudy' },
          { day: 'Wed', temp: 65, condition: 'Rain' },
        ],
      });
    }
  }, [weather, setWeather]);

  const todayReminders = reminders.filter(r => r.dueDate === today && !r.completed).slice(0, 5);
  const upcomingBills = bills.filter(b => b.status !== 'paid').slice(0, 3);
  const nextMeeting = calendarEvents
    .filter(e => new Date(e.startDate) >= new Date())
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())[0];
  
  const todayHealth = healthLogs.find(l => l.date === today) || { water: 0, waterGoal: 8, calories: 0, caloriesGoal: 2000, workouts: [] };
  const waterProgress = Math.min(100, (todayHealth.water / todayHealth.waterGoal) * 100);
  const calorieProgress = Math.min(100, (todayHealth.calories / todayHealth.caloriesGoal) * 100);

  const totalCalories = meals
    .filter(m => m.date === today)
    .reduce((sum, m) => sum + m.calories, 0);

  const pendingTasks = tasks.filter(t => t.status !== 'done').length;
  const completedTasks = tasks.filter(t => t.status === 'done').length;

  const overallStreak = routines.reduce((max, r) => Math.max(max, r.streak), 0);
  const aiInsight = getDailyInsight();

  const handleQuickWater = () => {
    logWater(1);
    showToast('Water logged! Stay hydrated!', 'success');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Quick Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <button 
          onClick={() => setActiveSection('reminders')}
          className="btn-primary flex items-center gap-2 h-10 px-4"
        >
          <Plus size={18} />
          Add Reminder
        </button>
        <button 
          onClick={handleQuickWater}
          className="btn-secondary flex items-center gap-2 h-10 px-4"
        >
          <Droplet size={18} className="text-cyan-400" />
          Log Water
        </button>
        <button 
          onClick={() => setActiveSection('bills')}
          className="btn-secondary flex items-center gap-2 h-10 px-4"
        >
          <Receipt size={18} className="text-red-400" />
          Add Bill
        </button>
        <button 
          onClick={() => setActiveSection('professional')}
          className="btn-secondary flex items-center gap-2 h-10 px-4"
        >
          <Calendar size={18} className="text-blue-400" />
          Add Event
        </button>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {/* Today's Reminders */}
        <div className="card p-5 md:col-span-2 row-span-2">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-cyan-500/15 flex items-center justify-center">
                <Bell className="text-cyan-400" size={22} />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Today's Reminders</h3>
                <p className="text-sm text-slate-400">{todayReminders.length} pending</p>
              </div>
            </div>
            <button 
              onClick={() => setActiveSection('reminders')}
              className="text-sm text-cyan-400 hover:text-cyan-300 font-medium"
            >
              View All
            </button>
          </div>
          
          {todayReminders.length > 0 ? (
            <div className="space-y-2">
              {todayReminders.map((reminder) => (
                <div 
                  key={reminder.id}
                  className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <button 
                    onClick={(e) => { e.stopPropagation(); toggleReminderComplete(reminder.id); }}
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all flex-shrink-0
                      ${reminder.completed ? 'bg-emerald-500 border-emerald-500' : 'border-slate-500 hover:border-cyan-400'}
                    `}
                  >
                    {reminder.completed && <CheckCircle2 size={14} className="text-white" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`font-medium truncate ${reminder.completed ? 'line-through text-slate-500' : ''}`}>
                      {reminder.title}
                    </p>
                    {reminder.time && (
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <Clock size={12} />
                        {reminder.time}
                      </p>
                    )}
                  </div>
                  <span className={`badge text-xs px-2 py-1 flex-shrink-0 ${
                    reminder.priority === 'high' ? 'bg-red-500/20 text-red-400' :
                    reminder.priority === 'medium' ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'
                  }`}>
                    {reminder.priority}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 size={32} className="text-emerald-400" />
              </div>
              <p className="text-slate-400 font-medium">All caught up!</p>
              <p className="text-sm text-slate-500 mt-1">No pending reminders for today.</p>
            </div>
          )}
        </div>

        {/* Weather Card */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-amber-500/15 flex items-center justify-center">
                <CloudSun className="text-amber-400" size={22} />
              </div>
              <h3 className="font-semibold">Weather</h3>
            </div>
          </div>
          
          <div className="flex items-center gap-4 mb-4">
            <span className="text-5xl font-bold font-mono text-white">{weather?.temp || 72}°</span>
            <div>
              <p className="text-lg font-medium">{weather?.condition || 'Partly Cloudy'}</p>
              <p className="text-sm text-slate-400">Humidity: {weather?.humidity || 45}%</p>
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-2">
            {weather?.forecast.map((day) => (
              <div key={day.day} className="text-center p-2.5 rounded-xl bg-slate-800/50">
                <p className="text-xs text-slate-500 font-medium">{day.day}</p>
                <p className="font-semibold mt-1">{day.temp}°</p>
              </div>
            ))}
          </div>
        </div>

        {/* Health Summary */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-purple-500/15 flex items-center justify-center">
                <Heart className="text-purple-400" size={22} />
              </div>
              <div>
                <h3 className="font-semibold">Health</h3>
                <p className="text-xs text-slate-400">Today's summary</p>
              </div>
            </div>
            <button 
              onClick={() => setActiveSection('health')}
              className="text-sm text-cyan-400 hover:text-cyan-300 font-medium"
            >
              Details
            </button>
          </div>
          
          <div className="flex items-center gap-5">
            <div className="flex flex-col items-center">
              <ProgressRing progress={waterProgress} size={75}>
                <Droplet size={22} className="text-cyan-400" />
              </ProgressRing>
              <p className="text-sm font-medium mt-2">{todayHealth.water}/{todayHealth.waterGoal}</p>
              <p className="text-xs text-slate-500">glasses</p>
            </div>
            
            <div className="flex-1 space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-slate-400">Calories</span>
                  <span className="text-slate-300">{totalCalories}/{todayHealth.caloriesGoal}</span>
                </div>
                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full transition-all duration-500"
                    style={{ width: `${calorieProgress}%` }}
                  />
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/50">
                  <Dumbbell size={16} className="text-emerald-400" />
                  <span className="text-sm font-medium">{todayHealth.workouts?.length || 0}</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/50">
                  <TrendingUp size={16} className="text-amber-400" />
                  <span className="text-sm font-medium">{overallStreak}d</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bills Due */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-red-500/15 flex items-center justify-center">
                <Receipt className="text-red-400" size={22} />
              </div>
              <div>
                <h3 className="font-semibold">Bills Due</h3>
                <p className="text-xs text-slate-400">{upcomingBills.length} upcoming</p>
              </div>
            </div>
          </div>
          
          {upcomingBills.length > 0 ? (
            <div className="space-y-2">
              {upcomingBills.map((bill) => (
                <div key={bill.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50">
                  <div>
                    <p className="font-medium text-sm">{bill.name}</p>
                    <p className="text-xs text-slate-500">{new Date(bill.dueDate).toLocaleDateString()}</p>
                  </div>
                  <span className="font-mono font-bold text-red-400">${bill.amount}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-500 text-center py-6 text-sm">No upcoming bills</p>
          )}
        </div>

        {/* Next Meeting */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-blue-500/15 flex items-center justify-center">
                <Calendar className="text-blue-400" size={22} />
              </div>
              <div>
                <h3 className="font-semibold">Next Meeting</h3>
                <p className="text-xs text-slate-400">{nextMeeting ? 'Upcoming' : 'No meetings'}</p>
              </div>
            </div>
          </div>
          
          {nextMeeting ? (
            <div className="p-4 rounded-xl bg-slate-800/50">
              <p className="font-semibold text-lg">{nextMeeting.title}</p>
              <p className="text-sm text-slate-400 mt-1">
                {new Date(nextMeeting.startDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                {' at '}
                {new Date(nextMeeting.startDate).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
              </p>
              {nextMeeting.location && (
                <p className="text-sm text-slate-500 mt-1">{nextMeeting.location}</p>
              )}
              <span className={`badge text-xs px-2 py-1 mt-3 inline-block ${
                nextMeeting.type === 'meeting' ? 'bg-blue-500/20 text-blue-400' :
                nextMeeting.type === 'deadline' ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'
              }`}>
                {nextMeeting.type}
              </span>
            </div>
          ) : (
            <div className="text-center py-6">
              <Calendar size={32} className="mx-auto text-slate-600 mb-3" />
              <p className="text-slate-500 text-sm">No meetings scheduled</p>
            </div>
          )}
        </div>

        {/* AI Insight */}
        <div className="card p-5 md:col-span-2 bg-gradient-to-br from-cyan-500/10 to-purple-500/10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-11 h-11 rounded-xl gradient-bg flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Sparkles className="text-white" size={22} />
            </div>
            <div>
              <h3 className="font-semibold text-lg">AI Insight</h3>
              <p className="text-xs text-slate-400">Powered by LifeOS AI</p>
            </div>
          </div>
          
          <p className="text-slate-300 leading-relaxed">
            {aiInsight}
          </p>
          
          <div className="flex items-center gap-6 mt-5 pt-4 border-t border-white/10">
            <div className="flex items-center gap-2 text-sm">
              <TrendingUp size={16} className="text-emerald-400" />
              <span className="text-slate-400">{completedTasks} completed</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <AlertCircle size={16} className="text-amber-400" />
              <span className="text-slate-400">{pendingTasks} pending</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
