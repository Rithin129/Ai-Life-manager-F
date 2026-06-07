import { apiClient } from './apiClient';
import type { Note } from '../store/types';

export const notesApi = {
  list: () => apiClient.get<Note[]>('/notes'),
  create: (payload: Pick<Note, 'title' | 'content' | 'tags'>) => apiClient.post<Note>('/notes', payload),
};
