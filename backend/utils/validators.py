import re

def validate_registration(data):
    errors = {}
    
    if not data.get('name') or len(data['name'].strip()) < 2:
        errors['name'] = 'Name must be at least 2 characters long'
    
    if not data.get('phone') or not data['phone'].isdigit() or len(data['phone']) != 10:
        errors['phone'] = 'Phone must be a 10-digit number'
    
    if not data.get('password') or len(data['password']) < 6:
        errors['password'] = 'Password must be at least 6 characters long'
    
    if not data.get('user_type') or data['user_type'] not in ['farmer', 'consumer', 'storage']:
        errors['user_type'] = 'User type must be farmer, consumer, or storage'
    
    return errors if errors else None

def validate_login(data):
    errors = {}
    
    if not data.get('phone') or not data['phone'].isdigit() or len(data['phone']) != 10:
        errors['phone'] = 'Phone must be a 10-digit number'
    
    if not data.get('password'):
        errors['password'] = 'Password is required'
    
    return errors if errors else None

def validate_product_data(data):
    errors = {}
    
    if not data.get('name') or len(data['name'].strip()) < 2:
        errors['name'] = 'Product name must be at least 2 characters long'
    
    if not data.get('description') or len(data['description'].strip()) < 10:
        errors['description'] = 'Product description must be at least 10 characters long'
    
    try:
        price = float(data.get('price', 0))
        if price <= 0:
            errors['price'] = 'Price must be greater than 0'
    except (ValueError, TypeError):
        errors['price'] = 'Price must be a valid number'
    
    try:
        quantity = int(data.get('quantity', 0))
        if quantity <= 0:
            errors['quantity'] = 'Quantity must be greater than 0'
    except (ValueError, TypeError):
        errors['quantity'] = 'Quantity must be a valid integer'
    
    if not data.get('category'):
        errors['category'] = 'Category is required'
    
    return errors if errors else None

def validate_order_data(data):
    errors = {}
    
    if not data.get('product_id'):
        errors['product_id'] = 'Product ID is required'
    
    try:
        quantity = int(data.get('quantity', 0))
        if quantity <= 0:
            errors['quantity'] = 'Quantity must be greater than 0'
    except (ValueError, TypeError):
        errors['quantity'] = 'Quantity must be a valid integer'
    
    return errors if errors else None