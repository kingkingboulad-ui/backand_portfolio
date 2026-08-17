const express = require('express');
const router = express.Router();
const viewController = require('../controller/viewsController');

router.get('/stats', viewController.getStats);
router.get('/latest-projects', viewController.getLatestProjects);
router.post('/increment-visits', viewController.incrementSiteVisits);

module.exports = router;
