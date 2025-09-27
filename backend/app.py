from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
import os
from datetime import timedelta, datetime
from models import init_db, User, Product, StorageFacility, Order
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)
CORS(app)

# MongoDB Configuration
app.config['MONGO_URI'] = 'mongodb://localhost:27017/agrohub'
mongo = init_db(app)

# JWT Configuration
app.config['JWT_SECRET_KEY'] = 'agro-hub-secret-key'  # Change this in production
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(days=1)
jwt = JWTManager(app)

# User routes
@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    
    # Check if user already exists
    if User.find_by_phone(data['phone']):
        return jsonify({"message": "User already exists"}), 400
    
    # Hash password
    hashed_password = generate_password_hash(data['password'])
    
    # Create new user
    user_data = {
        "name": data['name'],
        "phone": data['phone'],
        "password": hashed_password,
        "user_type": data['user_type'],
        "location": data.get('location', '')
    }
    
    user_id = User.create(user_data)
    
    # Generate access token
    access_token = create_access_token(identity=user_id)
    
    return jsonify({
        "message": "User registered successfully",
        "access_token": access_token,
        "user": {
            "id": user_id,
            "name": data['name'],
            "user_type": data['user_type']
        }
    }), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    
    # Find user by phone
    user = User.find_by_phone(data['phone'])
    
    if not user or not check_password_hash(user['password'], data['password']):
        return jsonify({"message": "Invalid credentials"}), 401
    
    # Generate access token
    access_token = create_access_token(identity=str(user['_id']))
    
    return jsonify({
        "message": "Login successful",
        "access_token": access_token,
        "user": {
            "id": str(user['_id']),
            "name": user['name'],
            "user_type": user['user_type']
        }
    }), 200

# Product routes
@app.route('/api/products', methods=['GET'])
def get_products():
    # Get query parameters
    category = request.args.get('category')
    location = request.args.get('location')
    limit = int(request.args.get('limit', 20))
    skip = int(request.args.get('skip', 0))
    
    # Build filters
    filters = {}
    if category:
        filters['category'] = category
    if location:
        # In a real app, we would use geospatial queries
        filters['location'] = location
    
    products = Product.find_all(filters, limit, skip)
    
    # Convert ObjectId to string for JSON serialization
    for product in products:
        product['_id'] = str(product['_id'])
    
    return jsonify(products), 200

@app.route('/api/products', methods=['POST'])
@jwt_required()
def add_product():
    user_id = get_jwt_identity()
    data = request.json
    
    # Find user
    user = User.find_by_id(user_id)
    
    if not user or user['user_type'] != 'farmer':
        return jsonify({"message": "Unauthorized"}), 403
    
    product_data = {
        "name": data['name'],
        "description": data['description'],
        "price": data['price'],
        "quantity": data['quantity'],
        "category": data['category'],
        "farmer_id": user_id,
        "storage_id": data.get('storage_id'),
        "status": "available"
    }
    
    product_id = Product.create(product_data)
    
    return jsonify({
        "message": "Product added successfully",
        "product_id": product_id
    }), 201

@app.route('/api/products/<product_id>', methods=['GET'])
def get_product(product_id):
    product = Product.find_by_id(product_id)
    
    if not product:
        return jsonify({"message": "Product not found"}), 404
    
    # Convert ObjectId to string for JSON serialization
    product['_id'] = str(product['_id'])
    
    return jsonify(product), 200

# Storage facility routes
@app.route('/api/storage-facilities', methods=['GET'])
def get_storage_facilities():
    location = request.args.get('location')
    radius = int(request.args.get('radius', 10))
    limit = int(request.args.get('limit', 5))
    
    if location:
        facilities = StorageFacility.find_nearby(location, radius, limit)
    else:
        facilities = StorageFacility.find_all(limit=limit)
    
    # Convert ObjectId to string for JSON serialization
    for facility in facilities:
        facility['_id'] = str(facility['_id'])
    
    return jsonify(facilities), 200

@app.route('/api/facility/dashboard', methods=['GET'])
@jwt_required()
def facility_dashboard():
    user_id = get_jwt_identity()
    user = User.find_by_id(user_id)
    
    if not user or user['user_type'] != 'storage':
        return jsonify({"message": "Unauthorized"}), 403
    
    # Get facility details
    facility = StorageFacility.find_by_user_id(user_id)
    
    if not facility:
        return jsonify({"message": "Storage facility not found"}), 404
    
    # Get stored products
    stored_products = Product.find_by_storage_id(str(facility['_id']), limit=5)
    
    # Get statistics
    total_capacity = facility.get('capacity', 0)
    used_capacity = sum(p.get('quantity', 0) for p in Product.find_by_storage_id(str(facility['_id'])))
    available_capacity = max(0, total_capacity - used_capacity)
    
    # Count unique farmers
    farmer_ids = set(p.get('farmer_id') for p in Product.find_by_storage_id(str(facility['_id'])))
    total_farmers = len(farmer_ids)
    
    # Calculate revenue
    revenue = facility.get('revenue', 0)
    
    # Format response
    for product in stored_products:
        product['_id'] = str(product['_id'])
        # Add farmer name
        farmer = User.find_by_id(product['farmer_id'])
        product['farmerName'] = farmer['name'] if farmer else "Unknown"
    
    return jsonify({
        "storedProducts": stored_products,
        "totalCapacity": total_capacity,
        "availableCapacity": available_capacity,
        "totalFarmers": total_farmers,
        "revenue": revenue
    }), 200

