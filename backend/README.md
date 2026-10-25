# AgroHub Backend API

A Flask-based REST API for the AgroHub agricultural marketplace platform.

## Features

- **Authentication**: JWT-based user authentication with registration and login
- **Product Management**: CRUD operations for agricultural products
- **Storage Facilities**: Management of storage facilities for farmers
- **Orders**: Order processing and management
- **Validation**: Comprehensive input validation for all endpoints
- **Error Handling**: Centralized error handling with custom exceptions
- **Rate Limiting**: API rate limiting to prevent abuse
- **CORS**: Cross-Origin Resource Sharing support
- **Testing**: Comprehensive unit test suite with coverage reporting

## Technology Stack

- **Framework**: Flask 2.3.3
- **Database**: MongoDB with PyMongo
- **Authentication**: Flask-JWT-Extended
- **Validation**: Custom validation utilities
- **Testing**: pytest with coverage reporting
- **Rate Limiting**: Flask-Limiter

## Prerequisites

- Python 3.8+
- MongoDB 4.0+
- pip (Python package manager)

## Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd Agro-Hub/backend
   ```

2. **Create a virtual environment**:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up environment variables**:
   Create a `.env` file in the backend directory:
   ```env
   FLASK_ENV=development
   SECRET_KEY=your-secret-key-here
   JWT_SECRET_KEY=your-jwt-secret-key-here
   MONGO_URI=mongodb://localhost:27017/agrohub
   CORS_ORIGINS=http://localhost:3000,http://localhost:19006
   RATE_LIMIT_STORAGE_URL=redis://localhost:6379
   UPLOAD_FOLDER=uploads
   ```

5. **Create uploads directory**:
   ```bash
   mkdir uploads
   ```

## Running the Application

### Development Mode
```bash
python app.py
```

### Production Mode
```bash
export FLASK_ENV=production
python app.py
```

The API will be available at `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/register` - Register a new user
- `POST /api/login` - Login user

### Products
- `GET /api/products` - Get all products (with optional search and category filters)
- `POST /api/products` - Create a new product (requires authentication)
- `GET /api/products/<id>` - Get product by ID

### Storage Facilities
- `GET /api/facilities` or `GET /api/storage-facilities` - Get all storage facilities (supports location, radius, limit query params)
- `GET /api/facility/dashboard` - Get facility dashboard data (storage user only)
- `GET /api/facility/inventory` - Get all stored products in facility (storage user only)
- `PUT /api/facility/inventory/<product_id>` - Update product storage location and notes
- `POST /api/facility/inspection/<product_id>` - Submit quality inspection report
- `POST /api/facility/release/<product_id>` - Release stored product

### Orders
- `GET /api/orders` - Get user orders (requires authentication)
- `POST /api/orders` - Create a new order (consumer only)
- `PUT /api/orders/<order_id>/status` - Update order status (farmer only)

### Health Check
- `GET /health` - API health check
- `GET /` - API information

## Testing

### Run All Tests
```bash
python run_tests.py
```

### Run Specific Test File
```bash
python run_tests.py tests/test_auth.py
```

### Run Tests with Coverage Report
```bash
pytest --cov=. --cov-report=html --cov-report=term-missing
```

### Test Coverage Reports
- **HTML Report**: Open `htmlcov/index.html` in your browser
- **Terminal Report**: View coverage summary in terminal
- **XML Report**: `coverage.xml` for CI/CD integration

## Test Structure

```
tests/
├── __init__.py
├── conftest.py          # Pytest configuration and fixtures
├── test_validators.py   # Validation utility tests
├── test_error_handlers.py # Error handling tests
├── test_auth.py         # Authentication endpoint tests
├── test_products.py     # Product endpoint tests
├── test_orders.py       # Order endpoint tests
└── test_storage.py      # Storage facility endpoint tests
```

## Configuration

The application supports multiple configuration environments:

- **Development**: `DevelopmentConfig` - Debug mode enabled
- **Production**: `ProductionConfig` - Production settings with logging
- **Testing**: `TestingConfig` - Test-specific settings with mock database

Configuration is managed through:
- Environment variables
- `config.py` file
- `.env` file (for development)

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: Werkzeug password hashing
- **Rate Limiting**: API endpoint protection
- **Input Validation**: Comprehensive input validation
- **CORS**: Configured for secure cross-origin requests

## Error Handling

The API uses a centralized error handling system:

- **APIError**: Custom exception for API errors
- **Validation Errors**: Field-level validation feedback
- **HTTP Status Codes**: Proper HTTP status codes for all responses
- **Error Messages**: Clear and actionable error messages

## Database Schema

### User Collection
```json
{
  "_id": "ObjectId",
  "name": "string",
  "phone": "string (unique)",
  "password": "string (hashed)",
  "user_type": "string (farmer|consumer|storage)",
  "location": "string",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

### Product Collection
```json
{
  "_id": "ObjectId",
  "name": "string",
  "description": "string",
  "price": "number",
  "quantity": "number",
  "category": "string",
  "image_url": "string",
  "farmer_id": "ObjectId",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

## Development Guidelines

1. **Code Style**: Follow PEP 8 guidelines
2. **Testing**: Write tests for all new features
3. **Documentation**: Update README for API changes
4. **Validation**: Always validate input data
5. **Error Handling**: Use proper error handling patterns
6. **Security**: Never expose sensitive data in responses

## Troubleshooting

### Common Issues

1. **MongoDB Connection**: Ensure MongoDB is running and accessible
2. **Port Conflicts**: Check if port 5000 is available
3. **Environment Variables**: Verify all required environment variables are set
4. **Dependencies**: Ensure all dependencies are installed

### Debug Mode
Enable debug mode by setting `FLASK_ENV=development` in your environment.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Write tests for your changes
4. Ensure all tests pass
5. Submit a pull request

## License

This project is licensed under the MIT License.