const express = require('express');
const router = express.Router();
const { getSettings, updateSettings } = require('../controller/settingsController');
const { authenticateAdmin } = require('../middleware/auth');

router.get('/', getSettings);
router.put('/', authenticateAdmin, updateSettings);

module.exports = router;