@app.route('/api/facility/inventory', methods=['GET'])
@jwt_required()
def facility_inventory():
    user_id = get_jwt_identity()
    user = User.find_by_id(user_id)
    
    if not user or user['user_type'] != 'storage':
        return jsonify({"message": "Unauthorized"}), 403
    
    # Get facility details
    facility = StorageFacility.find_by_user_id(user_id)
    
    if not facility:
        return jsonify({"message": "Storage facility not found"}), 404
    
    # Get all stored products
    stored_products = Product.find_by_storage_id(str(facility['_id']))
    
    # Format response
    for product in stored_products:
        product['_id'] = str(product['_id'])
        # Add farmer name
        farmer = User.find_by_id(product['farmer_id'])
        product['farmerName'] = farmer['name'] if farmer else "Unknown"
        # Add storage date
        product['storedDate'] = product.get('storage_date', product.get('created_at'))
    
    return jsonify(stored_products), 200

@app.route('/api/facility/inventory/<product_id>', methods=['PUT'])
@jwt_required()
def update_storage_info(product_id):
    user_id = get_jwt_identity()
    user = User.find_by_id(user_id)
    
    if not user or user['user_type'] != 'storage':
        return jsonify({"message": "Unauthorized"}), 403
    
    data = request.json
    
    # Get facility details
    facility = StorageFacility.find_by_user_id(user_id)
    
    if not facility:
        return jsonify({"message": "Storage facility not found"}), 404
    
    # Get product
    product = Product.find_by_id(product_id)
    
    if not product:
        return jsonify({"message": "Product not found"}), 404
    
    if str(product.get('storage_id')) != str(facility['_id']):
        return jsonify({"message": "Product not stored in this facility"}), 403
    
    # Update storage information
    update_data = {}
    if 'storageLocation' in data:
        update_data['storage_location'] = data['storageLocation']
    if 'notes' in data:
        update_data['notes'] = data['notes']
    
    Product.update(product_id, update_data)
    
    return jsonify({"message": "Storage information updated successfully"}), 200

@app.route('/api/facility/product/<product_id>', methods=['GET'])
@jwt_required()
def get_facility_product(product_id):
    user_id = get_jwt_identity()
    user = User.find_by_id(user_id)
    
    if not user or user['user_type'] != 'storage':
        return jsonify({"message": "Unauthorized"}), 403
    
    # Get facility details
    facility = StorageFacility.find_by_user_id(user_id)
    
    if not facility:
        return jsonify({"message": "Storage facility not found"}), 404
    
    # Get product
    product = Product.find_by_id(product_id)
    
    if not product:
        return jsonify({"message": "Product not found"}), 404
    
    # Format response
    product['_id'] = str(product['_id'])
    # Add farmer name
    farmer = User.find_by_id(product['farmer_id'])
    product['farmerName'] = farmer['name'] if farmer else "Unknown"
    # Add storage date
    product['storedDate'] = product.get('storage_date', product.get('created_at'))
    
    return jsonify(product), 200

@app.route('/api/facility/inspection/<product_id>', methods=['POST'])
@jwt_required()
def submit_inspection(product_id):
    user_id = get_jwt_identity()
    user = User.find_by_id(user_id)
    
    if not user or user['user_type'] != 'storage':
        return jsonify({"message": "Unauthorized"}), 403
    
    # Get facility details
    facility = StorageFacility.find_by_user_id(user_id)
    
    if not facility:
        return jsonify({"message": "Storage facility not found"}), 404
    
    # Get product
    product = Product.find_by_id(product_id)
    
    if not product:
        return jsonify({"message": "Product not found"}), 404
    
    if str(product.get('storage_id')) != str(facility['_id']):
        return jsonify({"message": "Product not stored in this facility"}), 403
    
    # Get form data
    quality_status = request.form.get('qualityStatus')
    moisture = request.form.get('moisture')
    temperature = request.form.get('temperature')
    inspection_notes = request.form.get('inspectionNotes')
    
    # Handle image upload
    inspection_image = None
    if 'inspectionImage' in request.files:
        file = request.files['inspectionImage']
        if file.filename:
            # In a real app, save to cloud storage and get URL
            inspection_image = f"/uploads/{file.filename}"
    
    # Update product with inspection data
    update_data = {
        'quality_status': quality_status
    }
    
    if moisture:
        update_data['moisture'] = float(moisture)
    if temperature:
        update_data['temperature'] = float(temperature)
    if inspection_notes:
        update_data['inspection_notes'] = inspection_notes
    if inspection_image:
        update_data['inspection_image'] = inspection_image
    
    Product.update(product_id, update_data)
    
    return jsonify({"message": "Inspection submitted successfully"}), 200

