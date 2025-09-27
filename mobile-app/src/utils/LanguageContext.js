import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { translations, DEFAULT_LANGUAGE } from './translations';

// Create the language context
export const LanguageContext = createContext();

// Language provider component
export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(DEFAULT_LANGUAGE);
  const [translations, setTranslations] = useState({});
  
  // Load saved language preference on app start
  useEffect(() => {
    const loadLanguage = async () => {
      try {
        const savedLanguage = await AsyncStorage.getItem('userLanguage');
        if (savedLanguage) {
          setLanguage(savedLanguage);
        }
      } catch (error) {
        console.error('Failed to load language preference:', error);
      }
    };
    
    loadLanguage();
  }, []);
  
  // Update translations when language changes
  useEffect(() => {
    setTranslations(translations[language] || translations[DEFAULT_LANGUAGE]);
    
    // Save language preference
    const saveLanguage = async () => {
      try {
        await AsyncStorage.setItem('userLanguage', language);
      } catch (error) {
        console.error('Failed to save language preference:', error);
      }
    };
    
    saveLanguage();
  }, [language]);
  
  // Function to change language
  const changeLanguage = (languageCode) => {
    setLanguage(languageCode);
  };
  
  return (
    <LanguageContext.Provider value={{ 
      language, 
      changeLanguage, 
      t: translations,
      isRTL: language === 'ar' // For future RTL language support
    }}>
      {children}
    </LanguageContext.Provider>
  );
};

// Custom hook to use the language context
export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};