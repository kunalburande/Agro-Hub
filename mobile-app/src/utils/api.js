import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_CONFIG, STORAGE_KEYS, ERROR_MESSAGES } from '../config';

// Create axios instance
const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting token from AsyncStorage:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      
      if (status === 401) {
        // Unauthorized - clear token and redirect to login
        try {
          await AsyncStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
          await AsyncStorage.removeItem(STORAGE_KEYS.USER_INFO);
        } catch (storageError) {
          console.error('Error clearing storage:', storageError);
        }
        
        // You might want to dispatch a logout action here if using Redux
        throw new Error(ERROR_MESSAGES.UNAUTHORIZED);
      }
      
      if (status === 500) {
        throw new Error(ERROR_MESSAGES.SERVER_ERROR);
      }
      
      if (status === 404) {
        throw new Error(ERROR_MESSAGES.NOT_FOUND);
      }
      
      if (status === 429) {
        throw new Error(ERROR_MESSAGES.RATE_LIMIT);
      }
      
      // Use server error message if available
      const errorMessage = data.message || data.error || ERROR_MESSAGES.INVALID_INPUT;
      throw new Error(errorMessage);
    } else if (error.request) {
      // Request was made but no response received
      throw new Error(ERROR_MESSAGES.NETWORK_ERROR);
    } else {
      // Something else happened
      throw new Error(ERROR_MESSAGES.INVALID_INPUT);
    }
  }
);

// API endpoints
export const authAPI = {
  login: (credentials) => api.post('/login', credentials),
  register: (userData) => api.post('/register', userData),
};

export const productAPI = {
  getProducts: (params = {}) => api.get('/products', { params }),
  getProduct: (id) => api.get(`/products/${id}`),
  addProduct: (productData) => api.post('/products', productData),
};

export const storageAPI = {
  getFacilities: (params = {}) => api.get('/storage-facilities', { params }),
  getDashboard: () => api.get('/facility/dashboard'),
  getInventory: () => api.get('/facility/inventory'),
  updateInventory: (productId, data) => api.put(`/facility/inventory/${productId}`, data),
  submitInspection: (productId, data) => api.post(`/facility/inspection/${productId}`, data),
  releaseProduct: (productId) => api.post(`/facility/release/${productId}`),
};

export const orderAPI = {
  createOrder: (orderData) => api.post('/orders', orderData),
  getOrders: () => api.get('/orders'),
  updateOrderStatus: (orderId, status) => api.put(`/orders/${orderId}/status`, { status }),
};

export default api;