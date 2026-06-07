import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type {
  UserProfile,
  AppSettings,
  Reminder,
  DailyRoutine,
  Template,
  CalendarEvent,
  Task,
  HealthLog,
  Meal,
  Bill,
  Car,
  Subscription,
  TravelItem,
  Note,
  SecureItem,
  GameStats,
  WeatherData,
  ViewMode,
  RoutineItem,
} from './types';

interface AppState {
  user: UserProfile;
  settings: AppSettings;
  reminders: Reminder[];
  routines: DailyRoutine[];
  templates: Template[];
  calendarEvents: CalendarEvent[];
  tasks: Task[];
  healthLogs: HealthLog[];
  meals: Meal[];
  bills: Bill[];
  cars: Car[];
  subscriptions: Subscription[];
  travelItems: TravelItem[];
  notes: Note[];
  secureItems: SecureItem[];
  gameStats: GameStats;
  weather: WeatherData | null;
  viewMode: ViewMode;
  sidebarOpen: boolean;
  activeSection: string;
  toasts: { id: string; message: string; type: 'success' | 'error' | 'info' }[];

  setViewMode: (mode: ViewMode) => void;
  setSidebarOpen: (open: boolean) => void;
  setActiveSection: (section: string) => void;
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
  dismissToast: (id: string) => void;

  addReminder: (reminder: Omit<Reminder, 'id' | 'createdAt'>) => void;
  updateReminder: (id: string, updates: Partial<Reminder>) => void;
  deleteReminder: (id: string) => void;
  toggleReminderComplete: (id: string) => void;

  addRoutineItem: (routineId: string, item: Omit<RoutineItem, 'id'>) => void;
  toggleRoutineItem: (routineId: string, itemId: string) => void;
  updateRoutineStreak: (routineId: string) => void;

  addTemplate: (template: Omit<Template, 'id'>) => void;
  deleteTemplate: (id: string) => void;

  addCalendarEvent: (event: Omit<CalendarEvent, 'id' | 'createdAt'>) => void;
  updateCalendarEvent: (id: string, updates: Partial<CalendarEvent>) => void;
  deleteCalendarEvent: (id: string) => void;

  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;

  logWater: (amount: number) => void;
  logCalories: (amount: number) => void;
  logSleep: (hours: number) => void;
  addWorkout: (workout: Omit<HealthLog['workouts'][0], 'id'>) => void;
  addMeal: (meal: Omit<Meal, 'id'>) => void;

  addBill: (bill: Omit<Bill, 'id' | 'createdAt'>) => void;
  updateBill: (id: string, updates: Partial<Bill>) => void;
  deleteBill: (id: string) => void;
  markBillPaid: (id: string) => void;

  addCar: (car: Omit<Car, 'id' | 'maintenanceLogs'>) => void;
  updateCar: (id: string, updates: Partial<Car>) => void;
  deleteCar: (id: string) => void;
  addMaintenanceLog: (carId: string, log: Omit<Car['maintenanceLogs'][0], 'id' | 'carId'>) => void;

  addSubscription: (subscription: Omit<Subscription, 'id'>) => void;
  updateSubscription: (id: string, updates: Partial<Subscription>) => void;
  deleteSubscription: (id: string) => void;

  addTravelItem: (item: Omit<TravelItem, 'id'>) => void;
  updateTravelItem: (id: string, updates: Partial<TravelItem>) => void;
  deleteTravelItem: (id: string) => void;

  addNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;

  addSecureItem: (item: Omit<SecureItem, 'id' | 'createdAt'>) => void;
  updateSecureItem: (id: string, updates: Partial<SecureItem>) => void;
  deleteSecureItem: (id: string) => void;

  updateGameStats: (game: keyof GameStats, stats: Partial<GameStats[keyof GameStats]>) => void;

  setWeather: (weather: WeatherData) => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
}

const initialRoutines: DailyRoutine[] = [
  {
    id: 'morning',
    name: 'Morning Routine',
    items: [
      { id: 'wake', text: 'Wake up', completed: false, time: '7:00 AM' },
      { id: 'hydrate', text: 'Drink water', completed: false },
      { id: 'stretch', text: 'Stretch/Meditate', completed: false },
      { id: 'breakfast', text: 'Healthy breakfast', completed: false },
    ],
    streak: 0,
    bestStreak: 0,
    lastCompleted: '',
  },
  {
    id: 'hydration',
    name: 'Hydration Goal',
    items: [],
    streak: 0,
    bestStreak: 0,
    lastCompleted: '',
  },
  {
    id: 'workout',
    name: 'Daily Workout',
    items: [
      { id: 'exercise', text: 'Exercise', completed: false },
      { id: 'vitamins', text: 'Take vitamins', completed: false },
    ],
    streak: 0,
    bestStreak: 0,
    lastCompleted: '',
  },
  {
    id: 'evening',
    name: 'Evening Routine',
    items: [
      { id: 'review', text: 'Review day', completed: false },
      { id: 'prepare', text: 'Prepare for tomorrow', completed: false },
      { id: 'sleep', text: 'Sleep by 10 PM', completed: false },
    ],
    streak: 0,
    bestStreak: 0,
    lastCompleted: '',
  },
];

