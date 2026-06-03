import axios, { AxiosInstance, AxiosError } from 'axios';
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';
import { useAuthStore } from '../store/auth.store';

const API_URL = Constants.expoConfig?.extra?.apiUrl || 'http://localhost:3001/api/v1';

export const createApiClient = (): AxiosInstance => {
  const instance = axios.create({
    baseURL: API_URL,
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Request interceptor: Attach JWT token
  instance.interceptors.request.use(
    async (config) => {
      try {
        const token = await SecureStore.getItemAsync('accessToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch (error) {
        console.error('Error retrieving token from secure store:', error);
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  // Response interceptor: Handle 401 and refresh token
  instance.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config;

      if (error.response?.status === 401 && originalRequest) {
        try {
          const refreshToken = await SecureStore.getItemAsync('refreshToken');
          if (!refreshToken) {
            throw new Error('No refresh token available');
          }

          // Try to refresh the token
          const response = await axios.post(
            `${API_URL}/auth/refresh`,
            { refreshToken }
          );

          const { accessToken, refreshToken: newRefreshToken } = response.data.data;

          // Store new tokens
          await SecureStore.setItemAsync('accessToken', accessToken);
          if (newRefreshToken) {
            await SecureStore.setItemAsync('refreshToken', newRefreshToken);
          }

          // Retry original request with new token
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return instance(originalRequest);
        } catch (refreshError) {
          // Refresh failed, clear auth state and redirect to login
          useAuthStore.setState({ user: null, tokens: null, isAuthenticated: false });
          await SecureStore.deleteItemAsync('accessToken');
          await SecureStore.deleteItemAsync('refreshToken');
          return Promise.reject(refreshError);
        }
      }

      return Promise.reject(error);
    }
  );

  return instance;
};

export const apiClient = createApiClient();

// API methods
export const authApi = {
  login: (email: string, password: string) =>
    apiClient.post('/auth/login', { email, password }),
  
  requestOTP: (mobile: string) =>
    apiClient.post('/auth/otp/request', { mobile }),
  
  verifyOTP: (mobile: string, otp: string) =>
    apiClient.post('/auth/otp/verify', { mobile, otp }),
  
  refresh: (refreshToken: string) =>
    apiClient.post('/auth/refresh', { refreshToken }),
  
  logout: () =>
    apiClient.post('/auth/logout', {}),
};

export const contentApi = {
  listForApproval: (params = {}) =>
    apiClient.get('/content', { params }),
  
  approve: (contentId: string, comment?: string) =>
    apiClient.post(`/content/${contentId}/approve`, { comment }),
  
  reject: (contentId: string, reason?: string) =>
    apiClient.post(`/content/${contentId}/reject`, { reason }),
};

export const voterApi = {
  list: (params = {}) =>
    apiClient.get('/voters', { params }),
  
  get: (id: string) =>
    apiClient.get(`/voters/${id}`),
  
  updateSupport: (id: string, supportStatus: string) =>
    apiClient.put(`/voters/${id}`, { supportStatus }),
  
  recordContact: (id: string, type: string, notes?: string) =>
    apiClient.post(`/voters/${id}/contact`, { type, notes }),
};

export const agentApi = {
  list: (params = {}) =>
    apiClient.get('/agents', { params }),
  
  checkIn: (latitude: number, longitude: number, address?: string) =>
    apiClient.post('/agents/checkin', { latitude, longitude, address }),
  
  recordFeedback: (voterId: string, feedback: string) =>
    apiClient.post('/voters/feedback', { voterId, feedback }),
};

export const campaignApi = {
  list: (params = {}) =>
    apiClient.get('/campaigns', { params }),
  
  get: (id: string) =>
    apiClient.get(`/campaigns/${id}`),
};

export const analyticsApi = {
  getDashboardMetrics: () =>
    apiClient.get('/analytics/dashboard'),
  
  getCampaignMetrics: (campaignId: string) =>
    apiClient.get(`/analytics/campaigns/${campaignId}`),
};
