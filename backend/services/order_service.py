from models import Order, Product, User
from datetime import datetime
from bson.objectid import ObjectId

class OrderService:
    
    def create_order(self, consumer_id, order_data):
        """Create a new order"""
        # Find product
        product = Product.find_by_id(order_data['product_id'])
        
        if not product or product.get('status') != 'available':
            raise ValueError('Product not available')
        
        order_quantity = float(order_data['quantity'])
        product_quantity = float(product.get('quantity', 0))
        if product_quantity < order_quantity:
            raise ValueError('Insufficient quantity')
        
        unit_price = float(product.get('price', 0))
        total_price = round(unit_price * order_quantity, 2)
        
        new_order = {
            "product_id": str(order_data['product_id']),
            "consumer_id": str(consumer_id),
            "farmer_id": str(product['farmer_id']),
            "quantity": order_quantity,
            "total_price": total_price,
            "status": "pending",
        }
        
        order_id = Order.create(new_order)
        
        # Update product quantity
        remaining = product_quantity - order_quantity
        Product.update(order_data['product_id'], {
            'quantity': remaining,
            'status': 'sold' if remaining <= 0 else 'available'
        })
        
        return order_id
    
    def get_user_orders(self, user_id, user_type):
        """Get orders for a user based on their type"""
        if user_type == 'consumer':
            orders = list(Order.find_by_consumer(user_id))
        elif user_type == 'farmer':
            orders = list(Order.find_by_farmer(user_id))
        else:
            raise ValueError('Invalid user type for order retrieval')
        
        # Convert ObjectId to string for JSON serialization
        for order in orders:
            order['_id'] = str(order['_id'])
        
        return orders
    
    def update_order_status(self, farmer_id, order_id, status):
        """Update order status (farmer only)"""
        # Find order
        order = Order.find_by_id(order_id)
        
        if not order:
            raise ValueError('Order not found')
        
        # Verify farmer owns this order
        if str(order.get('farmer_id')) != str(farmer_id):
            raise ValueError('Unauthorized to update this order')
        
        # Validate status
        valid_statuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']
        if status not in valid_statuses:
            raise ValueError(f'Invalid status. Must be one of: {", ".join(valid_statuses)}')
        
        Order.update_status(order_id, status)
        
        return True