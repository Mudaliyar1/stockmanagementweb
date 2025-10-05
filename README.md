# Stock Management System

A web-based inventory management system built with Node.js, Express, MongoDB, and EJS templating engine.

## Features

- **User Authentication**: Secure login with role-based access control (Super Admin and Normal Admin)
- **Dashboard**: Overview of inventory statistics and recent transactions
- **Category Management**: Create, read, update, and delete product categories
- **Product Management**: Add new products (Stock In) with details like name, category, size, color, price, and quantity
- **Stock Out**: Reduce inventory with transaction tracking
- **Transaction History**: View and filter all stock movements by date, type, product, and category
- **Inventory Management**: View and filter current stock levels
- **User Management**: Super Admin can manage other users and their permissions

## User Roles

- **Super Admin**: Has access to all features including user management
- **Normal Admin**: Has access to features based on assigned permissions

## Installation

1. Clone the repository
   ```
   git clone <repository-url>
   cd stockmanagementweb
   ```

2. Install dependencies
   ```
   npm install
   ```

3. Create a `.env` file in the config directory with the following variables:
   ```
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   JWT_EXPIRE=30d
   SESSION_SECRET=your_session_secret
   PORT=3000
   ```

4. Start the application
   ```
   npm start
   ```
   
   For development with auto-restart:
   ```
   npm run dev
   ```

5. Create a default Super Admin user:
   ```
   npm run create-admin
   ```
   This will create a Super Admin with the following credentials:
   - Email: admin@stockmanagement.com
   - Password: admin123
   
   **Important**: Change the password after first login.

6. Access the application at `http://localhost:3000`

## Technologies Used

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Frontend**: EJS templates, Bootstrap 5, jQuery
- **Authentication**: JWT, bcrypt
- **Others**: Express-session, Connect-flash for notifications