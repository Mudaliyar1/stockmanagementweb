const Product = require('../models/Product');
const Category = require('../models/Category');
const Transaction = require('../models/Transaction');

// @desc    Get stock out page
// @route   GET /stockout
// @access  Private
exports.getStockOutPage = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    const stockoutList = await Transaction.find({ type: 'Stock Out' })
      .populate('product', 'name price')
      .populate('performedBy', 'name')
      .sort({ date: -1 });

    res.render('stockout/index', {
      title: 'Stock Out',
      categories,
      stockoutList
    });
  } catch (error) {
    console.error('Error fetching categories for stock out:', error);
    req.flash('error', 'Failed to load stock out page');
    res.redirect('/dashboard');
  }
};

// @desc    Get products by category (for AJAX)
// @route   GET /stockout/products/:categoryId
// @access  Private
exports.getProductsByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    
    // Find only available products (quantity > 0)
    const products = await Product.find({
      category: categoryId,
      quantity: { $gt: 0 },
      status: 'Available'
    }).select('_id name size color quantity');
    
    res.json(products);
  } catch (error) {
    console.error('Error fetching products by category:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
};

// @desc    Get product details (for AJAX)
// @route   GET /stockout/product-details/:productId
// @access  Private
exports.getProductDetails = async (req, res) => {
  try {
    const { productId } = req.params;
    
    const product = await Product.findById(productId).select('size color price quantity');
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json(product);
  } catch (error) {
    console.error('Error fetching product details:', error);
    res.status(500).json({ error: 'Failed to fetch product details' });
  }
};

// @desc    Process stock out
// @route   POST /stockout
// @access  Private
exports.processStockOut = async (req, res) => {
  try {
    const { productId, quantity, stockOutDate } = req.body;
    
    // Validate stock out date (cannot be future date)
    const stockOutDateObj = new Date(stockOutDate);
    const today = new Date();
    
    // Set both dates to start of day for accurate comparison
    stockOutDateObj.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    
    if (stockOutDateObj > today) {
      req.flash('error', 'Stock out date cannot be a future date');
      return res.redirect('/stockout');
    }
    
    // Find product
    const product = await Product.findById(productId);
    
    if (!product) {
      req.flash('error', 'Product not found');
      return res.redirect('/stockout');
    }
    
    // Check if product has enough quantity
    if (product.quantity < quantity) {
      req.flash('error', `Not enough quantity available. Current stock: ${product.quantity}`);
      return res.redirect('/stockout');
    }
    
    // Update product quantity
    product.quantity -= quantity;
    await product.save(); // This will also update status via pre-save hook
    
    // Create transaction record for stock out
    await Transaction.create({
      product: product._id,
      type: 'Stock Out',
      quantity,
      date: stockOutDate,
      performedBy: req.user._id,
    });
    
    req.flash('success', `Successfully removed ${quantity} units of ${product.name}`);
    res.redirect('/stockout');
  } catch (error) {
    console.error('Error processing stock out:', error);
    req.flash('error', 'Failed to process stock out');
    res.redirect('/stockout');
  }
};