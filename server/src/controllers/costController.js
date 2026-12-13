const CostEntry = require('../models/CostEntry');
const ApiError = require('../utils/ApiError');

// GET /api/costs?month=&provider=&category=
async function listCosts(req, res) {
  const filter = {};
  const { month, provider, category } = req.validated;
  if (month) filter.month = month;
  if (provider) filter.provider = provider;
  if (category) filter.category = category;

  const costs = await CostEntry.find(filter).sort({ month: -1, amount: -1 }).lean();
  res.json({ data: costs });
}

// GET /api/costs/:id
async function getCost(req, res) {
  const cost = await CostEntry.findById(req.params.id);
  if (!cost) throw ApiError.notFound('Cost entry not found');
  res.json({ data: cost });
}

// POST /api/costs
async function createCost(req, res) {
  const cost = await CostEntry.create(req.validated);
  res.status(201).json({ data: cost });
}

// PATCH /api/costs/:id
async function updateCost(req, res) {
  const cost = await CostEntry.findByIdAndUpdate(req.params.id, req.validated, {
    returnDocument: 'after', // return the updated document, not the old one
    runValidators: true, // apply the schema rules to updates too
  });
  if (!cost) throw ApiError.notFound('Cost entry not found');
  res.json({ data: cost });
}

// DELETE /api/costs/:id
async function deleteCost(req, res) {
  const cost = await CostEntry.findByIdAndDelete(req.params.id);
  if (!cost) throw ApiError.notFound('Cost entry not found');
  res.status(204).end();
}

module.exports = { listCosts, getCost, createCost, updateCost, deleteCost };