const Transaction = require('../models/Transaction');
const Product = require('../models/Product');
const Category = require('../models/Category');

// @desc    Get transaction history
// @route   GET /history
// @access  Private
exports.getTransactionHistory = async (req, res) => {
  try {
    // Get filter parameters
    const { startDate, endDate, type, product, category } = req.query;
    
    // Build filter object
    const filter = {};
    
    // Date range filter
    if (startDate && endDate) {
      filter.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    } else if (startDate) {
      filter.date = { $gte: new Date(startDate) };
    } else if (endDate) {
      filter.date = { $lte: new Date(endDate) };
    }
    
    // Transaction type filter
    if (type && ['Stock In', 'Stock Out'].includes(type)) {
      filter.type = type;
    }
    
    // Product filter
    if (product) {
      filter.product = product;
    }
    
    // Category filter (need to find products in this category first)
    if (category) {
      const productsInCategory = await Product.find({ category }).select('_id');
      const productIds = productsInCategory.map(p => p._id);
      filter.product = { $in: productIds };
    }
    
    // Get transactions with filters
    const transactions = await Transaction.find(filter)
      .populate({
        path: 'product',
        select: 'name size color price',
        populate: {
          path: 'category',
          select: 'name'
        }
      })
      .populate('performedBy', 'name')
      .sort({ date: -1, createdAt: -1 });
    
    // Get all products and categories for filter dropdowns
    const products = await Product.find().select('name').sort({ name: 1 });
    const categories = await Category.find().select('name').sort({ name: 1 });
    
    res.render('history/index', {
      title: 'Transaction History',
      transactions,
      products,
      categories,
      filters: { startDate, endDate, type, product, category }
    });
  } catch (error) {
    console.error('Error fetching transaction history:', error);
    req.flash('error', 'Failed to fetch transaction history');
    res.redirect('/dashboard');
  }
};