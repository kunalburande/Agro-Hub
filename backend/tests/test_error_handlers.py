import pytest
from flask import Flask
from utils.error_handlers import APIError, handle_api_error, handle_not_found_error, handle_internal_error

@pytest.fixture
def app_ctx():
    """Provide a Flask application context for tests that call jsonify."""
    app = Flask(__name__)
    with app.app_context():
        yield app

class TestErrorHandlers:
    
    def test_api_error_creation(self):
        """Test APIError creation with different parameters."""
        # Basic error
        error = APIError('Test error')
        assert error.message == 'Test error'
        assert error.status_code == 400
        assert error.errors == {}
        
        # Error with status code
        error = APIError('Test error', 404)
        assert error.status_code == 404
        
        # Error with additional errors
        errors = {'field': 'Invalid value'}
        error = APIError('Test error', 400, errors)
        assert error.errors == errors
    
    def test_handle_api_error(self, app_ctx):
        """Test API error handler."""
        error = APIError('Test error', 422, {'field': 'Invalid'})
        response, status_code = handle_api_error(error)
        
        assert status_code == 422
        assert response.json['message'] == 'Test error'
        assert response.json['errors'] == {'field': 'Invalid'}
    
    def test_handle_not_found_error(self, app_ctx):
        """Test 404 error handler."""
        response, status_code = handle_not_found_error(None)
        
        assert status_code == 404
        assert response.json['message'] == 'Resource not found'
    
    def test_handle_internal_error(self, app_ctx):
        """Test 500 error handler."""
        response, status_code = handle_internal_error(None)
        
        assert status_code == 500
        assert response.json['message'] == 'Internal server error'
        assert response.json['error'] == 'An unexpected error occurred'