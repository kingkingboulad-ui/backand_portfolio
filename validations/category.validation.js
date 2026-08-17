const { z } = require('zod');

const categorySchema = z.object({
  name: z.string().min(1, 'Category name is required').max(255),
  description: z.string().optional().nullable(),
});

module.exports = { categorySchema };
