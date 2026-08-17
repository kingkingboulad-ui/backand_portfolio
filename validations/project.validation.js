const { z } = require('zod');

const createProjectSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  category: z.string().max(255).optional().nullable(),
  live_demo_url: z.string().url('Invalid URL').optional().nullable(),
  github_url: z.string().url('Invalid URL').optional().nullable(),
  description: z.string().optional().nullable(),
});

module.exports = { createProjectSchema };
