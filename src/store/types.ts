export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: string;
}

export interface AppSettings {
  aiMode: 'off' | 'suggestions' | 'notifications';
  notifications: boolean;
  theme: 'dark' | 'light';
  language: string;
  calendarSync: boolean;
  gmailSync: boolean;
}

export type ReminderCategory = 
  | 'daily' 
  | 'health' 
  | 'car' 
  | 'bills' 
  | 'household' 
  | 'travel' 
  | 'subscriptions' 
  | 'professional' 
  | 'general';

export type NotificationType = 'sound' | 'vibrate' | 'silent' | 'off';
export type RecurrenceType = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';
export type Priority = 'high' | 'medium' | 'low';

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface Reminder {
  id: string;
  title: string;
  description?: string;
  category: ReminderCategory;
  dueDate: string;
  time?: string;
  recurrence: RecurrenceType;
  notificationType: NotificationType;
  priority: Priority;
  checklist: ChecklistItem[];
  completed: boolean;
  completedAt?: string;
  createdAt: string;
  aiSuggestions: boolean;
}

export interface DailyRoutine {
  id: string;
  name: string;
  items: RoutineItem[];
  streak: number;
  bestStreak: number;
  lastCompleted: string;
}

export interface RoutineItem {
  id: string;
  text: string;
  completed: boolean;
  time?: string;
}

export interface Template {
  id: string;
  name: string;
  category: ReminderCategory;
  title: string;
  description?: string;
  checklist: string[];
  recurrence: RecurrenceType;
  notificationType: NotificationType;
  priority: Priority;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  allDay: boolean;
  location?: string;
  attendees?: string[];
  type: 'meeting' | 'deadline' | 'focus' | 'other';
  source: 'manual' | 'google';
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  deadline?: string;
  status: 'todo' | 'in_progress' | 'done';
  subtasks: { id: string; text: string; completed: boolean }[];
  createdAt: string;
  completedAt?: string;
}

export interface HealthLog {
  id: string;
  date: string;
  water: number;
  waterGoal: number;
  calories: number;
  caloriesGoal: number;
  sleep: number;
  sleepGoal: number;
  workouts: WorkoutLog[];
}

export interface WorkoutLog {
  id: string;
  type: string;
  duration: number;
  date: string;
}

export interface Meal {
  id: string;
  name: string;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  ingredients: string[];
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  date: string;
  estimated: boolean;
}

export interface Bill {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  category: string;
  recurrence: RecurrenceType;
  status: 'due' | 'upcoming' | 'paid' | 'overdue';
  paidAt?: string;
  createdAt: string;
  notes?: string;
}

export interface Car {
  id: string;
  make: string;
  model: string;
  year: number;
  type: string;
  mileage: number;
  vin?: string;
  maintenanceLogs: MaintenanceLog[];
}

export interface MaintenanceLog {
  id: string;
  carId: string;
  serviceType: string;
  date: string;
  mileage: number;
  cost: number;
  notes?: string;
}

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  billingCycle: 'monthly' | 'yearly' | 'weekly';
  nextRenewal: string;
  category: string;
  website?: string;
  active: boolean;
}

export interface TravelItem {
  id: string;
  type: 'flight' | 'hotel' | 'car_rental' | 'other';
  title: string;
  startDate: string;
  endDate: string;
  location?: string;
  confirmationNumber?: string;
  notes?: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  linkedReminders: string[];
  createdAt: string;
  updatedAt: string;
}

export interface SecureItem {
  id: string;
  name: string;
  type: 'password' | 'key' | 'id' | 'code' | 'other';
  value: string;
  notes?: string;
  createdAt: string;
}

export interface GameStats {
  memoryMatch: {
    bestTime: number;
    gamesPlayed: number;
    streak: number;
    lastPlayed: string;
  };
  mathSprint: {
    bestScore: number;
    gamesPlayed: number;
    streak: number;
    lastPlayed: string;
  };
  wordScramble: {
    bestScore: number;
    gamesPlayed: number;
    streak: number;
    lastPlayed: string;
  };
}

export interface WeatherData {
  temp: number;
  condition: string;
  humidity: number;
  wind: number;
  forecast: { day: string; temp: number; condition: string }[];
}

export type ViewMode = 'mobile' | 'desktop';
