from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
import os
from datetime import timedelta

from config import config
from models import init_db
from utils.error_handlers import handle_api_error, handle_validation_error, handle_not_found_error, handle_internal_error, APIError

# Import blueprints
from routes.auth import auth_bp
from routes.products import product_bp
from routes.storage import storage_bp
from routes.orders import order_bp

def create_app(config_name=None):
    app = Flask(__name__)
    
    # Load configuration
    config_name = config_name or os.environ.get('FLASK_ENV', 'development')
    app.config.from_object(config[config_name])
    
    # Initialize extensions
    CORS(app, origins=app.config['CORS_ORIGINS'])
    jwt = JWTManager(app)
    
    # Initialize rate limiter
    limiter = Limiter(
        app=app,
        key_func=get_remote_address,
        storage_uri=app.config['RATE_LIMIT_STORAGE_URL'],
        default_limits=[
            f"{app.config['RATE_LIMIT_PER_MINUTE']} per minute",
            f"{app.config['RATE_LIMIT_PER_HOUR']} per hour"
        ]
    )
    
    # Initialize database
    mongo = init_db(app)
    
    # Register blueprints
    app.register_blueprint(auth_bp, url_prefix='/api')
    app.register_blueprint(product_bp, url_prefix='/api/products')
    app.register_blueprint(storage_bp, url_prefix='/api')
    app.register_blueprint(order_bp, url_prefix='/api/orders')
    
    # Register error handlers
    app.register_error_handler(APIError, handle_api_error)
    app.register_error_handler(404, handle_not_found_error)
    app.register_error_handler(500, handle_internal_error)
    
    # Health check endpoint
    @app.route('/health')
    def health_check():
        return jsonify({
            "status": "healthy",
            "database": "connected" if mongo else "disconnected"
        }), 200
    
    # Root endpoint
    @app.route('/')
    def index():
        return jsonify({
            "message": "Welcome to AgroHub API",
            "version": "1.0.0",
            "endpoints": {
                "auth": "/api/register, /api/login",
                "products": "/api/products",
                "storage": "/api/storage-facilities",
                "orders": "/api/orders"
            }
        }), 200
    
    return app

if __name__ == '__main__':
    app = create_app()
    app.run(host='0.0.0.0', port=5000, debug=app.config['DEBUG'])