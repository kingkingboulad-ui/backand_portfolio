const { z } = require('zod');

const contactSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  email: z.string().email('Invalid email format'),
  subject: z.string().max(500).optional().nullable(),
  message: z.string().min(1, 'Message is required'),
});

module.exports = { contactSchema };
