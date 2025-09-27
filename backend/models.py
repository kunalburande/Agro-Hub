from flask_pymongo import PyMongo
from bson.objectid import ObjectId
from datetime import datetime

# Initialize PyMongo
mongo = None

def init_db(app):
    global mongo
    mongo = PyMongo(app)
    return mongo

# User Model
class User:
    @staticmethod
    def create(user_data):
        user_data['created_at'] = datetime.now()
        user_data['updated_at'] = datetime.now()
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
        update_data['updated_at'] = datetime.now()
        mongo.db.users.update_one(
            {'_id': ObjectId(user_id)},
            {'$set': update_data}
        )
        return User.find_by_id(user_id)

# Product Model
class Product:
    @staticmethod
    def create(product_data):
        product_data['created_at'] = datetime.now()
        product_data['updated_at'] = datetime.now()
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
    def update(product_id, update_data):
        update_data['updated_at'] = datetime.now()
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
        storage_data['created_at'] = datetime.now()
        storage_data['updated_at'] = datetime.now()
        result = mongo.db.storage_facilities.insert_one(storage_data)
        return str(result.inserted_id)
    
    @staticmethod
    def find_by_id(storage_id):
        return mongo.db.storage_facilities.find_one({'_id': ObjectId(storage_id)})
    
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
        update_data['updated_at'] = datetime.now()
        mongo.db.storage_facilities.update_one(
            {'_id': ObjectId(storage_id)},
            {'$set': update_data}
        )
        return StorageFacility.find_by_id(storage_id)

# Order Model
class Order:
    @staticmethod
    def create(order_data):
        order_data['created_at'] = datetime.now()
        order_data['updated_at'] = datetime.now()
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
            {'$set': {'status': status, 'updated_at': datetime.now()}}
        )
        return Order.find_by_id(order_id)