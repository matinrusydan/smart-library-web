export function recentStockTrendMonths(today, count = 6) {
  const [year, month] = today.split("-").map(Number);
  const currentMonth = year * 12 + month - 1;
  return Array.from({ length: count }, (_, index) => {
    const value = currentMonth - (count - 1) + index;
    return `${Math.floor(value / 12).toString().padStart(4, "0")}-${String(value % 12 + 1).padStart(2, "0")}`;
  });
}

export const STOCK_TREND_PERIODS = [3, 6, 12];

export function stockTrendPeriod(value) {
  const months = value == null || value === "" ? 6 : Number(value);
  if (!STOCK_TREND_PERIODS.includes(months)) throw new RangeError("INVALID_PERIOD");
  return months;
}

export function mapStockTrendRows(months, rows) {
  const totals = new Map(months.map((month) => [month, { month, borrowed: 0, returned: 0 }]));
  for (const row of rows) {
    const entry = totals.get(row.month);
    if (!entry) continue;
    if (row.event_type === "borrowed") entry.borrowed = Number(row.quantity);
    if (row.event_type === "returned") entry.returned = Number(row.quantity);
  }
  return months.map((month) => totals.get(month));
}
