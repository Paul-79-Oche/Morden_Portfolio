import axios from 'axios';
import type { ApiResponse } from '@portfolio/types';

// The base URL should match the API server. In dev, Vite proxies /api to port 4000
const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export const api = axios.create({
  baseURL: `${baseURL}/api/v1`,
  withCredentials: true, // Send cookies
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor to format errors and handle 401s
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If we get a 401, we might want to trigger a global logout or redirect to login
    // This will be wired up in the router later
    if (error.response?.status === 401) {
      // Optional: Event dispatch or specific hook logic
    }
    return Promise.reject(error.response?.data || error);
  }
);
