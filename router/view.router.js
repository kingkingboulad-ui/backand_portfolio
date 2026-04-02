const express = require('express');
const router = express.Router();
const viewcontroller = require('../controller/viewscontrollers');


router.get('/stats', viewcontroller.getStats);
router.get('/latest-projects', viewcontroller.getLatestProjects);

router.post('/increment-visits', viewcontroller.incrementSiteVisits);

module.exports = router;