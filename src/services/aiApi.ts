import { apiClient } from './apiClient';

export interface AiInsightResponse {
  provider: string;
  message: string;
  prompt: string;
}

export const aiApi = {
  generateInsight: (prompt: string) => apiClient.post<AiInsightResponse>('/ai/insight', { prompt }),
};
