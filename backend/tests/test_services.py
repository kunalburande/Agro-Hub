import pytest
from bson.objectid import ObjectId
from services.product_service import ProductService
from services.order_service import OrderService
from services.storage_service import StorageService

class TestProductService:
    @pytest.fixture
    def service(self):
        return ProductService()

    def test_get_products(self, service, mocker):
        mock_find = mocker.patch('services.product_service.Product.find_all')
        mock_find.return_value = [{'_id': ObjectId('507f1f77bcf86cd799439011'), 'name': 'Wheat'}]
        
        products = service.get_products()
        assert len(products) == 1
        assert products[0]['_id'] == '507f1f77bcf86cd799439011'
        assert products[0]['name'] == 'Wheat'

    def test_get_product_by_id(self, service, mocker):
        mock_find = mocker.patch('services.product_service.Product.find_by_id')
        mock_find.return_value = {'_id': ObjectId('507f1f77bcf86cd799439011'), 'name': 'Rice'}
        
        product = service.get_product_by_id('507f1f77bcf86cd799439011')
        assert product['_id'] == '507f1f77bcf86cd799439011'
        assert product['name'] == 'Rice'

    def test_create_product(self, service, mocker):
        mock_create = mocker.patch('services.product_service.Product.create')
        mock_create.return_value = 'prod1'
        
        result = service.create_product({'name': 'Barley'})
        assert result == 'prod1'

    def test_update_product(self, service, mocker):
        mock_update = mocker.patch('services.product_service.Product.update')
        mock_update.return_value = {'_id': 'prod1', 'price': 25.0}
        
        result = service.update_product('prod1', {'price': 25.0})
        assert result['price'] == 25.0

    def test_delete_product(self, service, mocker):
        mock_delete = mocker.patch('services.product_service.Product.delete')
        mock_delete.return_value = None
        service.delete_product('prod1')
        mock_delete.assert_called_once_with('prod1')

    def test_get_products_by_farmer(self, service, mocker):
        mock_find = mocker.patch('services.product_service.Product.find_by_farmer')
        mock_find.return_value = [{'_id': ObjectId('507f1f77bcf86cd799439011'), 'name': 'Corn'}]
        
        products = service.get_products_by_farmer('farmer1')
        assert len(products) == 1
        assert products[0]['_id'] == '507f1f77bcf86cd799439011'

    def test_update_product_quantity_success(self, service, mocker):
        mock_find = mocker.patch('services.product_service.Product.find_by_id')
        mock_find.return_value = {'_id': 'p1', 'quantity': 10}
        mock_update = mocker.patch('services.product_service.Product.update')
        
        result = service.update_product_quantity('p1', -5)
        assert result is True
        mock_update.assert_called_once_with('p1', {'quantity': 5, 'status': 'available'})

    def test_update_product_quantity_sold_out(self, service, mocker):
        mock_find = mocker.patch('services.product_service.Product.find_by_id')
        mock_find.return_value = {'_id': 'p1', 'quantity': 10}
        mock_update = mocker.patch('services.product_service.Product.update')
        
        result = service.update_product_quantity('p1', -10)
        assert result is True
        mock_update.assert_called_once_with('p1', {'quantity': 0, 'status': 'sold'})

    def test_update_product_quantity_not_found(self, service, mocker):
        mock_find = mocker.patch('services.product_service.Product.find_by_id')
        mock_find.return_value = None
        
        result = service.update_product_quantity('nonexistent', 5)
        assert result is False


