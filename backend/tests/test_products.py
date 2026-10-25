import pytest
import json
from unittest.mock import patch, MagicMock

class TestProductEndpoints:
    
    def test_get_products_empty(self, client, mocker):
        """Test getting products when none exist."""
        # Mock ProductService which is what the route actually uses
        mock_service = mocker.patch('routes.products.product_service')
        mock_service.get_products.return_value = []
        
        response = client.get('/api/products/')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data == []
    
    def test_get_products_with_data(self, client, mocker):
        """Test getting products with existing data."""
        mock_service = mocker.patch('routes.products.product_service')
        mock_products = [
            {
                '_id': 'prod1',
                'name': 'Fresh Tomatoes',
                'price': 10.50,
                'quantity': 100,
                'category': 'vegetables',
                'farmer_id': 'farmer1'
            },
            {
                '_id': 'prod2', 
                'name': 'Organic Apples',
                'price': 15.00,
                'quantity': 50,
                'category': 'fruits',
                'farmer_id': 'farmer2'
            }
        ]
        mock_service.get_products.return_value = mock_products
        
        response = client.get('/api/products/')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert len(data) == 2
        assert data[0]['name'] == 'Fresh Tomatoes'
    
    def test_get_products_with_category_filter(self, client, mocker):
        """Test getting products filtered by category."""
        mock_service = mocker.patch('routes.products.product_service')
        mock_products = [
            {
                '_id': 'prod1',
                'name': 'Fresh Tomatoes',
                'price': 10.50,
                'quantity': 100,
                'category': 'vegetables',
                'farmer_id': 'farmer1'
            }
        ]
        mock_service.get_products.return_value = mock_products
        
        response = client.get('/api/products/?category=vegetables')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert len(data) == 1
        assert data[0]['category'] == 'vegetables'
        
        # Verify service was called with the category filter
        call_args = mock_service.get_products.call_args
        assert call_args[0][0].get('category') == 'vegetables'
    
    def test_create_product_success(self, client, mocker, auth_headers):
        """Test successful product creation."""
        # Mock get_jwt_identity
        mocker.patch('routes.products.get_jwt_identity', return_value='farmer1')
        
        # Mock User for authorization check
        mock_user = mocker.patch('routes.products.User')
        mock_user.find_by_id.return_value = {
            '_id': 'farmer1',
            'name': 'Test Farmer',
            'user_type': 'farmer'
        }
        
        # Mock ProductService
        mock_service = mocker.patch('routes.products.product_service')
        mock_service.create_product.return_value = 'prod123'
        
        data = {
            'name': 'Fresh Tomatoes',
            'description': 'Organic fresh tomatoes from local farm',
            'price': '10.50',
            'quantity': '100',
            'category': 'vegetables'
        }
        
        response = client.post('/api/products/', 
                             data=json.dumps(data),
                             headers=auth_headers)
        
        assert response.status_code == 201
        response_data = json.loads(response.data)
        assert response_data['message'] == 'Product added successfully'
        assert response_data['product_id'] == 'prod123'
    
    def test_create_product_invalid_data(self, client, mocker, auth_headers):
        """Test product creation with invalid data."""
        # Mock JWT and user authorization
        mocker.patch('routes.products.get_jwt_identity', return_value='farmer1')
        mock_user = mocker.patch('routes.products.User')
        mock_user.find_by_id.return_value = {
            '_id': 'farmer1',
            'name': 'Test Farmer',
            'user_type': 'farmer'
        }
        
        data = {
            'name': 'F',  # Too short
            'description': 'Short',  # Too short
            'price': '-10',  # Negative price
            'quantity': '0',  # Zero quantity
            'category': ''  # Empty category
        }
        
        response = client.post('/api/products/', 
                             data=json.dumps(data),
                             headers=auth_headers)
        
        assert response.status_code == 400
        response_data = json.loads(response.data)
        assert 'errors' in response_data
        assert 'name' in response_data['errors']
        assert 'description' in response_data['errors']
        assert 'price' in response_data['errors']
        assert 'quantity' in response_data['errors']
        assert 'category' in response_data['errors']
    
    def test_get_product_by_id_success(self, client, mocker):
        """Test getting product by ID."""
        mock_service = mocker.patch('routes.products.product_service')
        mock_service.get_product_by_id.return_value = {
            '_id': 'prod123',
            'name': 'Fresh Tomatoes',
            'price': 10.50,
            'quantity': 100,
            'category': 'vegetables',
            'farmer_id': 'farmer1'
        }
        
        response = client.get('/api/products/prod123')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['name'] == 'Fresh Tomatoes'
        assert data['price'] == 10.50
    
    def test_get_product_by_id_not_found(self, client, mocker):
        """Test getting non-existent product."""
        mock_service = mocker.patch('routes.products.product_service')
        mock_service.get_product_by_id.return_value = None
        
        response = client.get('/api/products/nonexistent')
        assert response.status_code == 404
        data = json.loads(response.data)
        assert data['message'] == 'Product not found'