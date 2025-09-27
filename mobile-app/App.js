import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { AuthProvider } from './src/context/AuthContext';
import { LanguageProvider } from './src/utils/LanguageContext';
import { NotificationProvider } from './src/utils/NotificationContext';
import AuthStack from './src/navigation/AuthStack';
import MainApp from './src/navigation/MainApp';

const Stack = createStackNavigator();

const App = () => {
  return (
    <AuthProvider>
      <LanguageProvider>
        <NotificationProvider>
          <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
              <Stack.Screen name="Auth" component={AuthStack} />
              <Stack.Screen name="MainApp" component={MainApp} />
            </Stack.Navigator>
          </NavigationContainer>
        </NotificationProvider>
      </LanguageProvider>
    </AuthProvider>
  );
};

export default App;