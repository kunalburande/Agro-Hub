import React, { useContext } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { AuthContext } from '../context/AuthContext';
import NotificationBell from '../components/NotificationBell';

// Screens
import FarmerDashboard from '../screens/farmer/FarmerDashboard';
import MarketplaceScreen from '../screens/consumer/MarketplaceScreen';
import FacilityDashboard from '../screens/facility/FacilityDashboard';
import ProfileScreen from '../screens/ProfileScreen';
import NotificationScreen from '../screens/NotificationScreen';

const Tab = createBottomTabNavigator();

const MainApp = () => {
  const { userInfo } = useContext(AuthContext);
  
  // Determine which dashboard to show based on user type
  const getDashboardComponent = () => {
    switch (userInfo?.user_type) {
      case 'farmer':
        return FarmerDashboard;
      case 'storage_facility':
        return FacilityDashboard;
      case 'consumer':
      default:
        return MarketplaceScreen;
    }
  };

  return (
    <Tab.Navigator
      screenOptions={({ navigation }) => ({
        tabBarActiveTintColor: '#4CAF50',
        tabBarInactiveTintColor: 'gray',
        tabBarStyle: {
          paddingBottom: 5,
          paddingTop: 5,
        },
        headerRight: () => (
          <View style={{ marginRight: 15 }}>
            <NotificationBell />
          </View>
        ),
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={getDashboardComponent()}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Icon name="view-dashboard" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Marketplace"
        component={MarketplaceScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Icon name="store" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Notifications"
        component={NotificationScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Icon name="bell" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Icon name="account" color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default MainApp;