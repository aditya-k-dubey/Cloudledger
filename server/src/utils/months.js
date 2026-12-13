// "2026-12" for the current month (UTC)
function currentMonth(date = new Date()) {
  return date.toISOString().slice(0, 7);
}

// The `count` months ending at `month`, oldest first.
// previousMonths('2026-02', 3) -> ['2025-12', '2026-01', '2026-02']
function previousMonths(month, count = 6) {
  const [year, mon] = month.split('-').map(Number);
  return Array.from({ length: count }, (_, i) => {
    // Date.UTC handles negative months by rolling back the year
    const d = new Date(Date.UTC(year, mon - 1 - (count - 1 - i), 1));
    return d.toISOString().slice(0, 7);
  });
}

// Avoid floating point noise like 0.1 + 0.2 = 0.30000000000000004
const round2 = (n) => Math.round(n * 100) / 100;

module.exports = { currentMonth, previousMonths, round2 };