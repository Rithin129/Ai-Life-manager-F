export interface ApiUser {
  id: string;
  email: string;
  name: string;
}

export interface ReminderRecord {
  id: string;
  title: string;
  description?: string;
  category: string;
  dueDate: string;
  time?: string;
  recurrence: string;
  notificationType: string;
  priority: string;
  completed: boolean;
}

export interface TaskRecord {
  id: string;
  title: string;
  description?: string;
  priority: string;
  deadline?: string;
  status: 'todo' | 'in_progress' | 'done';
}

export interface BillRecord {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  category: string;
  status: 'due' | 'upcoming' | 'paid' | 'overdue';
}

export interface NoteRecord {
  id: string;
  title: string;
  content: string;
  tags: string[];
}

export interface VaultRecord {
  id: string;
  name: string;
  type: string;
  value: string;
  notes?: string;
}
