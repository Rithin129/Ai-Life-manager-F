import { apiClient } from './apiClient';

export interface HealthSummaryResponse {
  water: number;
  calories: number;
  sleep: number;
  workouts: unknown[];
  message: string;
}

export const healthApi = {
  summary: () => apiClient.get<HealthSummaryResponse>('/health/summary'),
};
