from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import Product, User
from utils.validators import validate_product_data
from utils.error_handlers import APIError
from services.product_service import ProductService

product_bp = Blueprint('products', __name__)
product_service = ProductService()

@product_bp.route('', methods=['GET'], strict_slashes=False)
@product_bp.route('/', methods=['GET'], strict_slashes=False)
def get_products():
    try:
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
            filters['location'] = location
        
        products = product_service.get_products(filters, limit, skip)
        
        return jsonify(products), 200
        
    except Exception as e:
        return jsonify({"message": "Failed to fetch products", "error": str(e)}), 500

@product_bp.route('', methods=['POST'], strict_slashes=False)
@product_bp.route('/', methods=['POST'], strict_slashes=False)
@jwt_required()
def add_product():
    try:
        user_id = get_jwt_identity()
        data = request.json
        
        # Validate user authorization
        user = User.find_by_id(user_id)
        if not user or user['user_type'] != 'farmer':
            raise APIError('Only farmers can add products', 403)
        
        # Validate input data
        validation_errors = validate_product_data(data)
        if validation_errors:
            raise APIError('Validation failed', 400, validation_errors)
        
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
        
        product_id = product_service.create_product(product_data)
        
        return jsonify({
            "message": "Product added successfully",
            "product_id": product_id
        }), 201
        
    except APIError as e:
        return jsonify({"message": e.message, "errors": e.errors}), e.status_code
    except Exception as e:
        return jsonify({"message": "Failed to add product", "error": str(e)}), 500

@product_bp.route('/<product_id>', methods=['GET'])
def get_product(product_id):
    try:
        product = product_service.get_product_by_id(product_id)
        
        if not product:
            raise APIError('Product not found', 404)
        
        return jsonify(product), 200
        
    except APIError as e:
        return jsonify({"message": e.message}), e.status_code
    except Exception as e:
        return jsonify({"message": "Failed to fetch product", "error": str(e)}), 500