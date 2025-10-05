const express = require('express');
const router = express.Router();
const { protect, hasPermission } = require('../middleware/auth');
const { 
  getProducts, 
  addProduct, 
  updateProduct, 
  deleteProduct,
  showAddProductForm,
  showEditProductForm,
  showDeleteProductForm
} = require('../controllers/productController');

// Get all products
router.get('/', protect, hasPermission('product'), getProducts);

// Add product form
router.get('/add', protect, hasPermission('product'), showAddProductForm);

// Add product (Stock In)
router.post('/', protect, hasPermission('product'), addProduct);

// Edit product form
router.get('/edit/:id', protect, hasPermission('product'), showEditProductForm);

// Update product
router.post('/update', protect, hasPermission('product'), updateProduct);

// Delete product form
router.get('/delete/:id', protect, hasPermission('product'), showDeleteProductForm);

// Delete product
router.post('/delete', protect, hasPermission('product'), deleteProduct);

module.exports = router;