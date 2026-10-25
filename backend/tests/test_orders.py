import pytest
import json
from unittest.mock import patch, MagicMock
from flask_jwt_extended import create_access_token

class TestOrderEndpoints:
    
    @pytest.fixture
    def consumer_token(self, app):
        with app.app_context():
            return create_access_token(identity='consumer_1')
    
    @pytest.fixture
    def farmer_token(self, app):
        with app.app_context():
            return create_access_token(identity='farmer_1')

    def test_create_order_success(self, client, mocker, consumer_token):
        """Test consumer successfully creating an order."""
        mock_user = mocker.patch('routes.orders.User')
        mock_user.find_by_id.return_value = {
            '_id': 'consumer_1',
            'name': 'Consumer Alice',
            'user_type': 'consumer'
        }
        
        mock_service = mocker.patch('routes.orders.order_service')
        mock_service.create_order.return_value = 'order_123'
        
        headers = {'Authorization': f'Bearer {consumer_token}', 'Content-Type': 'application/json'}
        payload = {
            'product_id': 'prod_456',
            'quantity': 5,
            'delivery_address': '123 Green Way, Farmville'
        }
        
        response = client.post('/api/orders', data=json.dumps(payload), headers=headers)
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['order_id'] == 'order_123'

    def test_create_order_farmer_forbidden(self, client, mocker, farmer_token):
        """Test farmers cannot create consumer orders."""
        mock_user = mocker.patch('routes.orders.User')
        mock_user.find_by_id.return_value = {
            '_id': 'farmer_1',
            'name': 'Farmer Bob',
            'user_type': 'farmer'
        }
        
        headers = {'Authorization': f'Bearer {farmer_token}', 'Content-Type': 'application/json'}
        payload = {
            'product_id': 'prod_456',
            'quantity': 5,
            'delivery_address': '123 Green Way'
        }
        
        response = client.post('/api/orders', data=json.dumps(payload), headers=headers)
        assert response.status_code == 403

    def test_create_order_validation_error(self, client, mocker, consumer_token):
        """Test order creation fails with invalid data."""
        mock_user = mocker.patch('routes.orders.User')
        mock_user.find_by_id.return_value = {
            '_id': 'consumer_1',
            'name': 'Consumer Alice',
            'user_type': 'consumer'
        }
        
        headers = {'Authorization': f'Bearer {consumer_token}', 'Content-Type': 'application/json'}
        payload = {
            'product_id': '',
            'quantity': -1,
            'delivery_address': ''
        }
        
        response = client.post('/api/orders', data=json.dumps(payload), headers=headers)
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'errors' in data

    def test_get_orders_success(self, client, mocker, consumer_token):
        """Test getting orders for current authenticated user."""
        mock_user = mocker.patch('routes.orders.User')
        mock_user.find_by_id.return_value = {
            '_id': 'consumer_1',
            'name': 'Consumer Alice',
            'user_type': 'consumer'
        }
        
        mock_service = mocker.patch('routes.orders.order_service')
        mock_service.get_user_orders.return_value = [
            {'_id': 'order_1', 'product_id': 'p1', 'status': 'pending', 'total_price': 50.0}
        ]
        
        headers = {'Authorization': f'Bearer {consumer_token}'}
        response = client.get('/api/orders', headers=headers)
        assert response.status_code == 200
        data = json.loads(response.data)
        assert len(data) == 1
        assert data[0]['total_price'] == 50.0

    def test_update_order_status_success(self, client, mocker, farmer_token):
        """Test farmer updating order status."""
        mock_user = mocker.patch('routes.orders.User')
        mock_user.find_by_id.return_value = {
            '_id': 'farmer_1',
            'name': 'Farmer Bob',
            'user_type': 'farmer'
        }
        
        mock_service = mocker.patch('routes.orders.order_service')
        mock_service.update_order_status.return_value = True
        
        headers = {'Authorization': f'Bearer {farmer_token}', 'Content-Type': 'application/json'}
        payload = {'status': 'shipped'}
        
        response = client.put('/api/orders/order_1/status', data=json.dumps(payload), headers=headers)
        assert response.status_code == 200
        mock_service.update_order_status.assert_called_once_with('farmer_1', 'order_1', 'shipped')

    def test_update_order_status_consumer_forbidden(self, client, mocker, consumer_token):
        """Test consumer cannot update order status."""
        mock_user = mocker.patch('routes.orders.User')
        mock_user.find_by_id.return_value = {
            '_id': 'consumer_1',
            'name': 'Consumer Alice',
            'user_type': 'consumer'
        }
        
        headers = {'Authorization': f'Bearer {consumer_token}', 'Content-Type': 'application/json'}
        payload = {'status': 'delivered'}
        
        response = client.put('/api/orders/order_1/status', data=json.dumps(payload), headers=headers)
        assert response.status_code == 403
