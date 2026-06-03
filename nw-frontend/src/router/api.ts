import axios from 'axios';
import Constants from 'expo-constants';
import { useAuthStore } from '../store/auth.store';

const api = axios.create({
  baseURL: Constants.expoConfig?.extra?.apiUrl || 'https://api.netawin.com/api/v1',
});

api.interceptors.request.use(async (config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Handle token refresh logic here
    }
    return Promise.reject(error);
  }
);

export default api;