const initialTemplates: Template[] = [
  { id: '1', name: 'Grocery List', category: 'household', title: 'Weekly Groceries', checklist: ['Milk', 'Eggs', 'Bread', 'Vegetables', 'Fruits'], recurrence: 'weekly', notificationType: 'sound', priority: 'low' },
  { id: '2', name: 'Rent Due', category: 'bills', title: 'Monthly Rent', description: 'Rent payment due', checklist: [], recurrence: 'monthly', notificationType: 'sound', priority: 'high' },
  { id: '3', name: 'Oil Change', category: 'car', title: 'Oil Change', description: 'Change oil and filter', checklist: [], recurrence: 'monthly', notificationType: 'vibrate', priority: 'medium' },
  { id: '4', name: 'Tire Rotation', category: 'car', title: 'Tire Rotation', checklist: [], recurrence: 'monthly', notificationType: 'vibrate', priority: 'medium' },
  { id: '5', name: 'Flight Check-in', category: 'travel', title: 'Online Check-in', description: 'Complete online check-in 24h before flight', checklist: [], recurrence: 'none', notificationType: 'sound', priority: 'high' },
  { id: '6', name: 'Workout Schedule', category: 'health', title: 'Daily Workout', checklist: ['Warm up', 'Main workout', 'Cool down', 'Stretch'], recurrence: 'daily', notificationType: 'vibrate', priority: 'medium' },
  { id: '7', name: 'Filter Replacement', category: 'household', title: 'Replace Air Filter', description: 'HVAC air filter replacement', checklist: [], recurrence: 'monthly', notificationType: 'silent', priority: 'low' },
  { id: '8', name: 'Car Inspection', category: 'car', title: 'Annual Car Inspection', checklist: [], recurrence: 'yearly', notificationType: 'sound', priority: 'high' },
  { id: '9', name: 'Subscription Renewal', category: 'subscriptions', title: 'Subscription Renewal', checklist: [], recurrence: 'monthly', notificationType: 'vibrate', priority: 'medium' },
  { id: '10', name: 'Annual Review', category: 'professional', title: 'Annual Performance Review', checklist: [], recurrence: 'yearly', notificationType: 'sound', priority: 'high' },
];

