from models import Product, User
from datetime import datetime, timezone
from bson.objectid import ObjectId

class ProductService:
    
    def get_products(self, filters=None, limit=20, skip=0):
        """Get products with optional filters"""
        query = filters if filters else {}
        products = list(Product.find_all(query, limit, skip))
        
        # Convert ObjectId to string for JSON serialization
        for product in products:
            product['_id'] = str(product['_id'])
        
        return products
    
    def get_product_by_id(self, product_id):
        """Get product by ID"""
        product = Product.find_by_id(product_id)
        if product:
            product['_id'] = str(product['_id'])
        return product
    
    def create_product(self, product_data):
        """Create a new product"""
        return Product.create(product_data)
    
    def update_product(self, product_id, update_data):
        """Update product data"""
        update_data['updated_at'] = datetime.now(timezone.utc)
        return Product.update(product_id, update_data)
    
    def delete_product(self, product_id):
        """Delete a product"""
        return Product.delete(product_id)
    
    def get_products_by_farmer(self, farmer_id, limit=20, skip=0):
        """Get products by farmer ID"""
        products = list(Product.find_by_farmer(farmer_id, limit, skip))
        for product in products:
            product['_id'] = str(product['_id'])
        return products
    
    def update_product_quantity(self, product_id, quantity_change):
        """Update product quantity"""
        product = Product.find_by_id(product_id)
        if not product:
            return False
        
        new_quantity = product['quantity'] + quantity_change
        status = 'available' if new_quantity > 0 else 'sold'
        
        Product.update(product_id, {
            'quantity': new_quantity,
            'status': status
        })
        return True