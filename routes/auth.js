const express = require('express');
const router = express.Router();
const { loginUser, logoutUser } = require('../controllers/authController');

// @route   GET /auth/login
// @desc    Show login form
// @access  Public
router.get('/login', (req, res) => {
  // If already logged in, redirect to dashboard
  if (req.cookies.token) {
    return res.redirect('/dashboard');
  }
  res.render('auth/login', {
    title: 'Login'
  });
});

// @route   POST /auth/login
// @desc    Process login
// @access  Public
router.post('/login', loginUser);

// @route   GET /auth/logout
// @desc    Logout user
// @access  Private
router.get('/logout', logoutUser);

module.exports = router;