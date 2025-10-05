const express = require('express');
const router = express.Router();
const { protect, hasPermission } = require('../middleware/auth');
const { getTransactionHistory } = require('../controllers/historyController');

// @route   GET /history
// @desc    Get transaction history
// @access  Private
router.get('/', protect, hasPermission('history'), getTransactionHistory);

module.exports = router;