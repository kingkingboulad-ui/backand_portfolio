const express = require('express');
const router = express.Router();
const categoriescontroller = require('../controller/categorycontroller')


router.post('/categories',categoriescontroller.svaecategory);
  router.get('/categories', categoriescontroller.getcategory)

module.exports = router;