import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { AuthContext } from '../../context/AuthContext';
import axios from 'axios';
import { API_CONFIG } from '../../config';

const ProductDetails = ({ route, navigation }) => {
  const { product } = route.params;
  const { userToken } = useContext(AuthContext);
  const [isLoading, setIsLoading] = useState(false);

  const handleEdit = () => {
    navigation.navigate('EditProduct', { product });
  };

  const handleDelete = () => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this product?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: deleteProduct }
      ]
    );
  };

  const deleteProduct = async () => {
    setIsLoading(true);
    try {
      const config = {
        headers: { Authorization: `Bearer ${userToken}` }
      };

      await axios.delete(
        `${API_CONFIG.BASE_URL}/products/${product._id}`,
        config
      );

      Alert.alert(
        'Success',
        'Product deleted successfully',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      console.log('Error deleting product:', error);
      Alert.alert('Error', 'Failed to delete product. Please try again.');
    }
    setIsLoading(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'available':
        return '#4CAF50';
      case 'sold':
        return '#F44336';
      case 'reserved':
        return '#FF9800';
      default:
        return '#757575';
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Product Details</Text>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4CAF50" />
        </View>
      ) : (
        <View style={styles.contentContainer}>
          <View style={styles.imageContainer}>
            {product.image ? (
              <Image source={{ uri: product.image }} style={styles.productImage} />
            ) : (
              <View style={styles.placeholderImage}>
                <Icon name="image-off" size={50} color="#CCCCCC" />
                <Text style={styles.placeholderText}>No Image</Text>
              </View>
            )}
          </View>

          <View style={styles.productInfo}>
            <View style={styles.nameAndStatus}>
              <Text style={styles.productName}>{product.name}</Text>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(product.status) + '20' }]}>
                <Text style={[styles.statusText, { color: getStatusColor(product.status) }]}>
                  {product.status.toUpperCase()}
                </Text>
              </View>
            </View>

            <Text style={styles.price}>₹{product.price} per {product.unit}</Text>
            
            <View style={styles.detailRow}>
              <Icon name="tag-outline" size={20} color="#757575" />
              <Text style={styles.detailText}>Category: {product.category}</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Icon name="package-variant" size={20} color="#757575" />
              <Text style={styles.detailText}>Quantity: {product.quantity} {product.unit}</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Icon name="map-marker-outline" size={20} color="#757575" />
              <Text style={styles.detailText}>Location: {product.location}</Text>
            </View>

            <View style={styles.descriptionContainer}>
              <Text style={styles.sectionTitle}>Description</Text>
              <Text style={styles.description}>{product.description}</Text>
            </View>

            {product.storage_facility && (
              <View style={styles.storageContainer}>
                <Text style={styles.sectionTitle}>Storage Information</Text>
                <View style={styles.storageFacility}>
                  <Icon name="warehouse" size={20} color="#4CAF50" />
                  <Text style={styles.storageText}>
                    Stored at: {product.storage_facility.name}
                  </Text>
                </View>
                <Text style={styles.storageAddress}>
                  {product.storage_facility.address}
                </Text>
              </View>
            )}

            <View style={styles.actionButtons}>
              <TouchableOpacity 
                style={[styles.actionButton, styles.editButton]}
                onPress={handleEdit}
              >
                <Icon name="pencil" size={20} color="#FFFFFF" />
                <Text style={styles.buttonText}>Edit</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.actionButton, styles.deleteButton]}
                onPress={handleDelete}
              >
                <Icon name="delete" size={20} color="#FFFFFF" />
                <Text style={styles.buttonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </ScrollView>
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
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 15,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  contentContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    marginTop: -20,
    paddingBottom: 30,
  },
  imageContainer: {
    height: 250,
    width: '100%',
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  productImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderImage: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: '#AAAAAA',
    marginTop: 10,
  },
  productInfo: {
    padding: 20,
  },
  nameAndStatus: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  productName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
  },
  statusText: {
    fontWeight: 'bold',
    fontSize: 12,
  },
  price: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 15,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  detailText: {
    fontSize: 16,
    color: '#333333',
    marginLeft: 10,
  },
  descriptionContainer: {
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    color: '#555555',
    lineHeight: 24,
  },
  storageContainer: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#F9F9F9',
    borderRadius: 10,
  },
  storageFacility: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  storageText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginLeft: 10,
  },
  storageAddress: {
    fontSize: 14,
    color: '#666666',
    marginLeft: 30,
    marginTop: 5,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 30,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 5,
  },
  editButton: {
    backgroundColor: '#4CAF50',
  },
  deleteButton: {
    backgroundColor: '#F44336',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginLeft: 5,
  },
});

export default ProductDetails;