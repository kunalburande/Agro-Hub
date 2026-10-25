from flask_pymongo import PyMongo
from bson.objectid import ObjectId
from datetime import datetime, timezone

# Initialize PyMongo
mongo = None

def init_db(app):
    global mongo
    if app.config.get('TESTING'):
        try:
            import mongomock
            class MockPyMongo:
                def __init__(self):
                    self.cx = mongomock.MongoClient()
                    self.db = self.cx['agrohub_test']
            mongo = MockPyMongo()
            return mongo
        except ImportError:
            pass
    mongo = PyMongo(app)
    return mongo

def _utcnow():
    """Return the current UTC time as a timezone-aware datetime."""
    return datetime.now(timezone.utc)

# User Model
class User:
    @staticmethod
    def create(user_data):
        user_data['created_at'] = _utcnow()
        user_data['updated_at'] = _utcnow()
        result = mongo.db.users.insert_one(user_data)
        return str(result.inserted_id)
    
    @staticmethod
    def find_by_id(user_id):
        return mongo.db.users.find_one({'_id': ObjectId(user_id)})
    
    @staticmethod
    def find_by_phone(phone):
        return mongo.db.users.find_one({'phone': phone})
    
    @staticmethod
    def update(user_id, update_data):
        update_data['updated_at'] = _utcnow()
        mongo.db.users.update_one(
            {'_id': ObjectId(user_id)},
            {'$set': update_data}
        )
        return User.find_by_id(user_id)

# Product Model
class Product:
    @staticmethod
    def create(product_data):
        product_data['created_at'] = _utcnow()
        product_data['updated_at'] = _utcnow()
        result = mongo.db.products.insert_one(product_data)
        return str(result.inserted_id)
    
    @staticmethod
    def find_by_id(product_id):
        return mongo.db.products.find_one({'_id': ObjectId(product_id)})
    
    @staticmethod
    def find_all(filters=None, limit=20, skip=0):
        query = filters if filters else {}
        return list(mongo.db.products.find(query).skip(skip).limit(limit))
    
    @staticmethod
    def find_by_farmer(farmer_id, limit=20, skip=0):
        return list(mongo.db.products.find({'farmer_id': farmer_id}).skip(skip).limit(limit))

    @staticmethod
    def find_by_storage_id(storage_id, limit=100, skip=0):
        """Find all products stored in a given storage facility."""
        return list(
            mongo.db.products.find({'storage_id': storage_id})
            .skip(skip)
            .limit(limit)
        )
    
    @staticmethod
    def update(product_id, update_data):
        update_data['updated_at'] = _utcnow()
        mongo.db.products.update_one(
            {'_id': ObjectId(product_id)},
            {'$set': update_data}
        )
        return Product.find_by_id(product_id)
    
    @staticmethod
    def delete(product_id):
        mongo.db.products.delete_one({'_id': ObjectId(product_id)})

# Storage Facility Model
class StorageFacility:
    @staticmethod
    def create(storage_data):
        storage_data['created_at'] = _utcnow()
        storage_data['updated_at'] = _utcnow()
        result = mongo.db.storage_facilities.insert_one(storage_data)
        return str(result.inserted_id)
    
    @staticmethod
    def find_by_id(storage_id):
        return mongo.db.storage_facilities.find_one({'_id': ObjectId(storage_id)})

    @staticmethod
    def find_by_user_id(user_id):
        """Find a storage facility by the owning user's ID."""
        return mongo.db.storage_facilities.find_one({'user_id': user_id})
    
    @staticmethod
    def find_all(filters=None, limit=20, skip=0):
        query = filters if filters else {}
        return list(mongo.db.storage_facilities.find(query).skip(skip).limit(limit))
    
    @staticmethod
    def find_nearby(location, radius=10, limit=5):
        # In a real implementation, this would use geospatial queries
        # For now, we'll just return all storage facilities
        return list(mongo.db.storage_facilities.find().limit(limit))
    
    @staticmethod
    def update(storage_id, update_data):
        update_data['updated_at'] = _utcnow()
        mongo.db.storage_facilities.update_one(
            {'_id': ObjectId(storage_id)},
            {'$set': update_data}
        )
        return StorageFacility.find_by_id(storage_id)

# Order Model
class Order:
    @staticmethod
    def create(order_data):
        order_data['created_at'] = _utcnow()
        order_data['updated_at'] = _utcnow()
        order_data['status'] = 'pending'
        result = mongo.db.orders.insert_one(order_data)
        return str(result.inserted_id)
    
    @staticmethod
    def find_by_id(order_id):
        return mongo.db.orders.find_one({'_id': ObjectId(order_id)})
    
    @staticmethod
    def find_by_consumer(consumer_id, limit=20, skip=0):
        return list(mongo.db.orders.find({'consumer_id': consumer_id}).skip(skip).limit(limit))
    
    @staticmethod
    def find_by_farmer(farmer_id, limit=20, skip=0):
        return list(mongo.db.orders.find({'farmer_id': farmer_id}).skip(skip).limit(limit))
    
    @staticmethod
    def update_status(order_id, status):
        mongo.db.orders.update_one(
            {'_id': ObjectId(order_id)},
            {'$set': {'status': status, 'updated_at': _utcnow()}}
        )
        return Order.find_by_id(order_id)