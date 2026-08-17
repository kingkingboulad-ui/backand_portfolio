const express = require('express');
const router = express.Router();
const categoryController = require('../controller/categoryController');
const { authenticateAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { categorySchema } = require('../validations/category.validation');

router.get('/categories', categoryController.getCategories);
router.post('/categories', authenticateAdmin, validate(categorySchema), categoryController.saveCategory);
router.put('/categories/:id', authenticateAdmin, validate(categorySchema), categoryController.updateCategory);
router.delete('/categories/:id', authenticateAdmin, categoryController.deleteCategory);

module.exports = router;
