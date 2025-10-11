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

    // Fetch statistics
    const totalProducts = await Product.countDocuments();
    const totalCategories = await Category.countDocuments();
    const totalTransactions = await Transaction.countDocuments();

    const inventoryValueResult = await Product.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: { $multiply: ["$price", "$quantity"] } }
        }
      }
    ]);
    const inventoryValue = inventoryValueResult.length > 0 ? inventoryValueResult[0].total : 0;

    const productsByCategory = await Product.aggregate([
      {
        $group: {
          _id: "$category",
          totalValue: { $sum: { $multiply: ["$price", "$quantity"] } },
          count: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: "categories",
          localField: "_id",
          foreignField: "_id",
          as: "categoryDetails"
        }
      },
      {
        $unwind: "$categoryDetails"
      },
      {
        $project: {
          _id: 0,
          categoryName: "$categoryDetails.name",
          totalValue: 1,
          count: 1
        }
      }
    ]);

    const statistics = {
      totalProducts,
      totalCategories,
      totalTransactions,
      inventoryValue,
      productsByCategory
    };

    res.render('dashboard', {
      title: 'Dashboard',
      settings: settings,
      statistics: statistics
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
      .select('name quantity price category') // Include price and category
      .sort({ quantity: 1 })
      .limit(10);

    res.json(lowStockProducts);
  } catch (error) {
    console.error('Error fetching low stock products:', error);
    res.status(500).json({ error: 'Failed to fetch low stock products' });
  }
};