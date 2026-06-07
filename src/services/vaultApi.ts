import { apiClient } from './apiClient';
import type { SecureItem } from '../store/types';

export const vaultApi = {
  list: () => apiClient.get<SecureItem[]>('/vault'),
  create: (payload: Omit<SecureItem, 'id' | 'createdAt'>) => apiClient.post<SecureItem>('/vault', payload),
};
