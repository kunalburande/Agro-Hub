import React, { createContext, useState, useContext, useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import { 
  registerForPushNotifications, 
  sendLocalNotification,
  saveNotificationToHistory,
  getNotificationHistory,
  markNotificationAsRead,
  markAllNotificationsAsRead
} from './notificationUtils';
import { useAuth } from '../context/AuthContext';

// Create notification context
export const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [pushToken, setPushToken] = useState(null);
  const [permissionStatus, setPermissionStatus] = useState(null);
  const notificationListener = useRef();
  const responseListener = useRef();
  const { userInfo } = useAuth();

  // Initialize notifications
  useEffect(() => {
    // Register for push notifications
    const registerForNotifications = async () => {
      const result = await registerForPushNotifications();
      if (result.token) {
        setPushToken(result.token);
        setPermissionStatus('granted');
      } else {
        setPermissionStatus('denied');
      }
    };

    // Load notification history
    const loadNotifications = async () => {
      const history = await getNotificationHistory();
      setNotifications(history);
      setUnreadCount(history.filter(notification => !notification.read).length);
    };

    registerForNotifications();
    loadNotifications();

    // Set up notification listeners
    notificationListener.current = Notifications.addNotificationReceivedListener(
      notification => {
        const newNotification = {
          title: notification.request.content.title,
          body: notification.request.content.body,
          data: notification.request.content.data,
        };
        
        saveNotificationToHistory(newNotification).then(savedNotification => {
          if (savedNotification) {
            setNotifications(prev => [savedNotification, ...prev]);
            setUnreadCount(prev => prev + 1);
          }
        });
      }
    );

    responseListener.current = Notifications.addNotificationResponseReceivedListener(
      response => {
        const notificationData = response.notification.request.content.data;
        // Handle notification tap
        console.log('Notification tapped:', notificationData);
        // You can add navigation logic here based on notification type
      }
    );

    // Cleanup listeners on unmount
    return () => {
      Notifications.removeNotificationSubscription(notificationListener.current);
      Notifications.removeNotificationSubscription(responseListener.current);
    };
  }, []);

  // Update notifications when user changes
  useEffect(() => {
    if (userInfo) {
      // Load user-specific notifications
      getNotificationHistory().then(history => {
        setNotifications(history);
        setUnreadCount(history.filter(notification => !notification.read).length);
      });
    }
  }, [userInfo]);

  // Send a notification
  const sendNotification = async (title, body, data = {}) => {
    await sendLocalNotification(title, body, data);
    const newNotification = { title, body, data };
    const savedNotification = await saveNotificationToHistory(newNotification);
    
    if (savedNotification) {
      setNotifications(prev => [savedNotification, ...prev]);
      setUnreadCount(prev => prev + 1);
    }
    
    return savedNotification;
  };

  // Mark a notification as read
  const markAsRead = async (notificationId) => {
    const success = await markNotificationAsRead(notificationId);
    if (success) {
      setNotifications(prev => 
        prev.map(notification => 
          notification.id === notificationId 
            ? { ...notification, read: true } 
            : notification
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    }
    return success;
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    const success = await markAllNotificationsAsRead();
    if (success) {
      setNotifications(prev => 
        prev.map(notification => ({ ...notification, read: true }))
      );
      setUnreadCount(0);
    }
    return success;
  };

  // Delete a notification
  const deleteNotification = async (notificationId) => {
    const updatedNotifications = notifications.filter(
      notification => notification.id !== notificationId
    );
    
    setNotifications(updatedNotifications);
    setUnreadCount(updatedNotifications.filter(notification => !notification.read).length);
    
    // Update AsyncStorage
    await AsyncStorage.setItem('notificationHistory', JSON.stringify(updatedNotifications));
    return true;
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        pushToken,
        permissionStatus,
        sendNotification,
        markAsRead,
        markAllAsRead,
        deleteNotification
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

// Custom hook to use the notification context
export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};