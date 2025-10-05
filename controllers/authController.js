const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// @desc    Login user & get token
// @route   POST /auth/login
// @access  Public
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });

    // Check if user exists and password matches
    if (user && (await user.matchPassword(password))) {
      // Generate JWT token
      const token = generateToken(user._id);

      // Set JWT as cookie
      res.cookie('token', token, {
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000, // 1 day
        secure: process.env.NODE_ENV === 'production',
      });

      // Set user in session
      req.session.user = {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        permissions: user.permissions,
      };

      req.flash('success', 'Logged in successfully');
      res.redirect('/dashboard');
    } else {
      req.flash('error', 'Invalid email or password');
      res.redirect('/auth/login');
    }
  } catch (error) {
    console.error('Login error:', error);
    req.flash('error', 'An error occurred during login');
    res.redirect('/auth/login');
  }
};

// @desc    Logout user
// @route   GET /auth/logout
// @access  Private
exports.logoutUser = (req, res) => {
  // Clear JWT cookie
  res.cookie('token', '', {
    httpOnly: true,
    expires: new Date(0),
  });

  // Destroy session
  req.session.destroy((err) => {
    if (err) {
      console.error('Error destroying session:', err);
    }
    res.redirect('/auth/login');
  });
};