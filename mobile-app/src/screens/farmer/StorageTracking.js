import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { AuthContext } from '../../context/AuthContext';
import axios from 'axios';
import { API_CONFIG } from '../../config';

const StorageTracking = ({ navigation }) => {
  const { userInfo, userToken } = useContext(AuthContext);
  const [isLoading, setIsLoading] = useState(true);
  const [storageFacilities, setStorageFacilities] = useState([]);
  const [storedProducts, setStoredProducts] = useState([]);

  useEffect(() => {
    fetchStorageData();
  }, []);

  const fetchStorageData = async () => {
    setIsLoading(true);
    try {
      const config = {
        headers: { Authorization: `Bearer ${userToken}` }
      };

      // Fetch all storage facilities
      const facilitiesResponse = await axios.get(
        `${API_CONFIG.BASE_URL}/storage-facilities`,
        config
      );
      setStorageFacilities(facilitiesResponse.data);

      // Fetch farmer's products that are in storage
      const productsResponse = await axios.get(
        `${API_CONFIG.BASE_URL}/products?farmer_id=${userInfo.id}&in_storage=true`,
        config
      );
      setStoredProducts(productsResponse.data);
    } catch (error) {
      console.log('Error fetching storage data:', error);
      Alert.alert('Error', 'Failed to load storage information. Please try again.');
    }
    setIsLoading(false);
  };

  const handleAddToStorage = () => {
    navigation.navigate('SelectStorageFacility', { storageFacilities });
  };

  const renderStorageFacilityItem = ({ item }) => {
    // Count products stored in this facility
    const productsInFacility = storedProducts.filter(
      product => product.storage_facility && product.storage_facility._id === item._id
    );

    return (
      <TouchableOpacity 
        style={styles.facilityItem}
        onPress={() => navigation.navigate('StorageFacilityDetails', { facility: item, products: productsInFacility })}
      >
        <View style={styles.facilityInfo}>
          <Text style={styles.facilityName}>{item.name}</Text>
          <Text style={styles.facilityAddress}>{item.address}</Text>
          <View style={styles.facilityStats}>
            <Icon name="package-variant" size={16} color="#4CAF50" />
            <Text style={styles.statsText}>
              {productsInFacility.length} products stored
            </Text>
          </View>
        </View>
        <Icon name="chevron-right" size={24} color="#AAAAAA" />
      </TouchableOpacity>
    );
  };

  const renderProductItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.productItem}
      onPress={() => navigation.navigate('ProductDetails', { product: item })}
    >
      <View style={styles.productInfo}>
        <Text style={styles.productName}>{item.name}</Text>
        <Text style={styles.productQuantity}>
          {item.quantity} {item.unit} • ₹{item.price}/{item.unit}
        </Text>
        {item.storage_facility && (
          <Text style={styles.storageInfo}>
            Stored at: {item.storage_facility.name}
          </Text>
        )}
      </View>
      <View style={styles.productStatus}>
        <Text style={[
          styles.statusText,
          item.quality_grade === 'A' ? styles.gradeA :
          item.quality_grade === 'B' ? styles.gradeB :
          styles.gradeC
        ]}>
          Grade {item.quality_grade || 'Pending'}
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Storage Tracking</Text>
      </View>

      <View style={styles.contentContainer}>
        <View style={styles.actionButtonContainer}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={handleAddToStorage}
          >
            <Icon name="plus-circle" size={20} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>Add Product to Storage</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Nearby Storage Facilities</Text>
          {storageFacilities.length > 0 ? (
            <FlatList
              data={storageFacilities}
              renderItem={renderStorageFacilityItem}
              keyExtractor={item => item._id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.facilitiesListContainer}
            />
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No storage facilities available in your area.</Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Products in Storage</Text>
          {storedProducts.length > 0 ? (
            <FlatList
              data={storedProducts}
              renderItem={renderProductItem}
              keyExtractor={item => item._id}
              showsVerticalScrollIndicator={false}
            />
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>You don't have any products in storage.</Text>
              <TouchableOpacity onPress={handleAddToStorage}>
                <Text style={styles.emptyStateAction}>Add a product to storage</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  contentContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    marginTop: -20,
    padding: 20,
  },
  actionButtonContainer: {
    marginBottom: 20,
  },
  actionButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 15,
  },
  facilitiesListContainer: {
    paddingRight: 20,
  },
  facilityItem: {
    backgroundColor: '#F9F9F9',
    borderRadius: 10,
    padding: 15,
    marginRight: 15,
    width: 250,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  facilityInfo: {
    flex: 1,
  },
  facilityName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
  },
  facilityAddress: {
    fontSize: 14,
    color: '#666666',
    marginTop: 5,
  },
  facilityStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  statsText: {
    fontSize: 14,
    color: '#4CAF50',
    marginLeft: 5,
  },
  productItem: {
    flexDirection: 'row',
    backgroundColor: '#F9F9F9',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
  },
  productInfo: {
    flex: 3,
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
  },
  productQuantity: {
    fontSize: 14,
    color: '#666666',
    marginTop: 5,
  },
  storageInfo: {
    fontSize: 14,
    color: '#4CAF50',
    marginTop: 5,
  },
  productStatus: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusText: {
    fontWeight: 'bold',
    fontSize: 14,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  gradeA: {
    backgroundColor: '#E8F5E9',
    color: '#4CAF50',
  },
  gradeB: {
    backgroundColor: '#FFF8E1',
    color: '#FFA000',
  },
  gradeC: {
    backgroundColor: '#FFEBEE',
    color: '#F44336',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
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

export default StorageTracking;