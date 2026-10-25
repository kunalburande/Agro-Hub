from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import StorageFacility, Product, User
from utils.error_handlers import APIError
from services.storage_service import StorageService

storage_bp = Blueprint('storage', __name__)
storage_service = StorageService()

@storage_bp.route('/facilities', methods=['GET'])
@storage_bp.route('/storage-facilities', methods=['GET'])
def get_storage_facilities():
    try:
        location = request.args.get('location')
        radius = int(request.args.get('radius', 10))
        limit = int(request.args.get('limit', 5))
        
        if location:
            facilities = storage_service.get_nearby_facilities(location, radius, limit)
        else:
            facilities = storage_service.get_all_facilities(limit=limit)
        
        return jsonify(facilities), 200
        
    except Exception as e:
        return jsonify({"message": "Failed to fetch storage facilities", "error": str(e)}), 500

@storage_bp.route('/facility/dashboard', methods=['GET'])
@jwt_required()
def facility_dashboard():
    try:
        user_id = get_jwt_identity()
        user = User.find_by_id(user_id)
        
        if not user or user['user_type'] != 'storage':
            raise APIError('Unauthorized', 403)
        
        dashboard_data = storage_service.get_facility_dashboard(user_id)
        
        return jsonify(dashboard_data), 200
        
    except APIError as e:
        return jsonify({"message": e.message}), e.status_code
    except Exception as e:
        return jsonify({"message": "Failed to fetch dashboard data", "error": str(e)}), 500

@storage_bp.route('/facility/inventory', methods=['GET'])
@jwt_required()
def facility_inventory():
    try:
        user_id = get_jwt_identity()
        user = User.find_by_id(user_id)
        
        if not user or user['user_type'] != 'storage':
            raise APIError('Unauthorized', 403)
        
        inventory = storage_service.get_facility_inventory(user_id)
        
        return jsonify(inventory), 200
        
    except APIError as e:
        return jsonify({"message": e.message}), e.status_code
    except Exception as e:
        return jsonify({"message": "Failed to fetch inventory", "error": str(e)}), 500

@storage_bp.route('/facility/inventory/<product_id>', methods=['PUT'])
@jwt_required()
def update_storage_info(product_id):
    try:
        user_id = get_jwt_identity()
        data = request.json
        
        user = User.find_by_id(user_id)
        if not user or user['user_type'] != 'storage':
            raise APIError('Unauthorized', 403)
        
        storage_service.update_storage_info(user_id, product_id, data)
        
        return jsonify({"message": "Storage information updated successfully"}), 200
        
    except APIError as e:
        return jsonify({"message": e.message}), e.status_code
    except Exception as e:
        return jsonify({"message": "Failed to update storage information", "error": str(e)}), 500

@storage_bp.route('/facility/inspection/<product_id>', methods=['POST'])
@jwt_required()
def submit_inspection(product_id):
    try:
        user_id = get_jwt_identity()
        data = request.form.to_dict()
        
        user = User.find_by_id(user_id)
        if not user or user['user_type'] != 'storage':
            raise APIError('Unauthorized', 403)
        
        # Handle image upload
        inspection_image = None
        if 'inspectionImage' in request.files:
            file = request.files['inspectionImage']
            if file.filename:
                # In a real app, save to cloud storage and get URL
                inspection_image = f"/uploads/{file.filename}"
        
        storage_service.submit_inspection(user_id, product_id, data, inspection_image)
        
        return jsonify({"message": "Inspection submitted successfully"}), 200
        
    except APIError as e:
        return jsonify({"message": e.message}), e.status_code
    except Exception as e:
        return jsonify({"message": "Failed to submit inspection", "error": str(e)}), 500

@storage_bp.route('/facility/release/<product_id>', methods=['POST'])
@jwt_required()
def release_product(product_id):
    try:
        user_id = get_jwt_identity()
        
        user = User.find_by_id(user_id)
        if not user or user['user_type'] != 'storage':
            raise APIError('Unauthorized', 403)
        
        storage_service.release_product(user_id, product_id)
        
        return jsonify({"message": "Product released from storage successfully"}), 200
        
    except APIError as e:
        return jsonify({"message": e.message}), e.status_code
    except Exception as e:
        return jsonify({"message": "Failed to release product", "error": str(e)}), 500