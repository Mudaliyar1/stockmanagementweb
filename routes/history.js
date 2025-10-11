const express = require('express');
const router = express.Router();
const { protect, hasPermission } = require('../middleware/auth');
const { getTransactionHistory, downloadHistoryExcel } = require('../controllers/historyController');

// @route   GET /history
// @desc    Get transaction history
// @access  Private
router.get('/', protect, hasPermission('history'), getTransactionHistory);

// @route   GET /history/download/excel
// @desc    Download transaction history as Excel
// @access  Private
router.get('/download/excel', protect, hasPermission('history'), downloadHistoryExcel);

module.exports = router;