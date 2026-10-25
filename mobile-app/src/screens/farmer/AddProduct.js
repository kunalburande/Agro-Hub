import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Image
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import * as ImagePicker from 'expo-image-picker';
import { AuthContext } from '../../context/AuthContext';
import axios from 'axios';
import { API_CONFIG } from '../../config';

const AddProduct = ({ navigation }) => {
  const { userInfo, userToken } = useContext(AuthContext);
  const [isLoading, setIsLoading] = useState(false);
  const [productData, setProductData] = useState({
    name: '',
    description: '',
    category: 'vegetables',
    price: '',
    quantity: '',
    unit: 'kg',
    image: null
  });

  const categories = [
    { label: 'Vegetables', value: 'vegetables' },
    { label: 'Fruits', value: 'fruits' },
    { label: 'Grains', value: 'grains' },
    { label: 'Dairy', value: 'dairy' },
    { label: 'Spices', value: 'spices' },
    { label: 'Other', value: 'other' }
  ];

  const units = [
    { label: 'Kilogram (kg)', value: 'kg' },
    { label: 'Gram (g)', value: 'g' },
    { label: 'Liter (L)', value: 'l' },
    { label: 'Piece', value: 'piece' },
    { label: 'Dozen', value: 'dozen' },
    { label: 'Quintal', value: 'quintal' }
  ];

  const handleInputChange = (field, value) => {
    setProductData({
      ...productData,
      [field]: value
    });
  };

  const pickImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (permissionResult.granted === false) {
        Alert.alert('Permission Required', 'You need to grant camera roll permissions to upload images.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        base64: true
      });

      if (!result.canceled) {
        setProductData({
          ...productData,
          image: result.assets[0].uri
        });
      }
    } catch (error) {
      console.log('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const validateForm = () => {
    if (!productData.name.trim()) {
      Alert.alert('Error', 'Please enter product name');
      return false;
    }
    if (!productData.description.trim()) {
      Alert.alert('Error', 'Please enter product description');
      return false;
    }
    if (!productData.price || isNaN(productData.price)) {
      Alert.alert('Error', 'Please enter a valid price');
      return false;
    }
    if (!productData.quantity || isNaN(productData.quantity)) {
      Alert.alert('Error', 'Please enter a valid quantity');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      // Prepare form data
      const formData = {
        ...productData,
        price: parseFloat(productData.price),
        quantity: parseFloat(productData.quantity),
        farmer_id: userInfo.id,
        status: 'available',
        location: userInfo.location || 'Unknown'
      };

      // Configure headers with JWT token
      const config = {
        headers: { 
          'Authorization': `Bearer ${userToken}`,
          'Content-Type': 'application/json'
        }
      };

      // Send request to add product
      const response = await axios.post(
        `${API_CONFIG.BASE_URL}/products`,
        formData,
        config
      );

      Alert.alert(
        'Success',
        'Product added successfully!',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      console.log('Error adding product:', error);
      Alert.alert('Error', 'Failed to add product. Please try again.');
    }
    setIsLoading(false);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Add New Product</Text>
      </View>

      <View style={styles.formContainer}>
        <Text style={styles.label}>Product Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter product name"
          value={productData.name}
          onChangeText={(text) => handleInputChange('name', text)}
        />

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Describe your product (quality, freshness, etc.)"
          value={productData.description}
          onChangeText={(text) => handleInputChange('description', text)}
          multiline
          numberOfLines={4}
        />

        <Text style={styles.label}>Category</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={productData.category}
            style={styles.picker}
            onValueChange={(value) => handleInputChange('category', value)}
          >
            {categories.map((category, index) => (
              <Picker.Item key={index} label={category.label} value={category.value} />
            ))}
          </Picker>
        </View>

        <View style={styles.rowContainer}>
          <View style={styles.halfInput}>
            <Text style={styles.label}>Price (₹)</Text>
            <TextInput
              style={styles.input}
              placeholder="Price per unit"
              value={productData.price}
              onChangeText={(text) => handleInputChange('price', text)}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.halfInput}>
            <Text style={styles.label}>Quantity</Text>
            <TextInput
              style={styles.input}
              placeholder="Available quantity"
              value={productData.quantity}
              onChangeText={(text) => handleInputChange('quantity', text)}
              keyboardType="numeric"
            />
          </View>
        </View>

        <Text style={styles.label}>Unit</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={productData.unit}
            style={styles.picker}
            onValueChange={(value) => handleInputChange('unit', value)}
          >
            {units.map((unit, index) => (
              <Picker.Item key={index} label={unit.label} value={unit.value} />
            ))}
          </Picker>
        </View>

        <Text style={styles.label}>Product Image</Text>
        <TouchableOpacity style={styles.imagePickerButton} onPress={pickImage}>
          <Text style={styles.imagePickerText}>
            {productData.image ? 'Change Image' : 'Select Image'}
          </Text>
        </TouchableOpacity>

        {productData.image && (
          <View style={styles.imagePreviewContainer}>
            <Image source={{ uri: productData.image }} style={styles.imagePreview} />
          </View>
        )}

        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleSubmit}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitButtonText}>Add Product</Text>
          )}
        </TouchableOpacity>
      </View>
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
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  formContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    marginTop: -20,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginTop: 15,
    marginBottom: 5,
  },
  input: {
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    backgroundColor: '#F9F9F9',
  },
  picker: {
    height: 50,
  },
  rowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    width: '48%',
  },
  imagePickerButton: {
    backgroundColor: '#E8F5E9',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#4CAF50',
    borderStyle: 'dashed',
  },
  imagePickerText: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  imagePreviewContainer: {
    marginTop: 15,
    alignItems: 'center',
  },
  imagePreview: {
    width: 200,
    height: 150,
    borderRadius: 8,
  },
  submitButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginTop: 30,
    marginBottom: 20,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default AddProduct;