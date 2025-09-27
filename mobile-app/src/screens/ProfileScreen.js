import React, { useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { useLanguage } from '../utils/LanguageContext';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import LanguageSelector from '../components/LanguageSelector';

const ProfileScreen = () => {
  const { userInfo, logout } = useContext(AuthContext);
  const { t } = useLanguage();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('profile.title')}</Text>
        <View style={styles.languageSelectorContainer}>
          <LanguageSelector />
        </View>
      </View>

      <View style={styles.profileCard}>
        <View style={styles.avatarContainer}>
          <Icon name="account" size={60} color="#9E9E9E" />
        </View>
        <Text style={styles.name}>{userInfo?.name || t('profile.unknown_user')}</Text>
        <Text style={styles.userType}>{t(`profile.user_type.${userInfo?.userType}`)}</Text>
      </View>

      <View style={styles.infoSection}>
        <View style={styles.infoRow}>
          <Icon name="phone" size={24} color="#4CAF50" />
          <Text style={styles.infoText}>{userInfo?.phone || t('profile.no_phone')}</Text>
        </View>
        <View style={styles.infoRow}>
          <Icon name="map-marker" size={24} color="#4CAF50" />
          <Text style={styles.infoText}>{userInfo?.location?.address || t('profile.no_location')}</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={logout}>
        <Icon name="logout" size={20} color="#FFFFFF" />
        <Text style={styles.logoutText}>{t('profile.logout')}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  languageSelectorContainer: {
    alignItems: 'flex-end',
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 20,
    margin: 15,
    alignItems: 'center',
    elevation: 2,
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  name: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  userType: {
    fontSize: 16,
    color: '#666666',
    marginBottom: 10,
  },
  infoSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 20,
    margin: 15,
    elevation: 2,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  infoText: {
    fontSize: 16,
    marginLeft: 15,
    color: '#333333',
  },
  logoutButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    padding: 15,
    margin: 15,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});

export default ProfileScreen;