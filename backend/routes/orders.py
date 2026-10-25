from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import Order, Product, User
from utils.validators import validate_order_data
from utils.error_handlers import APIError
from services.order_service import OrderService

order_bp = Blueprint('orders', __name__)
order_service = OrderService()

@order_bp.route('', methods=['POST'], strict_slashes=False)
@order_bp.route('/', methods=['POST'], strict_slashes=False)
@jwt_required()
def create_order():
    try:
        user_id = get_jwt_identity()
        data = request.json
        
        # Validate user authorization
        user = User.find_by_id(user_id)
        if not user or user['user_type'] != 'consumer':
            raise APIError('Only consumers can create orders', 403)
        
        # Validate input data
        validation_errors = validate_order_data(data)
        if validation_errors:
            raise APIError('Validation failed', 400, validation_errors)
        
        order_id = order_service.create_order(user_id, data)
        
        return jsonify({
            "message": "Order created successfully",
            "order_id": order_id
        }), 201
        
    except APIError as e:
        return jsonify({"message": e.message, "errors": e.errors}), e.status_code
    except Exception as e:
        return jsonify({"message": "Failed to create order", "error": str(e)}), 500

@order_bp.route('', methods=['GET'], strict_slashes=False)
@order_bp.route('/', methods=['GET'], strict_slashes=False)
@jwt_required()
def get_orders():
    try:
        user_id = get_jwt_identity()
        
        # Validate user
        user = User.find_by_id(user_id)
        if not user:
            raise APIError('Unauthorized', 403)
        
        orders = order_service.get_user_orders(user_id, user['user_type'])
        
        return jsonify(orders), 200
        
    except APIError as e:
        return jsonify({"message": e.message}), e.status_code
    except Exception as e:
        return jsonify({"message": "Failed to fetch orders", "error": str(e)}), 500

@order_bp.route('/<order_id>/status', methods=['PUT'])
@jwt_required()
def update_order_status(order_id):
    try:
        user_id = get_jwt_identity()
        data = request.json
        
        # Validate user authorization
        user = User.find_by_id(user_id)
        if not user or user['user_type'] != 'farmer':
            raise APIError('Only farmers can update order status', 403)
        
        order_service.update_order_status(user_id, order_id, data['status'])
        
        return jsonify({"message": "Order status updated successfully"}), 200
        
    except APIError as e:
        return jsonify({"message": e.message}), e.status_code
    except Exception as e:
        return jsonify({"message": "Failed to update order status", "error": str(e)}), 500