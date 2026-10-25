import pytest
import json
from unittest.mock import patch, MagicMock
from flask_jwt_extended import create_access_token

class TestStorageEndpoints:
    
    @pytest.fixture
    def storage_token(self, app):
        with app.app_context():
            return create_access_token(identity='storage_user_1')
    
    @pytest.fixture
    def farmer_token(self, app):
        with app.app_context():
            return create_access_token(identity='farmer_1')

    def test_get_storage_facilities(self, client, mocker):
        """Test getting all storage facilities."""
        mock_service = mocker.patch('routes.storage.storage_service')
        mock_service.get_all_facilities.return_value = [
            {'_id': 'fac1', 'name': 'Central Cold Storage', 'capacity': 1000}
        ]
        
        response = client.get('/api/facilities')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert len(data) == 1
        assert data[0]['name'] == 'Central Cold Storage'

    def test_get_storage_facilities_alias(self, client, mocker):
        """Test getting storage facilities via /storage-facilities alias."""
        mock_service = mocker.patch('routes.storage.storage_service')
        mock_service.get_all_facilities.return_value = [
            {'_id': 'fac1', 'name': 'Central Cold Storage', 'capacity': 1000}
        ]
        
        response = client.get('/api/storage-facilities')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert len(data) == 1

    def test_get_nearby_facilities(self, client, mocker):
        """Test getting nearby facilities with location query param."""
        mock_service = mocker.patch('routes.storage.storage_service')
        mock_service.get_nearby_facilities.return_value = [
            {'_id': 'fac2', 'name': 'North Warehouse', 'capacity': 500}
        ]
        
        response = client.get('/api/facilities?location=Downtown&radius=5&limit=3')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert len(data) == 1
        mock_service.get_nearby_facilities.assert_called_once_with('Downtown', 5, 3)

    def test_facility_dashboard_authorized(self, client, mocker, storage_token):
        """Test facility dashboard access for storage facility operator."""
        mock_user = mocker.patch('routes.storage.User')
        mock_user.find_by_id.return_value = {
            '_id': 'storage_user_1',
            'name': 'Facility Manager',
            'user_type': 'storage'
        }
        
        mock_service = mocker.patch('routes.storage.storage_service')
        mock_service.get_facility_dashboard.return_value = {
            'storedProducts': [],
            'totalCapacity': 1000,
            'availableCapacity': 800,
            'totalFarmers': 5,
            'revenue': 25000
        }
        
        headers = {'Authorization': f'Bearer {storage_token}'}
        response = client.get('/api/facility/dashboard', headers=headers)
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['totalCapacity'] == 1000
        assert data['availableCapacity'] == 800

    def test_facility_dashboard_forbidden_for_farmer(self, client, mocker, farmer_token):
        """Test facility dashboard is forbidden for non-storage users."""
        mock_user = mocker.patch('routes.storage.User')
        mock_user.find_by_id.return_value = {
            '_id': 'farmer_1',
            'name': 'Farmer Joe',
            'user_type': 'farmer'
        }
        
        headers = {'Authorization': f'Bearer {farmer_token}'}
        response = client.get('/api/facility/dashboard', headers=headers)
        assert response.status_code == 403

    def test_facility_inventory(self, client, mocker, storage_token):
        """Test fetching facility inventory."""
        mock_user = mocker.patch('routes.storage.User')
        mock_user.find_by_id.return_value = {
            '_id': 'storage_user_1',
            'user_type': 'storage'
        }
        
        mock_service = mocker.patch('routes.storage.storage_service')
        mock_service.get_facility_inventory.return_value = [
            {'_id': 'p1', 'name': 'Apples', 'quantity': 50}
        ]
        
        headers = {'Authorization': f'Bearer {storage_token}'}
        response = client.get('/api/facility/inventory', headers=headers)
        assert response.status_code == 200
        data = json.loads(response.data)
        assert len(data) == 1
        assert data[0]['name'] == 'Apples'

    def test_update_storage_info(self, client, mocker, storage_token):
        """Test updating storage info for a product."""
        mock_user = mocker.patch('routes.storage.User')
        mock_user.find_by_id.return_value = {
            '_id': 'storage_user_1',
            'user_type': 'storage'
        }
        
        mock_service = mocker.patch('routes.storage.storage_service')
        mock_service.update_storage_info.return_value = None
        
        headers = {'Authorization': f'Bearer {storage_token}', 'Content-Type': 'application/json'}
        payload = {'storageLocation': 'Aisle 3, Bin 12', 'notes': 'Keep cool'}
        response = client.put('/api/facility/inventory/p1', data=json.dumps(payload), headers=headers)
        assert response.status_code == 200
        mock_service.update_storage_info.assert_called_once_with('storage_user_1', 'p1', payload)

    def test_release_product(self, client, mocker, storage_token):
        """Test releasing a product from storage."""
        mock_user = mocker.patch('routes.storage.User')
        mock_user.find_by_id.return_value = {
            '_id': 'storage_user_1',
            'user_type': 'storage'
        }
        
        mock_service = mocker.patch('routes.storage.storage_service')
        mock_service.release_product.return_value = None
        
        headers = {'Authorization': f'Bearer {storage_token}'}
        response = client.post('/api/facility/release/p1', headers=headers)
        assert response.status_code == 200
        mock_service.release_product.assert_called_once_with('storage_user_1', 'p1')
