const express = require('express');
const router = express.Router();
const authController = require('../controller/authController');
const { authenticateAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { loginSchema } = require('../validations/auth.validation');
const { authLimiter } = require('../middleware/rateLimiter');

router.post('/auth/login', authLimiter, validate(loginSchema), authController.login);
router.get('/auth/profile', authenticateAdmin, authController.getProfile);
router.put('/auth/change-password', authenticateAdmin, authController.changePassword);

module.exports = router;
