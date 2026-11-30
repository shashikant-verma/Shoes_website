import api from './api';
import { clearAuthData, getAuthData, setAuthData } from '../utils/authStorage';

const authService = {
  // Register new user
  register: async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed'
      };
    }
  },

  // Login user
  login: async (credentials) => {
    try {
      const response = await api.post('/auth/login', credentials);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message ||
          (error.request ? 'Cannot connect to the backend. Start MongoDB and the API server.' : 'Login failed')
      };
    }
  },

  // Get current user profile
  getProfile: async () => {
    try {
      const response = await api.get('/auth/me');
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to get profile'
      };
    }
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    const auth = getAuthData();
    return !!(auth?.token && auth?.user);
  },

  // Get current user from localStorage
  getCurrentUser: () => {
    return getAuthData()?.user || null;
  },

  // Get JWT token from localStorage
  getToken: () => {
    return getAuthData()?.token || null;
  },

  getAuthData: () => getAuthData(),

  // Store auth data in localStorage
  setAuth: (authData) => {
    setAuthData(authData);
  },

  // Update profile
  updateProfile: async (profileData) => {
    try {
      const response = await api.put('/auth/profile', profileData);
      // Update user in localStorage
      const auth = getAuthData();
      if (auth) {
        setAuthData({
          ...auth,
          user: { ...auth.user, ...response.data.user }
        });
      }
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update profile'
      };
    }
  },

  // Update password
  updatePassword: async (passwordData) => {
    try {
      const response = await api.put('/auth/update-password', passwordData);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update password'
      };
    }
  },

  // Clear auth data
  clearAuth: () => {
    clearAuthData();
  }
};

export default authService;