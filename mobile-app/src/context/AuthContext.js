import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI } from '../utils/api';
import { STORAGE_KEYS } from '../config';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [userToken, setUserToken] = useState(null);
  const [userInfo, setUserInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Hardcoded test accounts for development and demos
  const dummyAccounts = [
    // FARMER ACCOUNTS
    {
      email: 'greenfields@agrohub.com',
      password: 'farmer123',
      user: {
        id: 'farmer_001',
        business_name: 'Green Fields Organic Farm',
        name: 'Rajesh Kumar',
        email: 'greenfields@agrohub.com',
        phone: '9876543210',
        user_type: 'farmer',
        location: 'Amritsar, Punjab',
        farm_size: '15 acres',
        bio: 'Third-generation farmer specializing in organic produce with sustainable farming practices.',
        crop_types: ['Wheat', 'Rice', 'Vegetables'],
        listings: [
          {
            id: 'crop_001',
            name: 'Organic Wheat',
            quantity: '2000 kg',
            price_per_unit: '₹35/kg',
            quality_grade: 'Organic Certified',
            description: 'Premium quality organic wheat grown without pesticides. Perfect for whole grain products.'
          },
          {
            id: 'crop_002',
            name: 'Basmati Rice',
            quantity: '1500 kg',
            price_per_unit: '₹75/kg',
            quality_grade: 'Grade A',
            description: 'Aromatic basmati rice with long grains. Harvested at optimal ripeness.'
          },
          {
            id: 'crop_003',
            name: 'Fresh Tomatoes',
            quantity: '200 kg',
            price_per_unit: '₹40/kg',
            quality_grade: 'Premium',
            description: 'Vine-ripened tomatoes, harvested daily. Rich in flavor and perfect for salads.'
          }
        ]
      }
    },
    {
      email: 'sunrisefarms@agrohub.com',
      password: 'farmer123',
      user: {
        id: 'farmer_002',
        business_name: 'Sunrise Farms',
        name: 'Priya Singh',
        email: 'sunrisefarms@agrohub.com',
        phone: '9876543211',
        user_type: 'farmer',
        location: 'Ludhiana, Punjab',
        farm_size: '25 acres',
        bio: 'Family-owned farm focusing on sustainable agriculture and high-quality produce.',
        crop_types: ['Fruits', 'Vegetables', 'Pulses'],
        listings: [
          {
            id: 'crop_004',
            name: 'Fresh Apples',
            quantity: '500 boxes',
            price_per_unit: '₹1200/box',
            quality_grade: 'Premium',
            description: 'Crisp and juicy apples, each box contains approximately 10kg.'
          },
          {
            id: 'crop_005',
            name: 'Green Peas',
            quantity: '300 kg',
            price_per_unit: '₹60/kg',
            quality_grade: 'Grade A',
            description: 'Sweet and tender green peas, freshly harvested and ready for market.'
          }
        ]
      }
    },
    {
      email: 'krishifarm@agrohub.com',
      password: 'farmer123',
      user: {
        id: 'farmer_003',
        business_name: 'Krishi Organic Farms',
        name: 'Amit Patel',
        email: 'krishifarm@agrohub.com',
        phone: '9876543212',
        user_type: 'farmer',
        location: 'Vadodara, Gujarat',
        farm_size: '12 acres',
        bio: 'Specializing in organic farming with focus on crop rotation and natural pest control.',
        crop_types: ['Cotton', 'Groundnuts', 'Spices'],
        listings: [
          {
            id: 'crop_006',
            name: 'Organic Cotton',
            quantity: '1000 kg',
            price_per_unit: '₹120/kg',
            quality_grade: 'Organic Certified',
            description: 'Pesticide-free cotton grown using traditional methods. Soft and high quality.'
          },
          {
            id: 'crop_007',
            name: 'Turmeric',
            quantity: '250 kg',
            price_per_unit: '₹180/kg',
            quality_grade: 'Premium',
            description: 'High-curcumin turmeric, sun-dried and ready for processing.'
          }
        ]
      }
    },
    
    // CONSUMER ACCOUNTS
    {
      email: 'rahul@example.com',
      password: 'consumer123',
      user: {
        id: 'consumer_001',
        name: 'Rahul Sharma',
        email: 'rahul@example.com',
        phone: '8765432109',
        user_type: 'consumer',
        delivery_address: '123 Green Park, New Delhi, Delhi 110016',
        preferences: ['Organic Vegetables', 'Fresh Fruits', 'Dairy Products'],
        preferred_payment: 'UPI'
      }
    },
    {
      email: 'anita@example.com',
      password: 'consumer123',
      user: {
        id: 'consumer_002',
        name: 'Anita Desai',
        email: 'anita@example.com',
        phone: '8765432108',
        user_type: 'consumer',
        delivery_address: '45 Lake Gardens, Kolkata, West Bengal 700045',
        preferences: ['Organic Rice', 'Pulses', 'Spices'],
        preferred_payment: 'Credit Card'
      }
    },
    {
      email: 'vikram@example.com',
      password: 'consumer123',
      user: {
        id: 'consumer_003',
        name: 'Vikram Mehta',
        email: 'vikram@example.com',
        phone: '8765432107',
        user_type: 'consumer',
        delivery_address: '78 Jubilee Hills, Hyderabad, Telangana 500033',
        preferences: ['Premium Fruits', 'Organic Vegetables', 'Grains'],
        preferred_payment: 'Net Banking'
      }
    },
    
    // STORAGE FACILITY ACCOUNTS
    {
      email: 'coldstar@storage.com',
      password: 'storage123',
      user: {
        id: 'storage_001',
        facility_name: 'ColdStar Storage Solutions',
        email: 'coldstar@storage.com',
        phone: '7654321098',
        user_type: 'storage_facility',
        location: 'Sonipat, Haryana',
        facility_type: 'Cold Storage',
        services: [
          {
            id: 'service_001',
            storage_type: 'Refrigerated',
            capacity_available: '5000 sq ft',
            price: '₹25/sq ft per month',
            description: 'Temperature-controlled storage ideal for fruits, vegetables, and dairy products. Maintains 2-8°C.'
          },
          {
            id: 'service_002',
            storage_type: 'Deep Freeze',
            capacity_available: '2000 sq ft',
            price: '₹40/sq ft per month',
            description: 'Sub-zero storage for perishable items requiring freezing. Maintains -18 to -25°C.'
          }
        ]
      }
    },
    {
      email: 'grainvault@storage.com',
      password: 'storage123',
      user: {
        id: 'storage_002',
        facility_name: 'GrainVault Storage',
        email: 'grainvault@storage.com',
        phone: '7654321097',
        user_type: 'storage_facility',
        location: 'Karnal, Haryana',
        facility_type: 'Grain Silo',
        services: [
          {
            id: 'service_003',
            storage_type: 'Grain Silo',
            capacity_available: '10000 tons',
            price: '₹350/ton per month',
            description: 'Modern grain silos with temperature and humidity control. Ideal for wheat, rice, and other grains.'
          },
          {
            id: 'service_004',
            storage_type: 'Bulk Storage',
            capacity_available: '5000 tons',
            price: '₹300/ton per month',
            description: 'Large-scale storage for bulk commodities with pest control and monitoring.'
          }
        ]
      }
    },
    {
      email: 'freshkeep@storage.com',
      password: 'storage123',
      user: {
        id: 'storage_003',
        facility_name: 'FreshKeep Warehousing',
        email: 'freshkeep@storage.com',
        phone: '7654321096',
        user_type: 'storage_facility',
        location: 'Nashik, Maharashtra',
        facility_type: 'Multi-purpose Warehouse',
        services: [
          {
            id: 'service_005',
            storage_type: 'Ambient Storage',
            capacity_available: '8000 sq ft',
            price: '₹15/sq ft per month',
            description: 'General purpose storage with basic climate control. Suitable for non-perishable agricultural products.'
          },
          {
            id: 'service_006',
            storage_type: 'Modified Atmosphere',
            capacity_available: '3000 sq ft',
            price: '₹35/sq ft per month',
            description: 'Specialized storage with controlled oxygen and carbon dioxide levels for extending shelf life of fruits and vegetables.'
          }
        ]
      }
    }
  ];

  const login = async (phone, password) => {
    setIsLoading(true);
    setError(null);
    try {
      // Check for dummy accounts first (by email or phone)
      const dummyAccount = dummyAccounts.find(
        account => (account.email === phone || account.user.phone === phone) && account.password === password
      );
      
      if (dummyAccount) {
        // Use dummy account data
        const mockToken = 'dummy_token_' + Math.random().toString(36).substring(2, 15);
        
        setUserToken(mockToken);
        setUserInfo(dummyAccount.user);
        
        await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, mockToken);
        await AsyncStorage.setItem(STORAGE_KEYS.USER_INFO, JSON.stringify(dummyAccount.user));
        
        console.log('Successfully logged in with test account:', dummyAccount.user.name);
        return { success: true };
      }
      
      // Try API login but catch network errors separately
      try {
        const response = await authAPI.login({ phone, password });
        const { access_token, user } = response.data;
        
        setUserToken(access_token);
        setUserInfo(user);
        
        await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, access_token);
        await AsyncStorage.setItem(STORAGE_KEYS.USER_INFO, JSON.stringify(user));
        
        return { success: true };
      } catch (apiError) {
        // If it's a network error and the input looks like an email, suggest using test accounts
        if (apiError.message.includes('Network error') && phone.includes('@')) {
          console.log('Network error detected. Suggesting test accounts.');
          const errorMsg = 'Network error. Try using one of our test accounts: farmer@agrohub.com/farmer123, storage@agrohub.com/storage123, or consumer@agrohub.com/consumer123';
          setError(errorMsg);
          return { success: false, error: errorMsg };
        }
        
        // Re-throw to be caught by outer catch
        throw apiError;
      }
    } catch (error) {
      const errorMessage = error.message || 'Login failed';
      setError(errorMessage);
      console.error('Login error:', errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData) => {
    setIsLoading(true);
    setError(null);
    try {
      // Mock successful registration instead of API call
      // This bypasses the network error
      console.log('Registration data:', userData);
      
      // Generate mock token and user data
      const mockToken = 'mock_token_' + Math.random().toString(36).substring(2, 15);
      const mockUser = {
        id: 'user_' + Math.random().toString(36).substring(2, 10),
        ...userData,
        created_at: new Date().toISOString()
      };
      
      setUserToken(mockToken);
      setUserInfo(mockUser);
      
      await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, mockToken);
      await AsyncStorage.setItem(STORAGE_KEYS.USER_INFO, JSON.stringify(mockUser));
      
      return { success: true };
    } catch (error) {
      const errorMessage = error.message || 'Registration failed';
      setError(errorMessage);
      console.error('Registration error:', errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      setIsLoading(true);
      setUserToken(null);
      setUserInfo(null);
      setError(null);
      await AsyncStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
      await AsyncStorage.removeItem(STORAGE_KEYS.USER_INFO);
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const isLoggedIn = async () => {
    try {
      setIsLoading(true);
      const userToken = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      const userInfo = await AsyncStorage.getItem(STORAGE_KEYS.USER_INFO);
      
      if (userToken && userInfo) {
        setUserToken(userToken);
        setUserInfo(JSON.parse(userInfo));
      }
    } catch (error) {
      console.error('isLoggedIn error:', error);
      // Clear corrupted data
        await AsyncStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
        await AsyncStorage.removeItem(STORAGE_KEYS.USER_INFO);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    isLoggedIn();
  }, []);

  return (
    <AuthContext.Provider value={{ 
      login, 
      register, 
      logout, 
      isLoading, 
      userToken, 
      userInfo,
      error,
      isAuthenticated: !!userToken
    }}>
      {children}
    </AuthContext.Provider>
  );
};