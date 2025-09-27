# AgroHub: Mobile Solutions for Indian Agricultural Supply Chain

AgroHub is a mobile platform designed to address key challenges in India's agricultural supply chain by connecting farmers directly with consumers and providing better storage solutions.

## Key Features

- Direct farmer-to-consumer marketplace
- Cold storage and warehouse management
- Quality inspection and categorization
- Transparent pricing and profit distribution
- Multilingual support (English, Hindi, Tamil)
- Push notification system for updates
- User-specific dashboards for farmers, consumers, and storage facilities

## Technology Stack

- **Frontend**: React Native
- **Backend**: Flask
- **Database**: MongoDB

## Project Structure

```
AgroHub/
├── mobile-app/         # React Native application
├── backend/            # Flask backend server
├── docs/               # Documentation
└── README.md           # Project overview
```

## Getting Started

### Prerequisites

- Node.js and npm
- Python 3.8+
- MongoDB
- React Native development environment

### Installation

1. Clone the repository
2. Set up the backend:
   ```
   cd backend
   pip install -r requirements.txt
   python app.py
   ```
3. Set up the mobile app:
   ```
   cd mobile-app
   npm install
   npx react-native run-android  # or run-ios
   ```

## Development Roadmap

- ✅ Phase 1: MVP Core Features
  - User Management System
  - Product Management
  - Order System
  - Basic Mobile App Functionality

- ✅ Phase 2: Enhanced Features
  - Farmer Module (Dashboard, Product Management, Order Tracking)
  - Consumer Module (Marketplace, Order Management)
  - Storage Facility Module (Inventory Management, Quality Inspection)
  - Multilingual Support (English, Hindi, Tamil)
  - Notification System

- 🔄 Phase 3: Advanced Features (Upcoming)
  - Payment Integration
  - Analytics Dashboard
  - Supply Chain Optimization
  - Community Features

## License

This project is licensed under the MIT License.