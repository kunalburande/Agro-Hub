import pytest
import json
from unittest.mock import patch, MagicMock

class TestAuthEndpoints:
    
    def test_health_check(self, client):
        """Test health check endpoint."""
        response = client.get('/health')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['status'] == 'healthy'
        assert 'database' in data
    
    def test_index_endpoint(self, client):
        """Test root endpoint."""
        response = client.get('/')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['message'] == 'Welcome to AgroHub API'
        assert data['version'] == '1.0.0'
        assert 'endpoints' in data
    
    def test_register_success(self, client, mocker):
        """Test successful user registration."""
        # Mock User model
        mock_user = mocker.patch('routes.auth.User')
        mock_user.find_by_phone.return_value = None
        mock_user.create.return_value = 'user123'
        
        # Mock create_access_token
        mocker.patch('routes.auth.create_access_token', return_value='test-token')
        
        data = {
            'name': 'John Doe',
            'phone': '1234567890',
            'password': 'password123',
            'user_type': 'farmer'
        }
        
        response = client.post('/api/register', 
                             data=json.dumps(data),
                             content_type='application/json')
        
        assert response.status_code == 201
        response_data = json.loads(response.data)
        assert response_data['message'] == 'User registered successfully'
        assert response_data['access_token'] == 'test-token'
        assert response_data['user']['name'] == 'John Doe'
    
    def test_register_user_exists(self, client, mocker):
        """Test registration with existing user."""
        # Mock User model - user already exists
        mock_user = mocker.patch('routes.auth.User')
        mock_user.find_by_phone.return_value = {'_id': 'existing123'}
        
        data = {
            'name': 'John Doe',
            'phone': '1234567890',
            'password': 'password123',
            'user_type': 'farmer'
        }
        
        response = client.post('/api/register', 
                             data=json.dumps(data),
                             content_type='application/json')
        
        assert response.status_code == 400
        response_data = json.loads(response.data)
        assert response_data['message'] == 'User already exists'
    
    def test_register_invalid_data(self, client):
        """Test registration with invalid data."""
        data = {
            'name': 'J',  # Too short
            'phone': '123',  # Invalid phone
            'password': '123',  # Too short
            'user_type': 'invalid'  # Invalid type
        }
        
        response = client.post('/api/register', 
                             data=json.dumps(data),
                             content_type='application/json')
        
        assert response.status_code == 400
        response_data = json.loads(response.data)
        assert 'errors' in response_data
        assert 'name' in response_data['errors']
        assert 'phone' in response_data['errors']
        assert 'password' in response_data['errors']
        assert 'user_type' in response_data['errors']
    
    def test_login_success(self, client, mocker):
        """Test successful login."""
        # Mock User model
        mock_user = mocker.patch('routes.auth.User')
        mock_user.find_by_phone.return_value = {
            '_id': 'user123',
            'password': 'hashed_password',
            'name': 'John Doe',
            'user_type': 'farmer'
        }
        
        # Mock password check
        mocker.patch('routes.auth.check_password_hash', return_value=True)
        
        # Mock create_access_token
        mocker.patch('routes.auth.create_access_token', return_value='test-token')
        
        data = {
            'phone': '1234567890',
            'password': 'password123'
        }
        
        response = client.post('/api/login', 
                             data=json.dumps(data),
                             content_type='application/json')
        
        assert response.status_code == 200
        response_data = json.loads(response.data)
        assert response_data['message'] == 'Login successful'
        assert response_data['access_token'] == 'test-token'
        assert response_data['user']['name'] == 'John Doe'
    
    def test_login_invalid_credentials(self, client, mocker):
        """Test login with invalid credentials."""
        # Mock User model - user not found
        mock_user = mocker.patch('routes.auth.User')
        mock_user.find_by_phone.return_value = None
        
        data = {
            'phone': '1234567890',
            'password': 'wrongpassword'
        }
        
        response = client.post('/api/login', 
                             data=json.dumps(data),
                             content_type='application/json')
        
        assert response.status_code == 401
        response_data = json.loads(response.data)
        assert response_data['message'] == 'Invalid credentials'
    
    def test_login_invalid_data(self, client):
        """Test login with invalid data."""
        data = {
            'phone': '123',  # Invalid phone
            'password': ''   # Empty password
        }
        
        response = client.post('/api/login', 
                             data=json.dumps(data),
                             content_type='application/json')
        
        assert response.status_code == 400
        response_data = json.loads(response.data)
        assert 'errors' in response_data
        assert 'phone' in response_data['errors']
        assert 'password' in response_data['errors']