@app.route('/api/facility/release/<product_id>', methods=['POST'])
@jwt_required()
def release_product(product_id):
    user_id = get_jwt_identity()
    user = User.find_by_id(user_id)
    
    if not user or user['user_type'] != 'storage':
        return jsonify({"message": "Unauthorized"}), 403
    
    # Get facility details
    facility = StorageFacility.find_by_user_id(user_id)
    
    if not facility:
        return jsonify({"message": "Storage facility not found"}), 404
    
    # Get product
    product = Product.find_by_id(product_id)
    
    if not product:
        return jsonify({"message": "Product not found"}), 404
    
    if str(product.get('storage_id')) != str(facility['_id']):
        return jsonify({"message": "Product not stored in this facility"}), 403
    
    # Update product to release from storage
    update_data = {
        'storage_id': None,
        'storage_location': None,
        'release_date': datetime.now()
    }
    
    Product.update(product_id, update_data)
    
    return jsonify({"message": "Product released from storage successfully"}), 200

@app.route('/api/facility/products', methods=['GET'])
@jwt_required()
def get_facility_products():
    user_id = get_jwt_identity()
    user = User.find_by_id(user_id)
    
    if not user or user['user_type'] != 'storage':
        return jsonify({"message": "Unauthorized"}), 403
    
    # Get facility details
    facility = StorageFacility.find_by_user_id(user_id)
    
    if not facility:
        return jsonify({"message": "Storage facility not found"}), 404
    
    # Get all stored products
    stored_products = Product.find_by_storage_id(str(facility['_id']))
    
    # Format response
    for product in stored_products:
        product['_id'] = str(product['_id'])
        # Add farmer name
        farmer = User.find_by_id(product['farmer_id'])
        product['farmerName'] = farmer['name'] if farmer else "Unknown"
        # Add storage date
        product['storedDate'] = product.get('storage_date', product.get('created_at'))
    
    return jsonify(stored_products), 200

# Order routes
@app.route('/api/orders', methods=['POST'])
@jwt_required()
def create_order():
    user_id = get_jwt_identity()
    data = request.json
    
    # Find user
    user = User.find_by_id(user_id)
    
    if not user or user['user_type'] != 'consumer':
        return jsonify({"message": "Unauthorized"}), 403
    
    # Find product
    product = Product.find_by_id(data['product_id'])
    
    if not product or product['status'] != 'available':
        return jsonify({"message": "Product not available"}), 400
    
    if product['quantity'] < data['quantity']:
        return jsonify({"message": "Insufficient quantity"}), 400
    
    order_data = {
        "product_id": data['product_id'],
        "consumer_id": user_id,
        "farmer_id": product['farmer_id'],
        "quantity": data['quantity'],
        "total_price": product['price'] * data['quantity'],
        "status": "pending"
    }
    
    order_id = Order.create(order_data)
    
    # Update product quantity
    Product.update(data['product_id'], {
        'quantity': product['quantity'] - data['quantity'],
        'status': 'sold' if product['quantity'] - data['quantity'] == 0 else 'available'
    })
    
    return jsonify({
        "message": "Order created successfully",
        "order_id": order_id
    }), 201

@app.route('/api/orders', methods=['GET'])
@jwt_required()
def get_orders():
    user_id = get_jwt_identity()
    
    # Find user
    user = User.find_by_id(user_id)
    
    if not user:
        return jsonify({"message": "Unauthorized"}), 403
    
    # Filter orders based on user type
    if user['user_type'] == 'consumer':
        orders = Order.find_by_consumer(user_id)
    elif user['user_type'] == 'farmer':
        orders = Order.find_by_farmer(user_id)
    else:
        return jsonify({"message": "Unauthorized"}), 403
    
    # Convert ObjectId to string for JSON serialization
    for order in orders:
        order['_id'] = str(order['_id'])
    
    return jsonify(orders), 200

@app.route('/api/orders/<order_id>/status', methods=['PUT'])
@jwt_required()
def update_order_status(order_id):
    user_id = get_jwt_identity()
    data = request.json
    
    # Find user
    user = User.find_by_id(user_id)
    
    # Find order
    order = Order.find_by_id(order_id)
    
    if not order:
        return jsonify({"message": "Order not found"}), 404
    
    # Only farmer can update order status
    if not user or user['user_type'] != 'farmer' or order['farmer_id'] != user_id:
        return jsonify({"message": "Unauthorized"}), 403
    
    Order.update_status(order_id, data['status'])
    
    return jsonify({"message": "Order status updated successfully"}), 200

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)