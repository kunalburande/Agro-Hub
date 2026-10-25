from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, create_access_token
from werkzeug.security import generate_password_hash, check_password_hash
from models import User
from utils.validators import validate_registration, validate_login
from utils.error_handlers import APIError

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    try:
        data = request.json
        
        # Validate input
        validation_errors = validate_registration(data)
        if validation_errors:
            raise APIError('Validation failed', 400, validation_errors)
        
        # Check if user already exists
        if User.find_by_phone(data['phone']):
            raise APIError('User already exists', 400)
        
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
        
    except APIError as e:
        return jsonify({"message": e.message, "errors": e.errors}), e.status_code
    except Exception as e:
        return jsonify({"message": "Registration failed", "error": str(e)}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    try:
        data = request.json
        
        # Validate input
        validation_errors = validate_login(data)
        if validation_errors:
            raise APIError('Validation failed', 400, validation_errors)
        
        # Find user by phone
        user = User.find_by_phone(data['phone'])
        
        if not user or not check_password_hash(user['password'], data['password']):
            raise APIError('Invalid credentials', 401)
        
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
        
    except APIError as e:
        return jsonify({"message": e.message, "errors": e.errors}), e.status_code
    except Exception as e:
        return jsonify({"message": "Login failed", "error": str(e)}), 500