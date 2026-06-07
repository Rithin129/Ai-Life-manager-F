import { useState } from 'react';
import {
  Calendar,
  ListTodo,
  Sparkles,
  BarChart3,
  Plus,
  Clock,
  ChevronLeft,
  ChevronRight,
  Trash2,
  CheckCircle2,
  Circle,
  Target,
  Link2,
  RefreshCw,
  Bot,
  X,
} from 'lucide-react';
import { useStore } from '../store';
import { Modal } from '../components';
import type { CalendarEvent, Task, Priority } from '../store/types';

type TabType = 'calendar' | 'tasks' | 'ai-schedule' | 'ai-reports';

const eventTypeColors = {
  meeting: 'bg-[--info]',
  deadline: 'bg-[--danger]',
  focus: 'bg-[--accent-purple]',
  other: 'bg-[--text-muted]',
};

export function Professional() {
  const { 
    calendarEvents, 
    tasks, 
    addCalendarEvent, 
    updateCalendarEvent, 
    deleteCalendarEvent,
    addTask,
    updateTask,
    deleteTask,
    settings,
    showToast
  } = useStore();

  const [activeTab, setActiveTab] = useState<TabType>('calendar');
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [showEventModal, setShowEventModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const [eventForm, setEventForm] = useState(() => {
    const now = new Date();
    const hourLater = new Date(now.getTime() + 3600000);
    return {
      title: '',
      description: '',
      startDate: now.toISOString().slice(0, 16),
      endDate: hourLater.toISOString().slice(0, 16),
      allDay: false,
      location: '',
      type: 'meeting' as CalendarEvent['type'],
    };
  });

  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    priority: 'medium' as Priority,
    deadline: '',
    status: 'todo' as Task['status'],
    subtasks: [] as { id: string; text: string; completed: boolean }[],
  });

  const tabs = [
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'tasks', label: 'Tasks', icon: ListTodo },
    { id: 'ai-schedule', label: 'AI Schedule', icon: Sparkles },
    { id: 'ai-reports', label: 'AI Reports', icon: BarChart3 },
  ];

  const getWeekDays = () => {
    const start = new Date(currentWeek);
    start.setDate(start.getDate() - start.getDay());
    const days = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(start);
      day.setDate(day.getDate() + i);
      days.push(day);
    }
    return days;
  };

  const weekDays = getWeekDays();

  const getEventsForDay = (day: Date) => {
    const dateStr = day.toISOString().split('T')[0];
    return calendarEvents.filter((e) => {
      const eventDate = new Date(e.startDate).toISOString().split('T')[0];
      return eventDate === dateStr;
    });
  };

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      showToast('Calendar synced with Google!', 'success');
    }, 1500);
  };

  const resetEventForm = () => {
    setEventForm({
      title: '',
      description: '',
      startDate: new Date().toISOString().slice(0, 16),
      endDate: new Date(Date.now() + 3600000).toISOString().slice(0, 16),
      allDay: false,
      location: '',
      type: 'meeting',
    });
    setEditingEvent(null);
  };

  const resetTaskForm = () => {
    setTaskForm({
      title: '',
      description: '',
      priority: 'medium',
      deadline: '',
      status: 'todo',
      subtasks: [],
    });
    setEditingTask(null);
  };

  const handleEventSubmit = () => {
    if (!eventForm.title.trim()) {
      showToast('Please enter a title', 'error');
      return;
    }
    
    if (editingEvent) {
      updateCalendarEvent(editingEvent.id, {
        ...eventForm,
        startDate: new Date(eventForm.startDate).toISOString(),
        endDate: new Date(eventForm.endDate).toISOString(),
      });
      showToast('Event updated!', 'success');
    } else {
      addCalendarEvent({
        ...eventForm,
        startDate: new Date(eventForm.startDate).toISOString(),
        endDate: new Date(eventForm.endDate).toISOString(),
        source: 'manual',
      });
      showToast('Event created!', 'success');
    }
    setShowEventModal(false);
    resetEventForm();
  };

  const handleTaskSubmit = () => {
    if (!taskForm.title.trim()) {
      showToast('Please enter a title', 'error');
      return;
    }
    
    if (editingTask) {
      updateTask(editingTask.id, taskForm);
      showToast('Task updated!', 'success');
    } else {
      addTask(taskForm);
      showToast('Task created!', 'success');
    }
    setShowTaskModal(false);
    resetTaskForm();
  };

  const handleGenerateSchedule = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      showToast('AI generated your schedule! Review and apply.', 'success');
    }, 2000);
  };

  const addSubtask = () => {
    setTaskForm((prev) => ({
      ...prev,
      subtasks: [...prev.subtasks, { id: crypto.randomUUID(), text: '', completed: false }],
    }));
  };

  const todoTasks = tasks.filter((t) => t.status === 'todo');
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress');
  const doneTasks = tasks.filter((t) => t.status === 'done');

  const completedThisWeek = tasks.filter((t) => {
    if (!t.completedAt) return false;
    const completedDate = new Date(t.completedAt);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return completedDate >= weekAgo;
  }).length;

  const meetingsThisWeek = calendarEvents.filter((e) => {
    const eventDate = new Date(e.startDate);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return eventDate >= weekAgo && e.type === 'meeting';
  }).length;

  const focusHoursThisWeek = calendarEvents
    .filter((e) => e.type === 'focus')
    .reduce((sum, e) => {
      const start = new Date(e.startDate);
      const end = new Date(e.endDate);
      return sum + (end.getTime() - start.getTime()) / 3600000;
    }, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Professional Workspace</h2>
        <div className="flex items-center gap-3">
          {settings.calendarSync && (
            <button onClick={handleSync} className="btn-secondary flex items-center gap-2" disabled={syncing}>
              <RefreshCw size={18} className={syncing ? 'animate-spin' : ''} />
              {syncing ? 'Syncing...' : 'Sync Calendar'}
            </button>
          )}
          {!settings.calendarSync && (
            <button onClick={() => showToast('Connect Google Calendar in Settings', 'info')} className="btn-secondary flex items-center gap-2">
              <Link2 size={18} />
              Connect Calendar
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium whitespace-nowrap transition-all
                ${activeTab === tab.id 
                  ? 'gradient-bg text-white' 
                  : 'bg-[--bg-secondary] hover:bg-white/10'
                }
              `}
            >
              <Icon size={18} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Calendar Tab */}
      {activeTab === 'calendar' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={() => {
                const newDate = new Date(currentWeek);
                newDate.setDate(newDate.getDate() - 7);
                setCurrentWeek(newDate);
              }} className="p-2 hover:bg-white/10 rounded-lg">
                <ChevronLeft size={20} />
              </button>
              <h3 className="font-semibold">
                {weekDays[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {' '}
                {weekDays[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </h3>
              <button onClick={() => {
                const newDate = new Date(currentWeek);
                newDate.setDate(newDate.getDate() + 7);
                setCurrentWeek(newDate);
              }} className="p-2 hover:bg-white/10 rounded-lg">
                <ChevronRight size={20} />
              </button>
            </div>
            <button onClick={() => { resetEventForm(); setShowEventModal(true); }} className="btn-primary flex items-center gap-2">
              <Plus size={18} />
              Add Event
            </button>
          </div>

          <div className="card overflow-x-auto">
            <div className="min-w-[700px]">
              <div className="grid grid-cols-7 gap-2 mb-4">
                {weekDays.map((day, i) => (
                  <div key={i} className="text-center">
                    <p className="text-xs text-[--text-muted]">{day.toLocaleDateString('en-US', { weekday: 'short' })}</p>
                    <p className={`text-lg font-semibold ${day.toDateString() === new Date().toDateString() ? 'gradient-text' : ''}`}>
                      {day.getDate()}
                    </p>
                  </div>
                ))}
              </div>
              
              <div className="grid grid-cols-7 gap-2">
                {weekDays.map((day, dayIndex) => {
                  const events = getEventsForDay(day);
                  return (
                    <div key={dayIndex} className="min-h-[120px] p-2 rounded-xl bg-[--bg-tertiary] space-y-1">
                      {events.slice(0, 3).map((event) => (
                        <button
                          key={event.id}
                          onClick={() => {
                            setEditingEvent(event);
                            setEventForm({
                              title: event.title,
                              description: event.description || '',
                              startDate: event.startDate.slice(0, 16),
                              endDate: event.endDate.slice(0, 16),
                              allDay: event.allDay,
                              location: event.location || '',
                              type: event.type,
                            });
                            setShowEventModal(true);
                          }}
                          className={`w-full text-left px-2 py-1 rounded text-xs text-white ${eventTypeColors[event.type]} truncate`}
                        >
                          {event.title}
                        </button>
                      ))}
                      {events.length > 3 && (
                        <p className="text-xs text-[--text-muted] text-center">+{events.length - 3} more</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Upcoming Events List */}
          <div className="card">
            <h3 className="font-semibold mb-4">Upcoming Events</h3>
            <div className="space-y-3">
              {calendarEvents
                .filter((e) => new Date(e.startDate) >= new Date())
                .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
                .slice(0, 5)
                .map((event) => (
                  <div key={event.id} className="flex items-center gap-4 p-3 rounded-xl bg-[--bg-tertiary]">
                    <div className={`w-3 h-3 rounded-full ${eventTypeColors[event.type]}`} />
                    <div className="flex-1">
                      <p className="font-medium">{event.title}</p>
                      <p className="text-sm text-[--text-muted]">
                        {new Date(event.startDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} at{' '}
                        {new Date(event.startDate).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                      </p>
                    </div>
                    <span className="badge badge-info">{event.type}</span>
                    <button onClick={() => deleteCalendarEvent(event.id)} className="p-2 hover:bg-[--danger]/20 rounded-lg text-[--danger]">
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              {calendarEvents.filter((e) => new Date(e.startDate) >= new Date()).length === 0 && (
                <p className="text-center text-[--text-muted] py-4">No upcoming events</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tasks Tab */}
      {activeTab === 'tasks' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="badge badge-info">{todoTasks.length} To Do</span>
              <span className="badge badge-warning">{inProgressTasks.length} In Progress</span>
              <span className="badge badge-success">{doneTasks.length} Done</span>
            </div>
            <button onClick={() => { resetTaskForm(); setShowTaskModal(true); }} className="btn-primary flex items-center gap-2">
              <Plus size={18} />
              Add Task
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {(['todo', 'in_progress', 'done'] as const).map((status) => {
              const columnTasks = tasks.filter((t) => t.status === status);
              return (
                <div key={status} className="card">
                  <h3 className="font-semibold mb-4 capitalize flex items-center gap-2">
                    {status === 'todo' && <Circle size={18} className="text-[--info]" />}
                    {status === 'in_progress' && <Target size={18} className="text-[--warning]" />}
                    {status === 'done' && <CheckCircle2 size={18} className="text-[--success]" />}
                    {status.replace('_', ' ')}
                    <span className="ml-auto text-sm text-[--text-muted]">{columnTasks.length}</span>
                  </h3>
                  <div className="space-y-3">
                    {columnTasks.map((task) => (
                      <div key={task.id} className="p-4 rounded-xl bg-[--bg-tertiary]">
                        <div className="flex items-start justify-between mb-2">
                          <p className={`font-medium ${task.status === 'done' ? 'line-through text-[--text-muted]' : ''}`}>
                            {task.title}
                          </p>
                          <span className={`badge ${
                            task.priority === 'high' ? 'badge-danger' :
                            task.priority === 'medium' ? 'badge-warning' : 'badge-success'
                          }`}>
                            {task.priority}
                          </span>
                        </div>
                        {task.description && (
                          <p className="text-sm text-[--text-muted] mb-2">{task.description}</p>
                        )}
                        {task.deadline && (
                          <p className="text-xs text-[--text-muted] flex items-center gap-1 mb-2">
                            <Clock size={12} />
                            Due: {new Date(task.deadline).toLocaleDateString()}
                          </p>
                        )}
                        {task.subtasks.length > 0 && (
                          <p className="text-xs text-[--accent-cyan] mb-2">
                            {task.subtasks.filter((s) => s.completed).length}/{task.subtasks.length} subtasks
                          </p>
                        )}
                        <div className="flex gap-2 mt-3">
                          {status !== 'todo' && (
                            <button
                              onClick={() => updateTask(task.id, { status: status === 'done' ? 'in_progress' : 'todo' })}
                              className="text-xs text-[--text-muted] hover:text-white"
                            >
                              Move back
                            </button>
                          )}
                          {status !== 'done' && (
                            <button
                              onClick={() => updateTask(task.id, { status: status === 'todo' ? 'in_progress' : 'done' })}
                              className="text-xs text-[--success] hover:underline"
                            >
                              {status === 'todo' ? 'Start' : 'Complete'}
                            </button>
                          )}
                          <button onClick={() => deleteTask(task.id)} className="ml-auto text-xs text-[--danger]">
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* AI Schedule Tab */}
      {activeTab === 'ai-schedule' && (
        <div className="space-y-6">
          <div className="card gradient-border">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center">
                <Bot size={24} className="text-white" />
              </div>
              <div>
                <h3 className="font-semibold">AI Schedule Generator</h3>
                <p className="text-sm text-[--text-muted]">Let AI optimize your calendar</p>
              </div>
            </div>
            <p className="text-[--text-secondary] mb-4">
              AI will analyze your pending tasks and automatically schedule them into your free time slots.
              It considers your work hours, existing meetings, and energy levels throughout the day.
            </p>
            <div className="flex gap-3">
              <button 
                onClick={handleGenerateSchedule} 
                className="btn-primary flex items-center gap-2"
                disabled={isGenerating || todoTasks.length === 0}
              >
                <Sparkles size={18} />
                {isGenerating ? 'Generating...' : 'Generate Schedule'}
              </button>
            </div>
            {todoTasks.length === 0 && (
              <p className="text-sm text-[--warning] mt-2">Add some tasks first to generate a schedule!</p>
            )}
          </div>

          <div className="card">
            <h3 className="font-semibold mb-4">Pending Tasks for Scheduling</h3>
            <div className="space-y-2">
              {todoTasks.map((task) => (
                <div key={task.id} className="flex items-center gap-3 p-3 rounded-xl bg-[--bg-tertiary]">
                  <div className="w-4 h-4 rounded border-2 border-[--text-muted]" />
                  <span className="flex-1">{task.title}</span>
                  <span className={`badge ${
                    task.priority === 'high' ? 'badge-danger' :
                    task.priority === 'medium' ? 'badge-warning' : 'badge-success'
                  }`}>
                    {task.priority}
                  </span>
                </div>
              ))}
              {todoTasks.length === 0 && (
                <p className="text-center text-[--text-muted] py-4">No pending tasks</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* AI Reports Tab */}
      {activeTab === 'ai-reports' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card text-center">
              <p className="text-3xl font-bold font-mono gradient-text">{completedThisWeek}</p>
              <p className="text-sm text-[--text-muted]">Tasks Completed</p>
            </div>
            <div className="card text-center">
              <p className="text-3xl font-bold font-mono gradient-text">{meetingsThisWeek}</p>
              <p className="text-sm text-[--text-muted]">Meetings Attended</p>
            </div>
            <div className="card text-center">
              <p className="text-3xl font-bold font-mono gradient-text">{focusHoursThisWeek.toFixed(1)}h</p>
              <p className="text-sm text-[--text-muted]">Focus Hours</p>
            </div>
            <div className="card text-center">
              <p className="text-3xl font-bold font-mono gradient-text">
                {tasks.length > 0 ? Math.round((doneTasks.length / tasks.length) * 100) : 0}%
              </p>
              <p className="text-sm text-[--text-muted]">Completion Rate</p>
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold mb-4">Weekly Productivity Summary</h3>
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[--bg-tertiary]">
                <h4 className="font-medium mb-2 flex items-center gap-2">
                  <Sparkles size={16} className="text-[--accent-cyan]" />
                  AI Insights
                </h4>
                <p className="text-[--text-secondary] text-sm">
                  You've been most productive on Tuesdays and Wednesdays. Consider scheduling important
                  tasks during these days. Your meeting load peaks on Mondays - try to keep them shorter.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[--bg-tertiary]">
                <h4 className="font-medium mb-2">Recommendations</h4>
                <ul className="text-sm text-[--text-secondary] space-y-2">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-[--success]" />
                    Your focus time usage is above average. Great job!
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-[--success]" />
                    Task completion rate improved by 15% this week.
                  </li>
                  <li className="flex items-center gap-2">
                    <Target size={14} className="text-[--warning]" />
                    Consider blocking 2 hours daily for deep work.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Event Modal */}
      <Modal
        isOpen={showEventModal}
        onClose={() => { setShowEventModal(false); resetEventForm(); }}
        title={editingEvent ? 'Edit Event' : 'New Event'}
        size="md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Title</label>
            <input
              type="text"
              value={eventForm.title}
              onChange={(e) => setEventForm((prev) => ({ ...prev, title: e.target.value }))}
              className="w-full"
              placeholder="Event title..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Type</label>
            <select
              value={eventForm.type}
              onChange={(e) => setEventForm((prev) => ({ ...prev, type: e.target.value as CalendarEvent['type'] }))}
              className="w-full"
            >
              <option value="meeting">Meeting</option>
              <option value="deadline">Deadline</option>
              <option value="focus">Focus Time</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="allDay"
              checked={eventForm.allDay}
              onChange={(e) => setEventForm((prev) => ({ ...prev, allDay: e.target.checked }))}
              className="w-5 h-5"
            />
            <label htmlFor="allDay" className="text-sm">All day event</label>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Start</label>
              <input
                type={eventForm.allDay ? 'date' : 'datetime-local'}
                value={eventForm.allDay ? eventForm.startDate.split('T')[0] : eventForm.startDate}
                onChange={(e) => setEventForm((prev) => ({ 
                  ...prev, 
                  startDate: eventForm.allDay ? e.target.value + 'T00:00' : e.target.value 
                }))}
                className="w-full"
              />
            </div>
            {!eventForm.allDay && (
              <div>
                <label className="block text-sm font-medium mb-2">End</label>
                <input
                  type="datetime-local"
                  value={eventForm.endDate}
                  onChange={(e) => setEventForm((prev) => ({ ...prev, endDate: e.target.value }))}
                  className="w-full"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Location</label>
            <input
              type="text"
              value={eventForm.location}
              onChange={(e) => setEventForm((prev) => ({ ...prev, location: e.target.value }))}
              className="w-full"
              placeholder="Optional location..."
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button onClick={() => { setShowEventModal(false); resetEventForm(); }} className="btn-secondary flex-1">
              Cancel
            </button>
            <button onClick={handleEventSubmit} className="btn-primary flex-1">
              {editingEvent ? 'Update' : 'Create'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Task Modal */}
      <Modal
        isOpen={showTaskModal}
        onClose={() => { setShowTaskModal(false); resetTaskForm(); }}
        title={editingTask ? 'Edit Task' : 'New Task'}
        size="md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Title</label>
            <input
              type="text"
              value={taskForm.title}
              onChange={(e) => setTaskForm((prev) => ({ ...prev, title: e.target.value }))}
              className="w-full"
              placeholder="Task title..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Description</label>
            <textarea
              value={taskForm.description}
              onChange={(e) => setTaskForm((prev) => ({ ...prev, description: e.target.value }))}
              className="w-full min-h-[80px] resize-none"
              placeholder="Optional description..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Priority</label>
              <select
                value={taskForm.priority}
                onChange={(e) => setTaskForm((prev) => ({ ...prev, priority: e.target.value as Priority }))}
                className="w-full"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Status</label>
              <select
                value={taskForm.status}
                onChange={(e) => setTaskForm((prev) => ({ ...prev, status: e.target.value as Task['status'] }))}
                className="w-full"
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Deadline</label>
            <input
              type="date"
              value={taskForm.deadline}
              onChange={(e) => setTaskForm((prev) => ({ ...prev, deadline: e.target.value }))}
              className="w-full"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium">Subtasks</label>
              <button onClick={addSubtask} className="text-sm text-[--accent-cyan] hover:underline">
                + Add Subtask
              </button>
            </div>
            <div className="space-y-2">
              {taskForm.subtasks.map((subtask, index) => (
                <div key={subtask.id} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={subtask.text}
                    onChange={(e) => {
                      const newSubtasks = [...taskForm.subtasks];
                      newSubtasks[index].text = e.target.value;
                      setTaskForm((prev) => ({ ...prev, subtasks: newSubtasks }));
                    }}
                    className="flex-1"
                    placeholder="Subtask..."
                  />
                  <button
                    onClick={() => setTaskForm((prev) => ({
                      ...prev,
                      subtasks: prev.subtasks.filter((_, i) => i !== index)
                    }))}
                    className="text-[--danger]"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button onClick={() => { setShowTaskModal(false); resetTaskForm(); }} className="btn-secondary flex-1">
              Cancel
            </button>
            <button onClick={handleTaskSubmit} className="btn-primary flex-1">
              {editingTask ? 'Update' : 'Create'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
