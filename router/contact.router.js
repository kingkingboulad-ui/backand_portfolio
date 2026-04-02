const express = require('express');
const router = express.Router();
const contactcontroller = require('../controller/contactController')


router.post('/contact', contactcontroller.savecontact);




module.exports = router;