import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Alert,
  Image
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { API_URL } from '../../config';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import * as ImagePicker from 'expo-image-picker';

const QualityInspection = () => {
  const { authState } = useAuth();
  const navigation = useNavigation();
  const route = useRoute();
  const { productId } = route.params || {};
  
  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState(null);
  const [qualityStatus, setQualityStatus] = useState('Good');
  const [moisture, setMoisture] = useState('');
  const [temperature, setTemperature] = useState('');
  const [inspectionNotes, setInspectionNotes] = useState('');
  const [inspectionImage, setInspectionImage] = useState(null);

  useEffect(() => {
    if (productId) {
      fetchProductDetails();
    } else {
      setLoading(false);
    }
  }, [productId]);

  const fetchProductDetails = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${API_URL}/api/facility/product/${productId}`,
        {
          headers: {
            'Authorization': `Bearer ${authState.token}`
          }
        }
      );
      
      if (response.data) {
        setProduct(response.data);
        setQualityStatus(response.data.qualityStatus || 'Good');
        setMoisture(response.data.moisture?.toString() || '');
        setTemperature(response.data.temperature?.toString() || '');
        setInspectionNotes(response.data.inspectionNotes || '');
        setInspectionImage(response.data.inspectionImage || null);
      }
    } catch (error) {
      console.error('Error fetching product details:', error);
      Alert.alert('Error', 'Failed to load product details');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (permissionResult.granted === false) {
        Alert.alert('Permission Required', 'You need to grant camera roll permissions to upload images');
        return;
      }
      
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });
      
      if (!result.canceled) {
        setInspectionImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const takePhoto = async () => {
    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      
      if (permissionResult.granted === false) {
        Alert.alert('Permission Required', 'You need to grant camera permissions to take photos');
        return;
      }
      
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });
      
      if (!result.canceled) {
        setInspectionImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo');
    }
  };

  const submitInspection = async () => {
    if (!qualityStatus) {
      Alert.alert('Error', 'Please select a quality status');
      return;
    }

    try {
      setLoading(true);
      
      // Create form data for image upload
      const formData = new FormData();
      formData.append('qualityStatus', qualityStatus);
      
      if (moisture) {
        formData.append('moisture', parseFloat(moisture));
      }
      
      if (temperature) {
        formData.append('temperature', parseFloat(temperature));
      }
      
      if (inspectionNotes) {
        formData.append('inspectionNotes', inspectionNotes);
      }
      
      if (inspectionImage && inspectionImage.startsWith('file://')) {
        const filename = inspectionImage.split('/').pop();
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : 'image/jpeg';
        
        formData.append('inspectionImage', {
          uri: inspectionImage,
          name: filename,
          type,
        });
      }

      let url = `${API_URL}/api/facility/inspection`;
      if (productId) {
        url = `${API_URL}/api/facility/inspection/${productId}`;
      }
      
      const response = await axios.post(
        url,
        formData,
        {
          headers: {
            'Authorization': `Bearer ${authState.token}`,
            'Content-Type': 'multipart/form-data',
          }
        }
      );
      
      if (response.data) {
        Alert.alert(
          'Success', 
          'Quality inspection submitted successfully',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      }
    } catch (error) {
      console.error('Error submitting inspection:', error);
      Alert.alert('Error', 'Failed to submit quality inspection');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Quality Inspection</Text>
        {product && (
          <Text style={styles.productName}>{product.name}</Text>
        )}
      </View>

      {product && (
        <View style={styles.productCard}>
          <View style={styles.productInfo}>
            <Text style={styles.infoLabel}>Farmer:</Text>
            <Text style={styles.infoValue}>{product.farmerName}</Text>
          </View>
          <View style={styles.productInfo}>
            <Text style={styles.infoLabel}>Quantity:</Text>
            <Text style={styles.infoValue}>{product.quantity} {product.unit}</Text>
          </View>
          <View style={styles.productInfo}>
            <Text style={styles.infoLabel}>Storage Location:</Text>
            <Text style={styles.infoValue}>{product.storageLocation || 'Not assigned'}</Text>
          </View>
          <View style={styles.productInfo}>
            <Text style={styles.infoLabel}>Stored on:</Text>
            <Text style={styles.infoValue}>{new Date(product.storedDate).toLocaleDateString()}</Text>
          </View>
        </View>
      )}

      <View style={styles.formSection}>
        <Text style={styles.sectionTitle}>Quality Assessment</Text>
        
        <Text style={styles.inputLabel}>Quality Status *</Text>
        <View style={styles.qualityButtons}>
          {['Good', 'Average', 'Poor'].map(status => (
            <TouchableOpacity
              key={status}
              style={[
                styles.qualityButton,
                qualityStatus === status && 
                { 
                  backgroundColor: 
                    status === 'Good' ? '#4CAF50' : 
                    status === 'Average' ? '#FFC107' : '#F44336' 
                }
              ]}
              onPress={() => setQualityStatus(status)}
            >
              <Text style={[
                styles.qualityButtonText,
                qualityStatus === status && styles.activeQualityButtonText
              ]}>
                {status}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        
        <Text style={styles.inputLabel}>Moisture Content (%)</Text>
        <TextInput
          style={styles.textInput}
          placeholder="Enter moisture percentage"
          value={moisture}
          onChangeText={setMoisture}
          keyboardType="numeric"
        />
        
        <Text style={styles.inputLabel}>Temperature (°C)</Text>
        <TextInput
          style={styles.textInput}
          placeholder="Enter storage temperature"
          value={temperature}
          onChangeText={setTemperature}
          keyboardType="numeric"
        />
        
        <Text style={styles.inputLabel}>Inspection Notes</Text>
        <TextInput
          style={[styles.textInput, styles.textArea]}
          placeholder="Add detailed notes about product quality"
          value={inspectionNotes}
          onChangeText={setInspectionNotes}
          multiline={true}
          numberOfLines={4}
        />
        
        <Text style={styles.inputLabel}>Inspection Image</Text>
        <View style={styles.imageButtons}>
          <TouchableOpacity 
            style={styles.imageButton}
            onPress={pickImage}
          >
            <Icon name="image" size={20} color="#fff" />
            <Text style={styles.imageButtonText}>Gallery</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.imageButton}
            onPress={takePhoto}
          >
            <Icon name="camera" size={20} color="#fff" />
            <Text style={styles.imageButtonText}>Camera</Text>
          </TouchableOpacity>
        </View>
        
        {inspectionImage && (
          <View style={styles.imagePreviewContainer}>
            <Image 
              source={{ uri: inspectionImage }} 
              style={styles.imagePreview} 
            />
            <TouchableOpacity 
              style={styles.removeImageButton}
              onPress={() => setInspectionImage(null)}
            >
              <Icon name="close-circle" size={24} color="#F44336" />
            </TouchableOpacity>
          </View>
        )}
      </View>
      
      <TouchableOpacity 
        style={styles.submitButton}
        onPress={submitInspection}
      >
        <Text style={styles.submitButtonText}>Submit Inspection</Text>
      </TouchableOpacity>
    </ScrollView>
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
  productName: {
    fontSize: 18,
    color: '#666',
    marginTop: 4,
  },
  productCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  productInfo: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  infoLabel: {
    width: 120,
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  infoValue: {
    flex: 1,
    fontSize: 14,
    color: '#666',
  },
  formSection: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  qualityButtons: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  qualityButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E0E0E0',
    marginRight: 8,
    borderRadius: 4,
  },
  qualityButtonText: {
    fontWeight: 'bold',
    color: '#666',
  },
  activeQualityButtonText: {
    color: '#fff',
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
  imageButtons: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  imageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2196F3',
    borderRadius: 4,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginRight: 12,
  },
  imageButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  imagePreviewContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: 4,
    backgroundColor: '#E0E0E0',
  },
  removeImageButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  submitButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 4,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 24,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default QualityInspection;