class TestOrderService:
    @pytest.fixture
    def service(self):
        return OrderService()

    def test_create_order_success(self, service, mocker):
        mock_prod = mocker.patch('services.order_service.Product')
        mock_prod.find_by_id.return_value = {
            '_id': 'p1',
            'status': 'available',
            'quantity': 20,
            'price': 10.0,
            'farmer_id': 'farmer1'
        }
        mock_order = mocker.patch('services.order_service.Order')
        mock_order.create.return_value = 'order1'
        
        order_id = service.create_order('consumer1', {'product_id': 'p1', 'quantity': 5})
        assert order_id == 'order1'
        mock_prod.update.assert_called_once_with('p1', {'quantity': 15.0, 'status': 'available'})

    def test_create_order_product_not_available(self, service, mocker):
        mock_prod = mocker.patch('services.order_service.Product')
        mock_prod.find_by_id.return_value = {'_id': 'p1', 'status': 'sold', 'quantity': 0}
        
        with pytest.raises(ValueError, match='Product not available'):
            service.create_order('c1', {'product_id': 'p1', 'quantity': 5})

    def test_create_order_insufficient_quantity(self, service, mocker):
        mock_prod = mocker.patch('services.order_service.Product')
        mock_prod.find_by_id.return_value = {'_id': 'p1', 'status': 'available', 'quantity': 2, 'price': 10}
        
        with pytest.raises(ValueError, match='Insufficient quantity'):
            service.create_order('c1', {'product_id': 'p1', 'quantity': 5})

    def test_get_user_orders_consumer(self, service, mocker):
        mock_order = mocker.patch('services.order_service.Order')
        mock_order.find_by_consumer.return_value = [{'_id': ObjectId('507f1f77bcf86cd799439011')}]
        
        orders = service.get_user_orders('c1', 'consumer')
        assert len(orders) == 1
        assert orders[0]['_id'] == '507f1f77bcf86cd799439011'

    def test_get_user_orders_farmer(self, service, mocker):
        mock_order = mocker.patch('services.order_service.Order')
        mock_order.find_by_farmer.return_value = [{'_id': ObjectId('507f1f77bcf86cd799439011')}]
        
        orders = service.get_user_orders('f1', 'farmer')
        assert len(orders) == 1

    def test_get_user_orders_invalid_type(self, service):
        with pytest.raises(ValueError, match='Invalid user type'):
            service.get_user_orders('u1', 'admin')

    def test_update_order_status_success(self, service, mocker):
        mock_order = mocker.patch('services.order_service.Order')
        mock_order.find_by_id.return_value = {'_id': 'o1', 'farmer_id': 'f1', 'status': 'pending'}
        
        result = service.update_order_status('f1', 'o1', 'confirmed')
        assert result is True
        mock_order.update_status.assert_called_once_with('o1', 'confirmed')

    def test_update_order_status_unauthorized_farmer(self, service, mocker):
        mock_order = mocker.patch('services.order_service.Order')
        mock_order.find_by_id.return_value = {'_id': 'o1', 'farmer_id': 'different_farmer'}
        
        with pytest.raises(ValueError, match='Unauthorized'):
            service.update_order_status('f1', 'o1', 'confirmed')

    def test_update_order_status_invalid_status(self, service, mocker):
        mock_order = mocker.patch('services.order_service.Order')
        mock_order.find_by_id.return_value = {'_id': 'o1', 'farmer_id': 'f1'}
        
        with pytest.raises(ValueError, match='Invalid status'):
            service.update_order_status('f1', 'o1', 'unsupported_status')


