const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getDashboard, getDashboardCounts, getRecentTransactions, getLowStockProducts } = require('../controllers/dashboardController');

// Dashboard route
router.get('/dashboard', protect, getDashboard);

// Dashboard API routes
router.get('/api/dashboard/counts', protect, getDashboardCounts);
router.get('/api/dashboard/transactions', protect, getRecentTransactions);
router.get('/api/dashboard/low-stock', protect, getLowStockProducts);

// Home route - redirect to login if not authenticated, dashboard if authenticated
router.get('/', (req, res) => {
  if (req.cookies.token) {
    return res.redirect('/dashboard');
  }
  res.redirect('/auth/login');
});

module.exports = router;