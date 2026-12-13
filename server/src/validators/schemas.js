const { z } = require('zod');
const { PROVIDERS, CATEGORIES, MONTH_REGEX } = require('../models/constants');

const month = z.string({ error: 'Month is required' })
  .regex(MONTH_REGEX, 'Month must be in YYYY-MM format');

// Shared shape with no defaults, so partial updates don't overwrite fields
const costFields = z.object({
  provider: z.enum(PROVIDERS, { error: `Provider must be one of ${PROVIDERS.join(', ')}` }),
  service: z.string({ error: 'Service is required' }).trim().min(1, 'Service is required').max(60),
  category: z.enum(CATEGORIES, { error: `Category must be one of ${CATEGORIES.join(', ')}` }),
  amount: z.number({ error: 'Amount must be a number' })
    .positive('Amount must be greater than 0').max(10_000_000),
  month,
  notes: z.string().trim().max(300),
});

const createCostSchema = costFields.extend({
  category: costFields.shape.category.default('other'),
  notes: costFields.shape.notes.default(''),
});

const updateCostSchema = costFields
  .partial()
  .strict() // reject unknown fields
  .refine((body) => Object.keys(body).length > 0, { message: 'Send at least one field to update' });

const listCostsQuery = z.object({
  month: month.optional(),
  provider: z.enum(PROVIDERS).optional(),
  category: z.enum(CATEGORIES).optional(),
});

const budgetBody = z.object({
  amount: z.number({ error: 'Amount must be a number' }).min(0, 'Budget cannot be negative'),
});

const monthParam = z.object({ month });

const summaryQuery = z.object({ month: month.optional() });

module.exports = { createCostSchema, updateCostSchema, listCostsQuery, budgetBody, monthParam, summaryQuery };