const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes - check if user is authenticated
exports.protect = async (req, res, next) => {
  let token;

  // Check for token in cookies
  if (req.cookies.token) {
    token = req.cookies.token;
  }

  // If no token found, redirect to login
  if (!token) {
    req.flash('error_msg', 'Please log in to access this page');
    return res.redirect('/auth/login');
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user from token
    req.user = await User.findById(decoded.id);
    res.locals.user = req.user;
    next();
  } catch (err) {
    req.flash('error_msg', 'Session expired. Please log in again');
    return res.redirect('/auth/login');
  }
};

// Check if user is Super Admin
exports.isSuperAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'superadmin') {
    return next();
  }
  
  req.flash('error_msg', 'Access denied. Super Admin privileges required');
  res.redirect('/dashboard');
};

// Check if user has permission for specific feature
exports.hasPermission = (permission) => {
  return (req, res, next) => {
    // Check if user exists
    if (!req.user) {
      req.flash('error_msg', 'Please log in to access this page');
      return res.redirect('/auth/login');
    }
    
    // Super admin has all permissions
    if (req.user.role === 'superadmin') {
      return next();
    }
    
    // Check if normal admin has the specific permission
    if (req.user.permissions && req.user.permissions[permission]) {
      return next();
    }
    
    // If no permission, render the locked page view
    return res.render('partials/locked', {
      title: 'Access Denied',
      page: permission.charAt(0).toUpperCase() + permission.slice(1)
    });
  };
};