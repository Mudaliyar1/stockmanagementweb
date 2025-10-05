const express = require('express');
const router = express.Router();
const { protect, hasPermission } = require('../middleware/auth');
const { getStockInPage, getProductsByCategory, getProductDetails, processStockIn } = require('../controllers/stockinController');

// Get stock in page
router.get('/', protect, hasPermission('product'), getStockInPage);

// Get products by category (AJAX)
router.get('/products/:categoryId', protect, hasPermission('product'), getProductsByCategory);

// Get product details (AJAX)
router.get('/product-details/:productId', protect, hasPermission('product'), getProductDetails);

// Process stock in
router.post('/', protect, hasPermission('product'), processStockIn);

module.exports = router;