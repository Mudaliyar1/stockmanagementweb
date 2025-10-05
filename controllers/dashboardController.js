const Category = require('../models/Category');
const Product = require('../models/Product');
const Transaction = require('../models/Transaction');
const StyleSettings = require('../models/StyleSettings');

// @desc    Get dashboard page
// @route   GET /dashboard
// @access  Private
exports.getDashboard = async (req, res) => {
  try {
    // Load style settings
    const settings = await StyleSettings.getSettings();
    
    res.render('dashboard', {
      title: 'Dashboard',
      settings: settings
    });
  } catch (error) {
    console.error('Error loading dashboard:', error);
    req.flash('error', 'Failed to load dashboard');
    res.redirect('/');
  }
};

// @desc    Get dashboard counts for API
// @route   GET /api/dashboard/counts
// @access  Private
exports.getDashboardCounts = async (req, res) => {
  try {
    // Get counts
    const categoryCount = await Category.countDocuments();
    const totalProducts = await Product.countDocuments();
    const availableProducts = await Product.countDocuments({ status: 'Available' });
    const outOfStockProducts = await Product.countDocuments({ status: 'Out of Stock' });

    res.json({
      categoryCount,
      totalProducts,
      availableProducts,
      outOfStockProducts
    });
  } catch (error) {
    console.error('Error fetching dashboard counts:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard counts' });
  }
};

// @desc    Get recent transactions for API
// @route   GET /api/dashboard/transactions
// @access  Private
exports.getRecentTransactions = async (req, res) => {
  try {
    // Get 10 most recent transactions
    const transactions = await Transaction.find()
      .populate({
        path: 'product',
        select: 'name'
      })
      .populate('performedBy', 'name')
      .sort({ date: -1, createdAt: -1 })
      .limit(10);

    res.json(transactions);
  } catch (error) {
    console.error('Error fetching recent transactions:', error);
    res.status(500).json({ error: 'Failed to fetch recent transactions' });
  }
};

// @desc    Get low stock products for API
// @route   GET /api/dashboard/low-stock
// @access  Private
exports.getLowStockProducts = async (req, res) => {
  try {
    // Get products with low stock (less than 10 items)
    const lowStockProducts = await Product.find({
      status: 'Available',
      quantity: { $gt: 0, $lt: 10 }
    })
      .populate('category', 'name')
      .sort({ quantity: 1 })
      .limit(10);

    res.json(lowStockProducts);
  } catch (error) {
    console.error('Error fetching low stock products:', error);
    res.status(500).json({ error: 'Failed to fetch low stock products' });
  }
};