import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

// Register for push notifications
export const registerForPushNotifications = async () => {
  let token;
  
  if (Constants.isDevice) {
    // Check existing permissions
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    // If no existing permission, request it
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    // If permission not granted, return error
    if (finalStatus !== 'granted') {
      return { error: 'Permission not granted for notifications' };
    }
    
    // Get push token
    token = (await Notifications.getExpoPushTokenAsync({
      projectId: Constants.expoConfig?.extra?.eas?.projectId,
    })).data;
    
    // Save token to AsyncStorage
    await AsyncStorage.setItem('pushToken', token);
  } else {
    return { error: 'Must use physical device for push notifications' };
  }

  // Set up notification channel for Android
  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#4CAF50',
    });
  }

  return { token };
};

// Send local notification
export const sendLocalNotification = async (title, body, data = {}) => {
  await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      data,
      sound: true,
    },
    trigger: null, // Immediately
  });
};

// Schedule notification for future time
export const scheduleNotification = async (title, body, seconds, data = {}) => {
  const identifier = await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      data,
      sound: true,
    },
    trigger: {
      seconds,
    },
  });
  
  return identifier;
};

// Cancel scheduled notification
export const cancelScheduledNotification = async (notificationId) => {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
};

// Cancel all notifications
export const cancelAllNotifications = async () => {
  await Notifications.cancelAllScheduledNotificationsAsync();
};

// Get all scheduled notifications
export const getAllScheduledNotifications = async () => {
  return await Notifications.getAllScheduledNotificationsAsync();
};

// Get notification categories for the app
export const getNotificationCategories = () => {
  return {
    ORDER_UPDATES: 'order_updates',
    PRODUCT_UPDATES: 'product_updates',
    STORAGE_UPDATES: 'storage_updates',
    PAYMENT_UPDATES: 'payment_updates',
    SYSTEM_UPDATES: 'system_updates',
  };
};

// Save notification to local storage
export const saveNotificationToHistory = async (notification) => {
  try {
    // Get existing notifications
    const existingNotifications = await AsyncStorage.getItem('notificationHistory');
    let notificationHistory = existingNotifications ? JSON.parse(existingNotifications) : [];
    
    // Add new notification with timestamp
    const newNotification = {
      ...notification,
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      read: false,
    };
    
    // Add to history and limit to 50 notifications
    notificationHistory = [newNotification, ...notificationHistory].slice(0, 50);
    
    // Save back to storage
    await AsyncStorage.setItem('notificationHistory', JSON.stringify(notificationHistory));
    
    return newNotification;
  } catch (error) {
    console.error('Error saving notification to history:', error);
    return null;
  }
};

// Get notification history
export const getNotificationHistory = async () => {
  try {
    const history = await AsyncStorage.getItem('notificationHistory');
    return history ? JSON.parse(history) : [];
  } catch (error) {
    console.error('Error getting notification history:', error);
    return [];
  }
};

// Mark notification as read
export const markNotificationAsRead = async (notificationId) => {
  try {
    const history = await getNotificationHistory();
    const updatedHistory = history.map(notification => 
      notification.id === notificationId 
        ? { ...notification, read: true } 
        : notification
    );
    
    await AsyncStorage.setItem('notificationHistory', JSON.stringify(updatedHistory));
    return true;
  } catch (error) {
    console.error('Error marking notification as read:', error);
    return false;
  }
};

// Mark all notifications as read
export const markAllNotificationsAsRead = async () => {
  try {
    const history = await getNotificationHistory();
    const updatedHistory = history.map(notification => ({ ...notification, read: true }));
    
    await AsyncStorage.setItem('notificationHistory', JSON.stringify(updatedHistory));
    return true;
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    return false;
  }
};

// Clear notification history
export const clearNotificationHistory = async () => {
  try {
    await AsyncStorage.removeItem('notificationHistory');
    return true;
  } catch (error) {
    console.error('Error clearing notification history:', error);
    return false;
  }
};