const initialGameStats: GameStats = {
  memoryMatch: { bestTime: 0, gamesPlayed: 0, streak: 0, lastPlayed: '' },
  mathSprint: { bestScore: 0, gamesPlayed: 0, streak: 0, lastPlayed: '' },
  wordScramble: { bestScore: 0, gamesPlayed: 0, streak: 0, lastPlayed: '' },
};

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      user: {
        id: uuidv4(),
        name: 'Alex Johnson',
        email: 'alex.johnson@example.com',
        createdAt: new Date().toISOString(),
      },
      settings: {
        aiMode: 'suggestions',
        notifications: true,
        theme: 'dark',
        language: 'en',
        calendarSync: false,
        gmailSync: false,
      },
      reminders: [],
      routines: initialRoutines,
      templates: initialTemplates,
      calendarEvents: [],
      tasks: [],
      healthLogs: [],
      meals: [],
      bills: [],
      cars: [],
      subscriptions: [],
      travelItems: [],
      notes: [],
      secureItems: [],
      gameStats: initialGameStats,
      weather: null,
      viewMode: 'desktop',
      sidebarOpen: false,
      activeSection: 'dashboard',
      toasts: [],

      setViewMode: (mode) => set({ viewMode: mode }),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setActiveSection: (section) => set({ activeSection: section }),

      showToast: (message, type) => {
        const id = uuidv4();
        set((state) => ({ toasts: [...state.toasts, { id, message, type }] }));
        setTimeout(() => get().dismissToast(id), 3000);
      },
      dismissToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

      addReminder: (reminder) =>
        set((state) => ({
          reminders: [...state.reminders, { ...reminder, id: uuidv4(), createdAt: new Date().toISOString() }],
        })),

      updateReminder: (id, updates) =>
        set((state) => ({
          reminders: state.reminders.map((r) => (r.id === id ? { ...r, ...updates } : r)),
        })),

      deleteReminder: (id) =>
        set((state) => ({
          reminders: state.reminders.filter((r) => r.id !== id),
        })),

      toggleReminderComplete: (id) =>
        set((state) => ({
          reminders: state.reminders.map((r) =>
            r.id === id ? { ...r, completed: !r.completed, completedAt: !r.completed ? new Date().toISOString() : undefined } : r
          ),
        })),

      addRoutineItem: (routineId, item) =>
        set((state) => ({
          routines: state.routines.map((r) =>
            r.id === routineId ? { ...r, items: [...r.items, { ...item, id: uuidv4() }] } : r
          ),
        })),

      toggleRoutineItem: (routineId, itemId) =>
        set((state) => {
          const routines = state.routines.map((r) => {
            if (r.id !== routineId) return r;
            const items = r.items.map((i) => (i.id === itemId ? { ...i, completed: !i.completed } : i));
            const allCompleted = items.every((i) => i.completed);
            const streak = allCompleted ? r.streak + 1 : 0;
            const bestStreak = Math.max(r.bestStreak, streak);
            return {
              ...r,
              items,
              streak,
              bestStreak,
              lastCompleted: allCompleted ? new Date().toISOString() : r.lastCompleted,
            };
          });
          return { routines };
        }),

      updateRoutineStreak: (routineId) => set((state) => ({
        routines: state.routines.map((r) =>
          r.id === routineId ? { ...r, streak: 0 } : r
        ),
      })),

      addTemplate: (template) =>
        set((state) => ({
          templates: [...state.templates, { ...template, id: uuidv4() }],
        })),

      deleteTemplate: (id) =>
        set((state) => ({
          templates: state.templates.filter((t) => t.id !== id),
        })),

      addCalendarEvent: (event) =>
        set((state) => ({
          calendarEvents: [...state.calendarEvents, { ...event, id: uuidv4(), createdAt: new Date().toISOString() }],
        })),

      updateCalendarEvent: (id, updates) =>
        set((state) => ({
          calendarEvents: state.calendarEvents.map((e) => (e.id === id ? { ...e, ...updates } : e)),
        })),

      deleteCalendarEvent: (id) =>
        set((state) => ({
          calendarEvents: state.calendarEvents.filter((e) => e.id !== id),
        })),

      addTask: (task) =>
        set((state) => ({
          tasks: [...state.tasks, { ...task, id: uuidv4(), createdAt: new Date().toISOString() }],
        })),

      updateTask: (id, updates) =>
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        })),

      deleteTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== id),
        })),

      logWater: (amount) => {
        const today = new Date().toISOString().split('T')[0];
        set((state) => {
          const logs = [...state.healthLogs];
          const existingIndex = logs.findIndex((l) => l.date === today);
          if (existingIndex >= 0) {
            logs[existingIndex] = { ...logs[existingIndex], water: logs[existingIndex].water + amount };
          } else {
            logs.push({ id: uuidv4(), date: today, water: amount, waterGoal: 8, calories: 0, caloriesGoal: 2000, sleep: 0, sleepGoal: 8, workouts: [] });
          }
          return { healthLogs: logs };
        });
      },

      logCalories: (amount) => {
        const today = new Date().toISOString().split('T')[0];
        set((state) => {
          const logs = [...state.healthLogs];
          const existingIndex = logs.findIndex((l) => l.date === today);
          if (existingIndex >= 0) {
            logs[existingIndex] = { ...logs[existingIndex], calories: logs[existingIndex].calories + amount };
          } else {
            logs.push({ id: uuidv4(), date: today, water: 0, waterGoal: 8, calories: amount, caloriesGoal: 2000, sleep: 0, sleepGoal: 8, workouts: [] });
          }
          return { healthLogs: logs };
        });
      },

      logSleep: (hours) => {
        const today = new Date().toISOString().split('T')[0];
        set((state) => {
          const logs = [...state.healthLogs];
          const existingIndex = logs.findIndex((l) => l.date === today);
          if (existingIndex >= 0) {
            logs[existingIndex] = { ...logs[existingIndex], sleep: hours };
          } else {
            logs.push({ id: uuidv4(), date: today, water: 0, waterGoal: 8, calories: 0, caloriesGoal: 2000, sleep: hours, sleepGoal: 8, workouts: [] });
          }
          return { healthLogs: logs };
        });
      },

      addWorkout: (workout) => {
        const today = new Date().toISOString().split('T')[0];
        set((state) => {
          const logs = [...state.healthLogs];
          const existingIndex = logs.findIndex((l) => l.date === today);
          if (existingIndex >= 0) {
            logs[existingIndex] = { ...logs[existingIndex], workouts: [...logs[existingIndex].workouts, { ...workout, id: uuidv4() }] };
          } else {
            logs.push({ id: uuidv4(), date: today, water: 0, waterGoal: 8, calories: 0, caloriesGoal: 2000, sleep: 0, sleepGoal: 8, workouts: [{ ...workout, id: uuidv4() }] });
          }
          return { healthLogs: logs };
        });
      },

      addMeal: (meal) =>
        set((state) => ({
          meals: [...state.meals, { ...meal, id: uuidv4() }],
        })),

      addBill: (bill) =>
        set((state) => ({
          bills: [...state.bills, { ...bill, id: uuidv4(), createdAt: new Date().toISOString() }],
        })),

      updateBill: (id, updates) =>
        set((state) => ({
          bills: state.bills.map((b) => (b.id === id ? { ...b, ...updates } : b)),
        })),

      deleteBill: (id) =>
        set((state) => ({
          bills: state.bills.filter((b) => b.id !== id),
        })),

      markBillPaid: (id) =>
        set((state) => ({
          bills: state.bills.map((b) => (b.id === id ? { ...b, status: 'paid', paidAt: new Date().toISOString() } : b)),
        })),

      addCar: (car) =>
        set((state) => ({
          cars: [...state.cars, { ...car, id: uuidv4(), maintenanceLogs: [] }],
        })),

      updateCar: (id, updates) =>
        set((state) => ({
          cars: state.cars.map((c) => (c.id === id ? { ...c, ...updates } : c)),
        })),

      deleteCar: (id) =>
        set((state) => ({
          cars: state.cars.filter((c) => c.id !== id),
        })),

      addMaintenanceLog: (carId, log) =>
        set((state) => ({
          cars: state.cars.map((c) =>
            c.id === carId ? { ...c, maintenanceLogs: [...c.maintenanceLogs, { ...log, id: uuidv4(), carId }] } : c
          ),
        })),

      addSubscription: (subscription) =>
        set((state) => ({
          subscriptions: [...state.subscriptions, { ...subscription, id: uuidv4() }],
        })),

      updateSubscription: (id, updates) =>
        set((state) => ({
          subscriptions: state.subscriptions.map((s) => (s.id === id ? { ...s, ...updates } : s)),
        })),

      deleteSubscription: (id) =>
        set((state) => ({
          subscriptions: state.subscriptions.filter((s) => s.id !== id),
        })),

      addTravelItem: (item) =>
        set((state) => ({
          travelItems: [...state.travelItems, { ...item, id: uuidv4() }],
        })),

      updateTravelItem: (id, updates) =>
        set((state) => ({
          travelItems: state.travelItems.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        })),

      deleteTravelItem: (id) =>
        set((state) => ({
          travelItems: state.travelItems.filter((t) => t.id !== id),
        })),

      addNote: (note) => {
        const now = new Date().toISOString();
        set((state) => ({
          notes: [...state.notes, { ...note, id: uuidv4(), createdAt: now, updatedAt: now }],
        }));
      },

      updateNote: (id, updates) =>
        set((state) => ({
          notes: state.notes.map((n) => (n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n)),
        })),

      deleteNote: (id) =>
        set((state) => ({
          notes: state.notes.filter((n) => n.id !== id),
        })),

      addSecureItem: (item) =>
        set((state) => ({
          secureItems: [...state.secureItems, { ...item, id: uuidv4(), createdAt: new Date().toISOString() }],
        })),

      updateSecureItem: (id, updates) =>
        set((state) => ({
          secureItems: state.secureItems.map((s) => (s.id === id ? { ...s, ...updates } : s)),
        })),

      deleteSecureItem: (id) =>
        set((state) => ({
          secureItems: state.secureItems.filter((s) => s.id !== id),
        })),

      updateGameStats: (game, stats) =>
        set((state) => ({
          gameStats: {
            ...state.gameStats,
            [game]: { ...state.gameStats[game], ...stats, lastPlayed: new Date().toISOString() },
          },
        })),

      setWeather: (weather) => set({ weather }),

      updateSettings: (settings) =>
        set((state) => ({
          settings: { ...state.settings, ...settings },
        })),
    }),
    {
      name: 'lifeos-storage',
      partialize: (state) => ({
        user: state.user,
        settings: state.settings,
        reminders: state.reminders,
        routines: state.routines,
        templates: state.templates,
        calendarEvents: state.calendarEvents,
        tasks: state.tasks,
        healthLogs: state.healthLogs,
        meals: state.meals,
        bills: state.bills,
        cars: state.cars,
        subscriptions: state.subscriptions,
        travelItems: state.travelItems,
        notes: state.notes,
        secureItems: state.secureItems,
        gameStats: state.gameStats,
      }),
    }
  )
);
