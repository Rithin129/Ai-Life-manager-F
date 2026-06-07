import { apiClient } from './apiClient';
import type { Bill } from '../store/types';

export const billsApi = {
  list: () => apiClient.get<Bill[]>('/bills'),
  create: (payload: Omit<Bill, 'id' | 'createdAt'>) => apiClient.post<Bill>('/bills', payload),
};
