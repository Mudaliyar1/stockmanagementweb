const express = require('express');
const router = express.Router();
const { protect, hasPermission } = require('../middleware/auth');
const { getInventory } = require('../controllers/inventoryController');

// Get inventory
router.get('/', protect, hasPermission('inventory'), getInventory);

module.exports = router;