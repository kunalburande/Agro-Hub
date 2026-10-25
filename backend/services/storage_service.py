from models import StorageFacility, Product, User
from datetime import datetime, timezone
from bson.objectid import ObjectId

class StorageService:
    
    def get_all_facilities(self, limit=20, skip=0):
        """Get all storage facilities"""
        facilities = list(StorageFacility.find_all(limit=limit, skip=skip))
        for facility in facilities:
            facility['_id'] = str(facility['_id'])
        return facilities
    
    def get_nearby_facilities(self, location, radius=10, limit=5):
        """Get nearby storage facilities (simplified implementation)"""
        # In a real implementation, this would use geospatial queries
        facilities = list(StorageFacility.find_nearby(location, radius, limit))
        for facility in facilities:
            facility['_id'] = str(facility['_id'])
        return facilities
    
    def get_facility_dashboard(self, user_id):
        """Get facility dashboard data"""
        facility = StorageFacility.find_by_user_id(user_id)
        
        if not facility:
            raise ValueError('Storage facility not found')
        
        # Get all stored products in a single database query
        all_stored = list(Product.find_by_storage_id(str(facility['_id'])))
        stored_products = all_stored[:5]
        
        # Get statistics
        total_capacity = facility.get('capacity', 0)
        used_capacity = sum(p.get('quantity', 0) for p in all_stored)
        available_capacity = max(0, total_capacity - used_capacity)
        
        # Count unique farmers
        farmer_ids = set(p.get('farmer_id') for p in all_stored if p.get('farmer_id'))
        total_farmers = len(farmer_ids)
        
        # Calculate revenue
        revenue = facility.get('revenue', 0)
        
        # Format response with cached farmer lookups
        farmer_cache = {}
        for product in stored_products:
            product['_id'] = str(product['_id'])
            f_id = product.get('farmer_id')
            if f_id:
                if f_id not in farmer_cache:
                    farmer = User.find_by_id(f_id)
                    farmer_cache[f_id] = farmer['name'] if farmer else "Unknown"
                product['farmerName'] = farmer_cache[f_id]
            else:
                product['farmerName'] = "Unknown"
        
        return {
            "storedProducts": stored_products,
            "totalCapacity": total_capacity,
            "availableCapacity": available_capacity,
            "totalFarmers": total_farmers,
            "revenue": revenue
        }
    
    def get_facility_inventory(self, user_id):
        """Get all stored products for a facility"""
        facility = StorageFacility.find_by_user_id(user_id)
        
        if not facility:
            raise ValueError('Storage facility not found')
        
        stored_products = Product.find_by_storage_id(str(facility['_id']))
        
        # Format response
        for product in stored_products:
            product['_id'] = str(product['_id'])
            # Add farmer name
            farmer = User.find_by_id(product['farmer_id'])
            product['farmerName'] = farmer['name'] if farmer else "Unknown"
            # Add storage date
            product['storedDate'] = product.get('storage_date', product.get('created_at'))
        
        return stored_products
    
    def update_storage_info(self, user_id, product_id, data):
        """Update storage information for a product"""
        facility = StorageFacility.find_by_user_id(user_id)
        
        if not facility:
            raise ValueError('Storage facility not found')
        
        product = Product.find_by_id(product_id)
        
        if not product:
            raise ValueError('Product not found')
        
        if str(product.get('storage_id')) != str(facility['_id']):
            raise ValueError('Product not stored in this facility')
        
        # Update storage information
        update_data = {}
        if 'storageLocation' in data:
            update_data['storage_location'] = data['storageLocation']
        if 'notes' in data:
            update_data['notes'] = data['notes']
        
        Product.update(product_id, update_data)
    
    def submit_inspection(self, user_id, product_id, data, inspection_image=None):
        """Submit quality inspection for a product"""
        facility = StorageFacility.find_by_user_id(user_id)
        
        if not facility:
            raise ValueError('Storage facility not found')
        
        product = Product.find_by_id(product_id)
        
        if not product:
            raise ValueError('Product not found')
        
        if str(product.get('storage_id')) != str(facility['_id']):
            raise ValueError('Product not stored in this facility')
        
        # Update product with inspection data
        update_data = {
            'quality_status': data.get('qualityStatus')
        }
        
        if data.get('moisture'):
            update_data['moisture'] = float(data['moisture'])
        if data.get('temperature'):
            update_data['temperature'] = float(data['temperature'])
        if data.get('inspectionNotes'):
            update_data['inspection_notes'] = data['inspectionNotes']
        if inspection_image:
            update_data['inspection_image'] = inspection_image
        
        Product.update(product_id, update_data)
    
    def release_product(self, user_id, product_id):
        """Release a product from storage"""
        facility = StorageFacility.find_by_user_id(user_id)
        
        if not facility:
            raise ValueError('Storage facility not found')
        
        product = Product.find_by_id(product_id)
        
        if not product:
            raise ValueError('Product not found')
        
        if str(product.get('storage_id')) != str(facility['_id']):
            raise ValueError('Product not stored in this facility')
        
        # Update product to release from storage
        update_data = {
            'storage_id': None,
            'storage_location': None,
            'release_date': datetime.now(timezone.utc)
        }
        
        Product.update(product_id, update_data)