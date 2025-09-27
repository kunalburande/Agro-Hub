import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  Alert,
  Modal
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { API_URL } from '../../config';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const ManageInventory = () => {
  const { authState } = useAuth();
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [inventory, setInventory] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [storageLocation, setStorageLocation] = useState('');
  const [notes, setNotes] = useState('');

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${API_URL}/api/facility/inventory`,
        {
          headers: {
            'Authorization': `Bearer ${authState.token}`
          }
        }
      );
      
      if (response.data) {
        setInventory(response.data);
      }
    } catch (error) {
      console.error('Error fetching inventory:', error);
      Alert.alert('Error', 'Failed to load inventory data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchInventory();
  };

  const handleUpdateStorage = async () => {
    if (!selectedProduct || !storageLocation) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    try {
      setLoading(true);
      const response = await axios.put(
        `${API_URL}/api/facility/inventory/${selectedProduct._id}`,
        {
          storageLocation,
          notes
        },
        {
          headers: {
            'Authorization': `Bearer ${authState.token}`
          }
        }
      );
      
      if (response.data) {
        Alert.alert('Success', 'Storage information updated successfully');
        setModalVisible(false);
        fetchInventory();
      }
    } catch (error) {
      console.error('Error updating storage info:', error);
      Alert.alert('Error', 'Failed to update storage information');
    } finally {
      setLoading(false);
    }
  };

  const handleReleaseProduct = async (productId) => {
    Alert.alert(
      'Confirm Release',
      'Are you sure you want to release this product from storage?',
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Release',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              const response = await axios.post(
                `${API_URL}/api/facility/release/${productId}`,
                {},
                {
                  headers: {
                    'Authorization': `Bearer ${authState.token}`
                  }
                }
              );
              
              if (response.data) {
                Alert.alert('Success', 'Product released from storage');
                fetchInventory();
              }
            } catch (error) {
              console.error('Error releasing product:', error);
              Alert.alert('Error', 'Failed to release product');
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  const openUpdateModal = (product) => {
    setSelectedProduct(product);
    setStorageLocation(product.storageLocation || '');
    setNotes(product.notes || '');
    setModalVisible(true);
  };

  const filteredInventory = inventory.filter(item => {
    const matchesSearch = 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.farmerName.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (filterStatus === 'All') {
      return matchesSearch;
    } else {
      return matchesSearch && item.qualityStatus === filterStatus;
    }
  });

  const renderInventoryItem = ({ item }) => (
    <View style={styles.inventoryCard}>
      <View style={styles.inventoryHeader}>
        <Text style={styles.productName}>{item.name}</Text>
        <View style={[styles.statusBadge, 
          { backgroundColor: item.qualityStatus === 'Good' ? '#4CAF50' : 
                            item.qualityStatus === 'Average' ? '#FFC107' : '#F44336' }]}>
          <Text style={styles.statusText}>{item.qualityStatus}</Text>
        </View>
      </View>
      
      <View style={styles.inventoryDetails}>
        <Text style={styles.detailText}>Farmer: {item.farmerName}</Text>
        <Text style={styles.detailText}>Quantity: {item.quantity} {item.unit}</Text>
        <Text style={styles.detailText}>Storage Location: {item.storageLocation || 'Not assigned'}</Text>
        <Text style={styles.detailText}>Stored on: {new Date(item.storedDate).toLocaleDateString()}</Text>
        {item.notes && <Text style={styles.notesText}>Notes: {item.notes}</Text>}
      </View>
      
      <View style={styles.actionButtons}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.updateButton]}
          onPress={() => openUpdateModal(item)}
        >
          <Icon name="pencil" size={16} color="#fff" />
          <Text style={styles.actionButtonText}>Update</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.actionButton, styles.inspectButton]}
          onPress={() => navigation.navigate('QualityInspection', { productId: item._id })}
        >
          <Icon name="magnify" size={16} color="#fff" />
          <Text style={styles.actionButtonText}>Inspect</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.actionButton, styles.releaseButton]}
          onPress={() => handleReleaseProduct(item._id)}
        >
          <Icon name="logout-variant" size={16} color="#fff" />
          <Text style={styles.actionButtonText}>Release</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Loading inventory...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Manage Inventory</Text>
      </View>

      <View style={styles.searchContainer}>
        <Icon name="magnify" size={20} color="#666" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by product or farmer name"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <View style={styles.filterContainer}>
        <Text style={styles.filterLabel}>Filter by status:</Text>
        <View style={styles.filterButtons}>
          {['All', 'Good', 'Average', 'Poor'].map(status => (
            <TouchableOpacity
              key={status}
              style={[
                styles.filterButton,
                filterStatus === status && styles.activeFilterButton
              ]}
              onPress={() => setFilterStatus(status)}
            >
              <Text style={[
                styles.filterButtonText,
                filterStatus === status && styles.activeFilterButtonText
              ]}>
                {status}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={filteredInventory}
        renderItem={renderInventoryItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.inventoryList}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#4CAF50"]} />
        }
        ListEmptyComponent={
          <View style={styles.emptyListContainer}>
            <Icon name="package-variant" size={50} color="#E0E0E0" />
            <Text style={styles.emptyListText}>No products in inventory</Text>
            <Text style={styles.emptyListSubText}>Products stored in your facility will appear here</Text>
          </View>
        }
      />

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Update Storage Information</Text>
            <Text style={styles.modalSubtitle}>{selectedProduct?.name}</Text>
            
            <Text style={styles.inputLabel}>Storage Location *</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Enter storage location (e.g., Rack A-12)"
              value={storageLocation}
              onChangeText={setStorageLocation}
            />
            
            <Text style={styles.inputLabel}>Notes</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              placeholder="Add any notes about storage conditions"
              value={notes}
              onChangeText={setNotes}
              multiline={true}
              numberOfLines={4}
            />
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleUpdateStorage}
              >
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
  },
  filterContainer: {
    marginBottom: 16,
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  filterButtons: {
    flexDirection: 'row',
  },
  filterButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#E0E0E0',
    marginRight: 8,
  },
  activeFilterButton: {
    backgroundColor: '#4CAF50',
  },
  filterButtonText: {
    color: '#666',
    fontWeight: 'bold',
  },
  activeFilterButtonText: {
    color: '#fff',
  },
  inventoryList: {
    paddingBottom: 16,
  },
  inventoryCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  inventoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  productName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  inventoryDetails: {
    marginBottom: 12,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  notesText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
    flex: 1,
    marginHorizontal: 4,
  },
  updateButton: {
    backgroundColor: '#2196F3',
  },
  inspectButton: {
    backgroundColor: '#FF9800',
  },
  releaseButton: {
    backgroundColor: '#F44336',
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
    marginLeft: 4,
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
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 20,
    width: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  textInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 4,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  modalButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 4,
    marginLeft: 12,
  },
  cancelButton: {
    backgroundColor: '#E0E0E0',
  },
  cancelButtonText: {
    color: '#333',
    fontWeight: 'bold',
  },
  saveButton: {
    backgroundColor: '#4CAF50',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default ManageInventory;