from flask import jsonify


class APIError(Exception):
    def __init__(self, message, status_code=400, errors=None):
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.errors = errors or {}

def handle_api_error(error):
    response = jsonify({
        "message": error.message,
        "errors": error.errors
    })
    return response, error.status_code

def handle_validation_error(error):
    response = jsonify({
        "message": "Validation failed",
        "errors": error.messages
    })
    return response, 400

def handle_not_found_error(error):
    response = jsonify({
        "message": "Resource not found",
        "error": str(error) if error else "Not found"
    })
    return response, 404

def handle_internal_error(error):
    response = jsonify({
        "message": "Internal server error",
        "error": "An unexpected error occurred"
    })
    return response, 500