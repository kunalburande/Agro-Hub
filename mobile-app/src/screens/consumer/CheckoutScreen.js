import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { AuthContext } from '../../context/AuthContext';
import axios from 'axios';
import { API_CONFIG } from '../../config';

const CheckoutScreen = ({ route, navigation }) => {
  const { products } = route.params;
  const { userInfo, userToken } = useContext(AuthContext);
  const [isLoading, setIsLoading] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState(userInfo.location || '');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  
  const subtotal = products.reduce((sum, product) => sum + product.total_price, 0);
  const deliveryFee = 30;
  const total = subtotal + deliveryFee;

  const handlePlaceOrder = async () => {
    if (!deliveryAddress.trim()) {
      Alert.alert('Error', 'Please enter a delivery address');
      return;
    }

    setIsLoading(true);
    try {
      const config = {
        headers: { Authorization: `Bearer ${userToken}` }
      };

      // Prepare order data
      const orderData = {
        consumer_id: userInfo.id,
        products: products.map(product => ({
          product_id: product._id,
          quantity: product.order_quantity,
          price: product.price
        })),
        delivery_address: deliveryAddress,
        payment_method: paymentMethod,
        total_price: total,
        status: 'pending'
      };

      // Create order
      const response = await axios.post(
        `${API_CONFIG.BASE_URL}/orders`,
        orderData,
        config
      );

      // If order is successful and products came from cart, clear those items from cart
      if (products[0].cart_item_id) {
        const cartItemIds = products.map(product => product.cart_item_id);
        
        // Delete cart items
        await Promise.all(
          cartItemIds.map(id => 
            axios.delete(`${API_CONFIG.BASE_URL}/cart/${id}`, config)
          )
        );
      }

      // Show success message and navigate to order confirmation
      Alert.alert(
        'Order Placed Successfully',
        'Your order has been placed and will be processed soon.',
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('OrderConfirmation', { 
              orderId: response.data._id,
              total: total
            })
          }
        ]
      );
    } catch (error) {
      console.log('Error placing order:', error);
      Alert.alert('Error', 'Failed to place order. Please try again.');
    }
    setIsLoading(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
      </View>

      <ScrollView style={styles.contentContainer}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Delivery Address</Text>
          <TextInput
            style={styles.addressInput}
            placeholder="Enter your full delivery address"
            value={deliveryAddress}
            onChangeText={setDeliveryAddress}
            multiline
            numberOfLines={3}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Method</Text>
          <View style={styles.paymentOptions}>
            <TouchableOpacity 
              style={[
                styles.paymentOption,
                paymentMethod === 'cod' && styles.selectedPaymentOption
              ]}
              onPress={() => setPaymentMethod('cod')}
            >
              <Icon 
                name="cash" 
                size={24} 
                color={paymentMethod === 'cod' ? '#4CAF50' : '#666666'} 
              />
              <Text style={[
                styles.paymentOptionText,
                paymentMethod === 'cod' && styles.selectedPaymentOptionText
              ]}>
                Cash on Delivery
              </Text>
              {paymentMethod === 'cod' && (
                <Icon name="check-circle" size={20} color="#4CAF50" style={styles.checkIcon} />
              )}
            </TouchableOpacity>

            <TouchableOpacity 
              style={[
                styles.paymentOption,
                paymentMethod === 'upi' && styles.selectedPaymentOption
              ]}
              onPress={() => setPaymentMethod('upi')}
            >
              <Icon 
                name="cellphone" 
                size={24} 
                color={paymentMethod === 'upi' ? '#4CAF50' : '#666666'} 
              />
              <Text style={[
                styles.paymentOptionText,
                paymentMethod === 'upi' && styles.selectedPaymentOptionText
              ]}>
                UPI Payment
              </Text>
              {paymentMethod === 'upi' && (
                <Icon name="check-circle" size={20} color="#4CAF50" style={styles.checkIcon} />
              )}
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          
          <View style={styles.orderItems}>
            {products.map((product, index) => (
              <View key={index} style={styles.orderItem}>
                <View style={styles.orderItemInfo}>
                  <Text style={styles.orderItemName}>{product.name}</Text>
                  <Text style={styles.orderItemQuantity}>
                    {product.order_quantity} x ₹{product.price}
                  </Text>
                </View>
                <Text style={styles.orderItemPrice}>
                  ₹{product.total_price.toFixed(2)}
                </Text>
              </View>
            ))}
          </View>
          
          <View style={styles.divider} />
          
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>₹{subtotal.toFixed(2)}</Text>
          </View>
          
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Delivery Fee</Text>
            <Text style={styles.summaryValue}>₹{deliveryFee.toFixed(2)}</Text>
          </View>
          
          <View style={styles.divider} />
          
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>₹{total.toFixed(2)}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.footerTotal}>
          <Text style={styles.footerTotalLabel}>Total</Text>
          <Text style={styles.footerTotalValue}>₹{total.toFixed(2)}</Text>
        </View>
        
        <TouchableOpacity 
          style={styles.placeOrderButton}
          onPress={handlePlaceOrder}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.placeOrderButtonText}>Place Order</Text>
          )}
        </TouchableOpacity>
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
  contentContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    marginTop: -20,
  },
  section: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 15,
  },
  addressInput: {
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    textAlignVertical: 'top',
  },
  paymentOptions: {
    marginTop: 10,
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  selectedPaymentOption: {
    borderColor: '#4CAF50',
    backgroundColor: '#E8F5E9',
  },
  paymentOptionText: {
    fontSize: 16,
    color: '#666666',
    marginLeft: 15,
    flex: 1,
  },
  selectedPaymentOptionText: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  checkIcon: {
    marginLeft: 'auto',
  },
  orderItems: {
    marginBottom: 15,
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  orderItemInfo: {
    flex: 1,
  },
  orderItemName: {
    fontSize: 16,
    color: '#333333',
  },
  orderItemQuantity: {
    fontSize: 14,
    color: '#666666',
    marginTop: 5,
  },
  orderItemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
  },
  divider: {
    height: 1,
    backgroundColor: '#EEEEEE',
    marginVertical: 15,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryLabel: {
    fontSize: 16,
    color: '#666666',
  },
  summaryValue: {
    fontSize: 16,
    color: '#333333',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  footer: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerTotal: {
    flex: 1,
  },
  footerTotalLabel: {
    fontSize: 14,
    color: '#666666',
  },
  footerTotalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
  },
  placeOrderButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  placeOrderButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default CheckoutScreen;