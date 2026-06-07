import { apiClient } from './apiClient';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

export const authApi = {
  login: (email: string) => apiClient.post<LoginResponse>('/auth/login', { email }),
  me: () => apiClient.get<AuthUser>('/auth/me'),
};
