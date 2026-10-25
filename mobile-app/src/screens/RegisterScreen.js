import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';

const RegisterScreen = ({ navigation }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [location, setLocation] = useState('');
  const [userType, setUserType] = useState('consumer');
  
  // Farmer specific fields
  const [farmSize, setFarmSize] = useState('');
  const [cropTypes, setCropTypes] = useState('');
  
  // Storage facility specific fields
  const [storageCapacity, setStorageCapacity] = useState('');
  const [storageType, setStorageType] = useState('');
  
  // Consumer specific fields
  const [preferredPaymentMethod, setPreferredPaymentMethod] = useState('');
  
  const { register, isLoading } = useAuth();

  const handleRegister = () => {
    // Base user data
    const userData = {
      name,
      email,
      phone,
      password,
      location,
      user_type: userType
    };
    
    // Add user type specific data
    if (userType === 'farmer') {
      userData.farm_size = farmSize;
      userData.crop_types = cropTypes;
    } else if (userType === 'storage_facility') {
      userData.storage_capacity = storageCapacity;
      userData.storage_type = storageType;
    } else if (userType === 'consumer') {
      userData.preferred_payment_method = preferredPaymentMethod;
    }
    
    register(userData);
  };

  // Render common fields for all user types
  const renderCommonFields = () => (
    <>
      <TextInput
        style={styles.input}
        placeholder="Full Name"
        value={name}
        onChangeText={setName}
      />
      
      <TextInput
        style={styles.input}
        placeholder="Email Address"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />
      
      <TextInput
        style={styles.input}
        placeholder="Phone Number"
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
      />
      
      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      
      <TextInput
        style={styles.input}
        placeholder="Location"
        value={location}
        onChangeText={setLocation}
      />
    </>
  );

  // Render farmer specific fields
  const renderFarmerFields = () => (
    <>
      <Text style={styles.fieldGroupTitle}>Farmer Details</Text>
      <TextInput
        style={styles.input}
        placeholder="Farm Size (in acres)"
        keyboardType="numeric"
        value={farmSize}
        onChangeText={setFarmSize}
      />
      
      <TextInput
        style={styles.input}
        placeholder="Crop Types (comma separated)"
        value={cropTypes}
        onChangeText={setCropTypes}
      />
    </>
  );

  // Render storage facility specific fields
  const renderStorageFacilityFields = () => (
    <>
      <Text style={styles.fieldGroupTitle}>Storage Facility Details</Text>
      <TextInput
        style={styles.input}
        placeholder="Storage Capacity (in tons)"
        keyboardType="numeric"
        value={storageCapacity}
        onChangeText={setStorageCapacity}
      />
      
      <TextInput
        style={styles.input}
        placeholder="Storage Type (cold, dry, etc.)"
        value={storageType}
        onChangeText={setStorageType}
      />
    </>
  );

  // Render consumer specific fields
  const renderConsumerFields = () => (
    <>
      <Text style={styles.fieldGroupTitle}>Consumer Details</Text>
      <TextInput
        style={styles.input}
        placeholder="Preferred Payment Method"
        value={preferredPaymentMethod}
        onChangeText={setPreferredPaymentMethod}
      />
    </>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <ScrollView style={styles.container}>
        <Text style={styles.title}>Create Account</Text>
        
        <View style={styles.formContainer}>
          <Text style={styles.sectionTitle}>I am a:</Text>
          <View style={styles.userTypeContainer}>
            <TouchableOpacity 
              style={[
                styles.userTypeButton, 
                userType === 'farmer' && styles.selectedUserType
              ]}
              onPress={() => setUserType('farmer')}
            >
              <Text style={[
                styles.userTypeText,
                userType === 'farmer' && styles.selectedUserTypeText
              ]}>Farmer</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[
                styles.userTypeButton, 
                userType === 'consumer' && styles.selectedUserType
              ]}
              onPress={() => setUserType('consumer')}
            >
              <Text style={[
                styles.userTypeText,
                userType === 'consumer' && styles.selectedUserTypeText
              ]}>Consumer</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[
                styles.userTypeButton, 
                userType === 'storage_facility' && styles.selectedUserType
              ]}
              onPress={() => setUserType('storage_facility')}
            >
              <Text style={[
                styles.userTypeText,
                userType === 'storage_facility' && styles.selectedUserTypeText
              ]}>Storage Facility</Text>
            </TouchableOpacity>
          </View>
          
          <Text style={styles.sectionTitle}>Account Information</Text>
          {renderCommonFields()}
          
          {userType === 'farmer' && renderFarmerFields()}
          {userType === 'storage_facility' && renderStorageFacilityFields()}
          {userType === 'consumer' && renderConsumerFields()}
          
          {isLoading ? (
            <ActivityIndicator size="large" color="#4CAF50" style={styles.loader} />
          ) : (
            <TouchableOpacity 
              style={styles.registerButton} 
              onPress={handleRegister}
            >
              <Text style={styles.buttonText}>Register</Text>
            </TouchableOpacity>
          )}
        </View>
        
        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginText}>Login</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}; 

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginTop: 40,
    marginBottom: 30,
    textAlign: 'center',
  },
  formContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
    elevation: 2,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 8,
    marginBottom: 15,
    paddingHorizontal: 15,
    fontSize: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 10,
    marginBottom: 15,
    color: '#333',
  },
  userTypeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  userTypeButton: {
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    width: '30%',
    alignItems: 'center',
  },
  selectedUserType: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  userTypeText: {
    fontSize: 14,
    color: '#555',
  },
  selectedUserTypeText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  registerButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
    marginBottom: 40,
  },
  footerText: {
    fontSize: 16,
    color: '#555',
  },
  loginText: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: 'bold',
    marginLeft: 5,
  },
});

export default RegisterScreen;