import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator 
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNotifications } from '../utils/NotificationContext';
import { useLanguage } from '../utils/LanguageContext';

const NotificationScreen = ({ navigation }) => {
  const { notifications, markAsRead, markAllAsRead, deleteNotification } = useNotifications();
  const { t } = useLanguage();

  const renderNotificationItem = ({ item }) => {
    // Determine icon based on notification type
    let iconName = 'bell';
    let iconColor = '#4CAF50';
    
    if (item.data && item.data.type) {
      switch (item.data.type) {
        case 'order_updates':
          iconName = 'shopping';
          iconColor = '#2196F3';
          break;
        case 'product_updates':
          iconName = 'package-variant';
          iconColor = '#FF9800';
          break;
        case 'storage_updates':
          iconName = 'warehouse';
          iconColor = '#9C27B0';
          break;
        case 'payment_updates':
          iconName = 'cash';
          iconColor = '#4CAF50';
          break;
        default:
          iconName = 'bell';
          iconColor = '#4CAF50';
      }
    }

    // Format date
    const date = new Date(item.timestamp);
    const formattedDate = `${date.toLocaleDateString()} ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    return (
      <TouchableOpacity 
        style={[styles.notificationItem, !item.read && styles.unreadNotification]}
        onPress={() => markAsRead(item.id)}
      >
        <View style={styles.iconContainer}>
          <Icon name={iconName} size={24} color={iconColor} />
        </View>
        <View style={styles.contentContainer}>
          <Text style={styles.notificationTitle}>{item.title}</Text>
          <Text style={styles.notificationBody}>{item.body}</Text>
          <Text style={styles.notificationTime}>{formattedDate}</Text>
        </View>
        <TouchableOpacity 
          style={styles.deleteButton}
          onPress={() => deleteNotification(item.id)}
        >
          <Icon name="delete" size={20} color="#FF5252" />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t.notifications || 'Notifications'}</Text>
        <TouchableOpacity 
          style={styles.markAllButton}
          onPress={markAllAsRead}
        >
          <Text style={styles.markAllText}>{t.markAllRead || 'Mark all read'}</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={notifications}
        renderItem={renderNotificationItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.notificationsList}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyListContainer}>
            <Icon name="bell-off" size={50} color="#E0E0E0" />
            <Text style={styles.emptyListText}>{t.noNotifications || 'No notifications yet'}</Text>
            <Text style={styles.emptyListSubText}>
              {t.notificationsWillAppearHere || 'Your notifications will appear here'}
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  markAllButton: {
    padding: 5,
  },
  markAllText: {
    color: '#4CAF50',
    fontSize: 14,
  },
  notificationsList: {
    padding: 15,
  },
  notificationItem: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    marginBottom: 15,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  unreadNotification: {
    backgroundColor: '#F0F8FF',
    borderLeftWidth: 3,
    borderLeftColor: '#4CAF50',
  },
  iconContainer: {
    marginRight: 15,
    justifyContent: 'center',
  },
  contentContainer: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  notificationBody: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 5,
  },
  notificationTime: {
    fontSize: 12,
    color: '#999999',
  },
  deleteButton: {
    padding: 5,
    justifyContent: 'center',
  },
  emptyListContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 50,
  },
  emptyListText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 15,
    color: '#666666',
  },
  emptyListSubText: {
    fontSize: 14,
    color: '#999999',
    marginTop: 5,
    textAlign: 'center',
  },
});

export default NotificationScreen;