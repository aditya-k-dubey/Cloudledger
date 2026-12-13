const Budget = require('../models/Budget');
const ApiError = require('../utils/ApiError');

// GET /api/budgets
async function listBudgets(req, res) {
  const budgets = await Budget.find().sort({ month: -1 }).lean();
  res.json({ data: budgets });
}

// PUT /api/budgets/:month  -> create the month's budget, or replace it
async function setBudget(req, res) {
  const { month } = req.params; // already checked by validate(monthParam, 'params')
  const budget = await Budget.findOneAndUpdate(
    { month },
    { amount: req.validated.amount },
    { upsert: true, returnDocument: 'after', runValidators: true }
  );
  res.json({ data: budget });
}

// DELETE /api/budgets/:month
async function deleteBudget(req, res) {
  const budget = await Budget.findOneAndDelete({ month: req.params.month });
  if (!budget) throw ApiError.notFound(`No budget set for ${req.params.month}`);
  res.status(204).end();
}

module.exports = { listBudgets, setBudget, deleteBudget };