class TestStorageService:
    @pytest.fixture
    def service(self):
        return StorageService()

    def test_get_all_facilities(self, service, mocker):
        mock_fac = mocker.patch('services.storage_service.StorageFacility')
        mock_fac.find_all.return_value = [{'_id': ObjectId('507f1f77bcf86cd799439011'), 'name': 'Facility A'}]
        
        facilities = service.get_all_facilities()
        assert len(facilities) == 1
        assert facilities[0]['_id'] == '507f1f77bcf86cd799439011'

    def test_get_nearby_facilities(self, service, mocker):
        mock_fac = mocker.patch('services.storage_service.StorageFacility')
        mock_fac.find_nearby.return_value = [{'_id': ObjectId('507f1f77bcf86cd799439011'), 'name': 'Nearby Fac'}]
        
        facilities = service.get_nearby_facilities('Zone 1', radius=5, limit=2)
        assert len(facilities) == 1

    def test_get_facility_dashboard_success(self, service, mocker):
        mock_fac = mocker.patch('services.storage_service.StorageFacility')
        mock_fac.find_by_user_id.return_value = {'_id': ObjectId('507f1f77bcf86cd799439011'), 'capacity': 100, 'revenue': 5000}
        
        mock_prod = mocker.patch('services.storage_service.Product')
        mock_prod.find_by_storage_id.return_value = [
            {'_id': ObjectId('507f1f77bcf86cd799439012'), 'farmer_id': 'f1', 'quantity': 30}
        ]
        
        mock_user = mocker.patch('services.storage_service.User')
        mock_user.find_by_id.return_value = {'_id': 'f1', 'name': 'Farmer Giles'}
        
        dashboard = service.get_facility_dashboard('user1')
        assert dashboard['totalCapacity'] == 100
        assert dashboard['availableCapacity'] == 70
        assert dashboard['totalFarmers'] == 1
        assert dashboard['revenue'] == 5000
        assert dashboard['storedProducts'][0]['farmerName'] == 'Farmer Giles'

    def test_get_facility_dashboard_not_found(self, service, mocker):
        mock_fac = mocker.patch('services.storage_service.StorageFacility')
        mock_fac.find_by_user_id.return_value = None
        
        with pytest.raises(ValueError, match='Storage facility not found'):
            service.get_facility_dashboard('user1')

    def test_get_facility_inventory_success(self, service, mocker):
        mock_fac = mocker.patch('services.storage_service.StorageFacility')
        mock_fac.find_by_user_id.return_value = {'_id': ObjectId('507f1f77bcf86cd799439011')}
        
        mock_prod = mocker.patch('services.storage_service.Product')
        mock_prod.find_by_storage_id.return_value = [
            {'_id': ObjectId('507f1f77bcf86cd799439012'), 'farmer_id': 'f1', 'created_at': '2026-01-01'}
        ]
        
        mock_user = mocker.patch('services.storage_service.User')
        mock_user.find_by_id.return_value = {'_id': 'f1', 'name': 'Farmer Giles'}
        
        inventory = service.get_facility_inventory('user1')
        assert len(inventory) == 1
        assert inventory[0]['farmerName'] == 'Farmer Giles'

    def test_update_storage_info_success(self, service, mocker):
        mock_fac = mocker.patch('services.storage_service.StorageFacility')
        mock_fac.find_by_user_id.return_value = {'_id': 'fac1'}
        
        mock_prod = mocker.patch('services.storage_service.Product')
        mock_prod.find_by_id.return_value = {'_id': 'p1', 'storage_id': 'fac1'}
        
        service.update_storage_info('user1', 'p1', {'storageLocation': 'B2', 'notes': 'Fresh'})
        mock_prod.update.assert_called_once_with('p1', {'storage_location': 'B2', 'notes': 'Fresh'})

    def test_submit_inspection_success(self, service, mocker):
        mock_fac = mocker.patch('services.storage_service.StorageFacility')
        mock_fac.find_by_user_id.return_value = {'_id': 'fac1'}
        
        mock_prod = mocker.patch('services.storage_service.Product')
        mock_prod.find_by_id.return_value = {'_id': 'p1', 'storage_id': 'fac1'}
        
        service.submit_inspection('user1', 'p1', {
            'qualityStatus': 'Grade A',
            'moisture': '12.5',
            'temperature': '4.0',
            'inspectionNotes': 'Excellent'
        }, inspection_image='/uploads/test.jpg')
        
        mock_prod.update.assert_called_once_with('p1', {
            'quality_status': 'Grade A',
            'moisture': 12.5,
            'temperature': 4.0,
            'inspection_notes': 'Excellent',
            'inspection_image': '/uploads/test.jpg'
        })

    def test_release_product_success(self, service, mocker):
        mock_fac = mocker.patch('services.storage_service.StorageFacility')
        mock_fac.find_by_user_id.return_value = {'_id': 'fac1'}
        
        mock_prod = mocker.patch('services.storage_service.Product')
        mock_prod.find_by_id.return_value = {'_id': 'p1', 'storage_id': 'fac1'}
        
        service.release_product('user1', 'p1')
        assert mock_prod.update.called
        call_args = mock_prod.update.call_args[0]
        assert call_args[0] == 'p1'
        assert call_args[1]['storage_id'] is None
        assert call_args[1]['storage_location'] is None
