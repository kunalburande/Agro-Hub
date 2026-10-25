import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { AuthContext } from '../../context/AuthContext';
import axios from 'axios';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { API_CONFIG } from '../../config';

const FarmerDashboard = ({ navigation }) => {
  const { userInfo, userToken } = useContext(AuthContext);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [stats, setStats] = useState({
    totalProducts: 0,
    pendingOrders: 0,
    totalRevenue: 0
  });

  useEffect(() => {
    fetchFarmerData();
  }, []);

  const fetchFarmerData = async () => {
    setIsLoading(true);
    try {
      // Configure headers with JWT token
      const config = {
        headers: { Authorization: `Bearer ${userToken}` }
      };

      // Fetch farmer's products
      const productsResponse = await axios.get(
        `${API_CONFIG.BASE_URL}/products?farmer_id=${userInfo.id}`,
        config
      );
      setProducts(productsResponse.data);

      // Fetch farmer's orders
      const ordersResponse = await axios.get(
        `${API_CONFIG.BASE_URL}/orders`,
        config
      );
      setOrders(ordersResponse.data);

      // Calculate stats
      const pendingOrders = ordersResponse.data.filter(order => order.status === 'pending').length;
      const totalRevenue = ordersResponse.data
        .filter(order => order.status === 'completed')
        .reduce((sum, order) => sum + order.total_price, 0);

      setStats({
        totalProducts: productsResponse.data.length,
        pendingOrders,
        totalRevenue
      });
    } catch (error) {
      console.log('Error fetching farmer data:', error);
      Alert.alert('Error', 'Failed to load your data. Please try again.');
    }
    setIsLoading(false);
  };

  const handleAddProduct = () => {
    navigation.navigate('AddProduct');
  };

  const handleViewOrders = () => {
    navigation.navigate('FarmerOrders', { orders });
  };

  const handleViewStorage = () => {
    navigation.navigate('StorageTracking');
  };

  const renderProductItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.productItem}
      onPress={() => navigation.navigate('ProductDetails', { product: item })}
    >
      <View style={styles.productInfo}>
        <Text style={styles.productName}>{item.name}</Text>
        <Text style={styles.productPrice}>₹{item.price} per unit</Text>
        <Text style={styles.productQuantity}>Quantity: {item.quantity}</Text>
      </View>
      <View style={styles.productStatus}>
        <Text style={[
          styles.statusText,
          item.status === 'available' ? styles.statusAvailable : styles.statusSold
        ]}>
          {item.status.toUpperCase()}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Farmer Dashboard</Text>
        <Text style={styles.headerSubtitle}>Welcome, {userInfo?.name}</Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{stats.totalProducts}</Text>
          <Text style={styles.statLabel}>Products</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{stats.pendingOrders}</Text>
          <Text style={styles.statLabel}>Pending Orders</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>₹{stats.totalRevenue}</Text>
          <Text style={styles.statLabel}>Revenue</Text>
        </View>
      </View>

      <View style={styles.actionButtonsContainer}>
        <TouchableOpacity style={styles.actionButton} onPress={handleAddProduct}>
          <Icon name="plus-circle" size={24} color="#FFFFFF" />
          <Text style={styles.actionButtonText}>Add Product</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={handleViewOrders}>
          <Icon name="clipboard-list" size={24} color="#FFFFFF" />
          <Text style={styles.actionButtonText}>View Orders</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={handleViewStorage}>
          <Icon name="warehouse" size={24} color="#FFFFFF" />
          <Text style={styles.actionButtonText}>Storage</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.productsContainer}>
        <Text style={styles.sectionTitle}>Your Products</Text>
        {products.length > 0 ? (
          <FlatList
            data={products}
            renderItem={renderProductItem}
            keyExtractor={item => item._id}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>You haven't added any products yet.</Text>
            <TouchableOpacity onPress={handleAddProduct}>
              <Text style={styles.emptyStateAction}>Add your first product</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#4CAF50',
    padding: 20,
    paddingTop: 40,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#FFFFFF',
    opacity: 0.8,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    margin: 15,
    padding: 15,
    elevation: 2,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  statLabel: {
    fontSize: 12,
    color: '#666666',
    marginTop: 5,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    marginBottom: 15,
  },
  actionButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 5,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginLeft: 5,
  },
  productsContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333333',
  },
  productItem: {
    flexDirection: 'row',
    backgroundColor: '#F9F9F9',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    elevation: 1,
  },
  productInfo: {
    flex: 3,
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
  },
  productPrice: {
    fontSize: 14,
    color: '#4CAF50',
    marginTop: 5,
  },
  productQuantity: {
    fontSize: 14,
    color: '#666666',
    marginTop: 5,
  },
  productStatus: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusText: {
    fontWeight: 'bold',
    fontSize: 12,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  statusAvailable: {
    backgroundColor: '#E8F5E9',
    color: '#4CAF50',
  },
  statusSold: {
    backgroundColor: '#FFEBEE',
    color: '#F44336',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 30,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666666',
    marginBottom: 10,
  },
  emptyStateAction: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: 'bold',
  },
});

export default FarmerDashboard;