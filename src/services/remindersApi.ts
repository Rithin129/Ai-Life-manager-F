import { apiClient } from './apiClient';
import type { Reminder } from '../store/types';

export const remindersApi = {
  list: () => apiClient.get<Reminder[]>('/reminders'),
  create: (payload: Omit<Reminder, 'id' | 'createdAt'>) => apiClient.post<Reminder>('/reminders', payload),
};
