import axios from 'axios';
import API_CONFIG from '../config/api.config';
import { clearAuthData, getAuthData } from '../utils/authStorage';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: API_CONFIG.HEADERS,
});

// Connection retry logic
let retryCount = 0;
const MAX_RETRIES = 3;
const RETRY_DELAY = 2000;

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Request interceptor to add auth token and retry logic
api.interceptors.request.use(
  async (config) => {
    const token = getAuthData()?.token;
    if (token && token !== 'null' && token !== 'undefined') {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling with retry
api.interceptors.response.use(
  (response) => {
    // Reset retry count on successful response
    retryCount = 0;
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    // Handle network errors (backend not responding)
    if (error.code === 'ECONNREFUSED' || error.code === 'ERR_NETWORK' || !error.response) {
      if (retryCount < MAX_RETRIES && !originalRequest._retry && originalRequest.retryOnNetworkError !== false) {
        retryCount++;
        originalRequest._retry = true;
        
        console.log(`🔄 Backend connection failed, retrying... (${retryCount}/${MAX_RETRIES})`);
        await sleep(RETRY_DELAY * retryCount);
        
        return api(originalRequest);
      }
      
      // All retries failed
      console.error('❌ Backend is not responding after multiple attempts');
      throw new Error('Cannot connect to the backend. Start MongoDB and the API server.');
    }
    
    // Handle authentication errors (ignore login attempt failures)
    if (error.response?.status === 401 && !originalRequest?.url?.includes('/auth/login')) {
      const hadAuth = !!getAuthData();
      clearAuthData();
      const loginPath = window.location.pathname === '/admin' ? '/admin' : '/';
      if (hadAuth && window.location.pathname !== loginPath) {
        window.location.href = loginPath;
      }
    }
    
    // Reset retry count for non-network errors
    retryCount = 0;
    return Promise.reject(error);
  }
);

// Health check function
export const checkBackendHealth = async () => {
  try {
    const response = await axios.get(`${API_CONFIG.BASE_URL.replace('/api', '')}/api/health`, {
      timeout: 5000
    });
    return response.data.status === 'healthy';
  } catch (error) {
    return false;
  }
};

export default api;