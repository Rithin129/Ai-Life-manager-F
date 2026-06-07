import { apiClient } from './apiClient';

export const integrationsApi = {
  getGoogleAuthUrl: () => apiClient.get<{ url: string }>('/integrations/google/auth-url'),
  syncGoogleCalendar: () =>
    apiClient.post<{ connected: boolean; message: string }>('/integrations/google/sync'),
};
