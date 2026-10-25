import pytest
from app import create_app
from unittest.mock import patch
import mongomock

@pytest.fixture
def app():
    """Create and configure a new app instance for each test."""
    app = create_app('testing')
    import models
    class MockPyMongo:
        def __init__(self):
            self.cx = mongomock.MongoClient()
            self.db = self.cx['agrohub_test']
    models.mongo = MockPyMongo()
    yield app

@pytest.fixture
def client(app):
    """A test client for the app."""
    return app.test_client()

@pytest.fixture
def runner(app):
    """A test runner for the app's Click commands."""
    return app.test_cli_runner()

@pytest.fixture
def auth_headers(app):
    """Generate auth headers for testing."""
    from flask_jwt_extended import create_access_token
    with app.app_context():
        token = create_access_token(identity='farmer1')
    return {
        'Authorization': f'Bearer {token}',
        'Content-Type': 'application/json'
    }