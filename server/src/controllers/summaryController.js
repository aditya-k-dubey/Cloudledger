const CostEntry = require('../models/CostEntry');
const Budget = require('../models/Budget');
const { currentMonth, previousMonths, round2 } = require('../utils/months');

const WARNING_PERCENT = 80; // warn when 80% of the budget is used

// Sum `amount` per value of `field` for one month, biggest first
function totalsBy(field, month) {
  return CostEntry.aggregate([
    { $match: { month } },
    { $group: { _id: `$${field}`, total: { $sum: '$amount' } } },
    { $sort: { total: -1 } },
  ]);
}

function budgetStatus(total, budgetAmount) {
  if (budgetAmount == null) return 'no_budget';
  if (total > budgetAmount) return 'over';
  if (budgetAmount > 0 && (total / budgetAmount) * 100 >= WARNING_PERCENT) return 'warning';
  return 'ok';
}

// GET /api/summary?month=YYYY-MM (defaults to the current month)
async function getSummary(req, res) {
  const month = req.validated.month ?? currentMonth();
  const trendMonths = previousMonths(month, 6);

  // Run the 4 queries in parallel
  const [byProvider, byCategory, budget, trendRows] = await Promise.all([
    totalsBy('provider', month),
    totalsBy('category', month),
    Budget.findOne({ month }).lean(),
    CostEntry.aggregate([
      { $match: { month: { $in: trendMonths } } },
      { $group: { _id: '$month', total: { $sum: '$amount' } } },
    ]),
  ]);

  const total = round2(byProvider.reduce((sum, row) => sum + row.total, 0));
  const budgetAmount = budget ? budget.amount : null;

  res.json({
    data: {
      month,
      total,
      budget: budgetAmount,
      remaining: budgetAmount == null ? null : round2(budgetAmount - total),
      percentUsed: budgetAmount ? Math.round((total / budgetAmount) * 100) : null,
      status: budgetStatus(total, budgetAmount),
      byProvider: byProvider.map((r) => ({ provider: r._id, total: round2(r.total) })),
      byCategory: byCategory.map((r) => ({ category: r._id, total: round2(r.total) })),
      // Every month appears, with 0 when there was no spend
      trend: trendMonths.map((m) => ({
        month: m,
        total: round2(trendRows.find((r) => r._id === m)?.total ?? 0),
      })),
    },
  });
}

module.exports = { getSummary };