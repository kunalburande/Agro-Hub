import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator,
  RefreshControl,
  Image
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { API_URL } from '../../config';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const FacilityDashboard = () => {
  const { user, authState } = useAuth();
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dashboardData, setDashboardData] = useState({
    storedProducts: [],
    totalCapacity: 0,
    availableCapacity: 0,
    totalFarmers: 0,
    revenue: 0
  });

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${API_URL}/api/facility/dashboard`,
        {
          headers: {
            'Authorization': `Bearer ${authState.token}`
          }
        }
      );
      
      if (response.data) {
        setDashboardData(response.data);
      }
    } catch (error) {
      console.error('Error fetching facility dashboard data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  const renderStoredProductItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.productCard}
      onPress={() => navigation.navigate('ProductDetails', { productId: item._id })}
    >
      <Image 
        source={item.imageUrl ? { uri: item.imageUrl } : require('../../assets/default-product.png')} 
        style={styles.productImage} 
      />
      <View style={styles.productInfo}>
        <Text style={styles.productName}>{item.name}</Text>
        <Text style={styles.farmerName}>Farmer: {item.farmerName}</Text>
        <Text style={styles.productQuantity}>{item.quantity} {item.unit}</Text>
        <Text style={styles.storageDate}>Stored on: {new Date(item.storedDate).toLocaleDateString()}</Text>
      </View>
      <View style={[styles.statusBadge, 
        { backgroundColor: item.qualityStatus === 'Good' ? '#4CAF50' : 
                          item.qualityStatus === 'Average' ? '#FFC107' : '#F44336' }]}>
        <Text style={styles.statusText}>{item.qualityStatus}</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Storage Facility Dashboard</Text>
        <Text style={styles.facilityName}>{user?.fullName || 'Your Facility'}</Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Icon name="warehouse" size={24} color="#4CAF50" />
          <Text style={styles.statValue}>{dashboardData.totalCapacity} tons</Text>
          <Text style={styles.statLabel}>Total Capacity</Text>
        </View>
        <View style={styles.statCard}>
          <Icon name="package-variant" size={24} color="#2196F3" />
          <Text style={styles.statValue}>{dashboardData.availableCapacity} tons</Text>
          <Text style={styles.statLabel}>Available Space</Text>
        </View>
        <View style={styles.statCard}>
          <Icon name="account-group" size={24} color="#FF9800" />
          <Text style={styles.statValue}>{dashboardData.totalFarmers}</Text>
          <Text style={styles.statLabel}>Farmers</Text>
        </View>
        <View style={styles.statCard}>
          <Icon name="currency-inr" size={24} color="#9C27B0" />
          <Text style={styles.statValue}>₹{dashboardData.revenue}</Text>
          <Text style={styles.statLabel}>Revenue</Text>
        </View>
      </View>

      <View style={styles.actionButtonsContainer}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => navigation.navigate('ManageInventory')}
        >
          <Icon name="clipboard-list" size={24} color="#fff" />
          <Text style={styles.actionButtonText}>Manage Inventory</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => navigation.navigate('QualityInspection')}
        >
          <Icon name="check-circle" size={24} color="#fff" />
          <Text style={styles.actionButtonText}>Quality Inspection</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Currently Stored Products</Text>
        <TouchableOpacity onPress={() => navigation.navigate('AllStoredProducts')}>
          <Text style={styles.viewAllText}>View All</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={dashboardData.storedProducts}
        renderItem={renderStoredProductItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.productsList}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#4CAF50"]} />
        }
        ListEmptyComponent={
          <View style={styles.emptyListContainer}>
            <Icon name="package-variant" size={50} color="#E0E0E0" />
            <Text style={styles.emptyListText}>No products currently stored</Text>
            <Text style={styles.emptyListSubText}>Products stored in your facility will appear here</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#4CAF50',
  },
  header: {
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  facilityName: {
    fontSize: 16,
    color: '#666',
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 8,
    color: '#333',
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    width: '48%',
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  viewAllText: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  productsList: {
    paddingBottom: 16,
  },
  productCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 12,
    padding: 12,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  productImage: {
    width: 70,
    height: 70,
    borderRadius: 8,
    backgroundColor: '#E0E0E0',
  },
  productInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  farmerName: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  productQuantity: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  storageDate: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginLeft: 8,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  emptyListContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyListText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 12,
  },
  emptyListSubText: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginTop: 8,
  },
});

export default FacilityDashboard;