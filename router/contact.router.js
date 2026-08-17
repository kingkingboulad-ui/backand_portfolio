const express = require('express');
const router = express.Router();
const contactController = require('../controller/contactController');
const { authenticateAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { contactSchema } = require('../validations/contact.validation');
const { contactLimiter } = require('../middleware/rateLimiter');

router.post('/contact', contactLimiter, validate(contactSchema), contactController.savecontact);
router.get('/contacts', authenticateAdmin, contactController.getContacts);
router.patch('/contacts/:id/status', authenticateAdmin, contactController.updateContactStatus);
router.delete('/contacts/:id', authenticateAdmin, contactController.deleteContact);

module.exports = router;
