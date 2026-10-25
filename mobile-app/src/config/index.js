import { Platform } from 'react-native';

const getDevBaseUrl = () => {
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:5000/api';
  }
  return 'http://localhost:5000/api';
};

// API Configuration
export const API_CONFIG = {
  BASE_URL: __DEV__ ? getDevBaseUrl() : 'https://your-production-api.com/api',
  TIMEOUT: 30000,
  RETRY_ATTEMPTS: 3,
};

// App Configuration
export const APP_CONFIG = {
  APP_NAME: 'AgroHub',
  VERSION: '1.0.0',
  SUPPORTED_LANGUAGES: ['en', 'hi', 'ta'],
  DEFAULT_LANGUAGE: 'en',
  CURRENCY: '₹',
  CURRENCY_CODE: 'INR',
};

// Storage Keys
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  USER_INFO: 'user_info',
  LANGUAGE: 'selected_language',
  NOTIFICATIONS: 'notification_preferences',
  CART: 'cart_items',
};

// Image Configuration
export const IMAGE_CONFIG = {
  MAX_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_TYPES: ['image/jpeg', 'image/jpg', 'image/png'],
  COMPRESSION_QUALITY: 0.8,
  MAX_WIDTH: 1920,
  MAX_HEIGHT: 1080,
};

// Location Configuration
export const LOCATION_CONFIG = {
  ENABLE_HIGH_ACCURACY: true,
  TIMEOUT: 15000,
  MAXIMUM_AGE: 10000,
  DISTANCE_FILTER: 50, // meters
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  SERVER_ERROR: 'Server error. Please try again later.',
  UNAUTHORIZED: 'Session expired. Please login again.',
  INVALID_INPUT: 'Please check your input and try again.',
  NOT_FOUND: 'Resource not found.',
  RATE_LIMIT: 'Too many requests. Please try again later.',
  IMAGE_TOO_LARGE: 'Image size should not exceed 5MB.',
  INVALID_IMAGE_TYPE: 'Please select a valid image file (JPEG, JPG, or PNG).',
  LOCATION_PERMISSION_DENIED: 'Location permission is required to use this feature.',
  CAMERA_PERMISSION_DENIED: 'Camera permission is required to take photos.',
};

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Login successful!',
  REGISTER_SUCCESS: 'Registration successful!',
  PRODUCT_ADDED: 'Product added successfully!',
  ORDER_PLACED: 'Order placed successfully!',
  PROFILE_UPDATED: 'Profile updated successfully!',
  IMAGE_UPLOADED: 'Image uploaded successfully!',
};

export default {
  API_CONFIG,
  APP_CONFIG,
  STORAGE_KEYS,
  IMAGE_CONFIG,
  LOCATION_CONFIG,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
};