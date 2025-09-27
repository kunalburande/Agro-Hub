import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [userToken, setUserToken] = useState(null);
  const [userInfo, setUserInfo] = useState(null);

  const login = async (phone, password) => {
    setIsLoading(true);
    try {
      const response = await axios.post('http://10.0.2.2:5000/api/login', {
        phone,
        password,
      });
      
      const { access_token, user } = response.data;
      setUserToken(access_token);
      setUserInfo(user);
      
      await AsyncStorage.setItem('userToken', access_token);
      await AsyncStorage.setItem('userInfo', JSON.stringify(user));
    } catch (error) {
      console.log('Login error:', error.response?.data?.message || error.message);
    }
    setIsLoading(false);
  };

  const register = async (userData) => {
    setIsLoading(true);
    try {
      const response = await axios.post('http://10.0.2.2:5000/api/register', userData);
      
      const { access_token, user } = response.data;
      setUserToken(access_token);
      setUserInfo(user);
      
      await AsyncStorage.setItem('userToken', access_token);
      await AsyncStorage.setItem('userInfo', JSON.stringify(user));
    } catch (error) {
      console.log('Registration error:', error.response?.data?.message || error.message);
    }
    setIsLoading(false);
  };

  const logout = async () => {
    setIsLoading(true);
    setUserToken(null);
    setUserInfo(null);
    await AsyncStorage.removeItem('userToken');
    await AsyncStorage.removeItem('userInfo');
    setIsLoading(false);
  };

  const isLoggedIn = async () => {
    try {
      setIsLoading(true);
      const userToken = await AsyncStorage.getItem('userToken');
      const userInfo = await AsyncStorage.getItem('userInfo');
      
      if (userToken) {
        setUserToken(userToken);
        setUserInfo(JSON.parse(userInfo));
      }
      setIsLoading(false);
    } catch (error) {
      console.log('isLoggedIn error:', error);
    }
  };

  useEffect(() => {
    isLoggedIn();
  }, []);

  return (
    <AuthContext.Provider value={{ login, register, logout, isLoading, userToken, userInfo }}>
      {children}
    </AuthContext.Provider>
  );
};