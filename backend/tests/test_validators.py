import pytest
from utils.validators import validate_registration, validate_login, validate_product_data, validate_order_data

class TestValidators:
    
    def test_validate_registration_valid(self):
        """Test valid registration data."""
        valid_data = {
            'name': 'John Doe',
            'phone': '1234567890',
            'password': 'password123',
            'user_type': 'farmer'
        }
        result = validate_registration(valid_data)
        assert result is None
    
    def test_validate_registration_invalid_name(self):
        """Test registration with invalid name."""
        invalid_data = {
            'name': 'J',
            'phone': '1234567890',
            'password': 'password123',
            'user_type': 'farmer'
        }
        result = validate_registration(invalid_data)
        assert 'name' in result
        assert 'at least 2 characters' in result['name']
    
    def test_validate_registration_invalid_phone(self):
        """Test registration with invalid phone."""
        invalid_data = {
            'name': 'John Doe',
            'phone': '12345',
            'password': 'password123',
            'user_type': 'farmer'
        }
        result = validate_registration(invalid_data)
        assert 'phone' in result
        assert '10-digit number' in result['phone']
    
    def test_validate_registration_invalid_password(self):
        """Test registration with invalid password."""
        invalid_data = {
            'name': 'John Doe',
            'phone': '1234567890',
            'password': '123',
            'user_type': 'farmer'
        }
        result = validate_registration(invalid_data)
        assert 'password' in result
        assert 'at least 6 characters' in result['password']
    
    def test_validate_registration_invalid_user_type(self):
        """Test registration with invalid user type."""
        invalid_data = {
            'name': 'John Doe',
            'phone': '1234567890',
            'password': 'password123',
            'user_type': 'invalid'
        }
        result = validate_registration(invalid_data)
        assert 'user_type' in result
        assert 'farmer, consumer, or storage' in result['user_type']
    
    def test_validate_login_valid(self):
        """Test valid login data."""
        valid_data = {
            'phone': '1234567890',
            'password': 'password123'
        }
        result = validate_login(valid_data)
        assert result is None
    
    def test_validate_login_invalid_phone(self):
        """Test login with invalid phone."""
        invalid_data = {
            'phone': '12345',
            'password': 'password123'
        }
        result = validate_login(invalid_data)
        assert 'phone' in result
        assert '10-digit number' in result['phone']
    
    def test_validate_product_data_valid(self):
        """Test valid product data."""
        valid_data = {
            'name': 'Fresh Tomatoes',
            'description': 'Organic fresh tomatoes from local farm',
            'price': '10.50',
            'quantity': '100',
            'category': 'vegetables'
        }
        result = validate_product_data(valid_data)
        assert result is None
    
    def test_validate_product_data_invalid_price(self):
        """Test product data with invalid price."""
        invalid_data = {
            'name': 'Fresh Tomatoes',
            'description': 'Organic fresh tomatoes from local farm',
            'price': '-10',
            'quantity': '100',
            'category': 'vegetables'
        }
        result = validate_product_data(invalid_data)
        assert 'price' in result
        assert 'greater than 0' in result['price']
    
    def test_validate_order_data_valid(self):
        """Test valid order data."""
        valid_data = {
            'product_id': '507f1f77bcf86cd799439011',
            'quantity': '5'
        }
        result = validate_order_data(valid_data)
        assert result is None
    
    def test_validate_order_data_invalid_quantity(self):
        """Test order data with invalid quantity."""
        invalid_data = {
            'product_id': '507f1f77bcf86cd799439011',
            'quantity': '0'
        }
        result = validate_order_data(invalid_data)
        assert 'quantity' in result
        assert 'greater than 0' in result['quantity']