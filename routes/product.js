const express = require('express');
const router = express.Router();
const { protect, hasPermission, ensureAuth } = require('../middleware/auth');
const productController = require('../controllers/productController');

// Get all products
router.get('/', protect, hasPermission('product'), productController.getProducts);

// Add product form
router.get('/add', protect, hasPermission('product'), productController.showAddProductForm);

// Add product (Stock In)
router.post('/', protect, hasPermission('product'), productController.addProduct);

// Edit product form
router.get('/edit/:id', protect, hasPermission('product'), productController.showEditProductForm);

// Update product
router.post('/update', protect, hasPermission('product'), productController.updateProduct);

// Delete product form
router.get('/delete/:id', protect, hasPermission('product'), productController.showDeleteProductForm);

// Delete product
router.post('/delete', protect, hasPermission('product'), productController.deleteProduct);

// Download Product Excel
router.get('/download/excel', protect, productController.downloadProductExcel);

module.exports = router;