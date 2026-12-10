import test from "node:test";
import assert from "node:assert/strict";
import { circulationQueryInput } from "../src/server/circulation-query-validation.js";
import { InputError } from "../src/server/validation.js";
import { mapStockTrendRows, recentStockTrendMonths, stockTrendPeriod, STOCK_TREND_PERIODS } from "../src/server/stock-trend.js";

test("circulation query accepts bounded pagination and filters", () => {
  assert.deepEqual(circulationQueryInput({ kind: "returns", q: "  Siswa ", page: "2", pageSize: "25", status: "overdue", from: "2026-01-01", to: "2026-01-31" }), {
    kind: "returns", query: "Siswa", page: 2, pageSize: 25, offset: 25, status: "overdue", from: "2026-01-01", to: "2026-01-31",
  });
});

test("circulation query rejects invalid kind, status, page size and dates", () => {
  for (const input of [
    { kind: "unknown" },
    { kind: "fines", status: "partial" },
    { kind: "stock", pageSize: "500" },
    { kind: "borrowings", from: "2026-02-30" },
    { kind: "return-report", from: "2026-02-02", to: "2026-02-01" },
  ]) assert.throws(() => circulationQueryInput(input), InputError);
});

test("stock trend produces six ascending Jakarta month keys across year rollover", () => {
  assert.deepEqual(recentStockTrendMonths("2026-02-01"), ["2025-09", "2025-10", "2025-11", "2025-12", "2026-01", "2026-02"]);
});

test("stock trend fills empty months with zero and maps borrow/return aggregates separately", () => {
  const months = recentStockTrendMonths("2026-02-01");
  assert.deepEqual(mapStockTrendRows(months, [
    { month: "2025-12", event_type: "borrowed", quantity: "7" },
    { month: "2026-01", event_type: "returned", quantity: "3" },
    { month: "2026-01", event_type: "borrowed", quantity: "2" },
    { month: "2026-03", event_type: "borrowed", quantity: "99" },
  ]), [
    { month: "2025-09", borrowed: 0, returned: 0 },
    { month: "2025-10", borrowed: 0, returned: 0 },
    { month: "2025-11", borrowed: 0, returned: 0 },
    { month: "2025-12", borrowed: 7, returned: 0 },
    { month: "2026-01", borrowed: 2, returned: 3 },
    { month: "2026-02", borrowed: 0, returned: 0 },
  ]);
});

test("stock trend period accepts only the supported three, six and twelve month windows", () => {
  assert.deepEqual(STOCK_TREND_PERIODS, [3, 6, 12]);
  assert.equal(stockTrendPeriod(null), 6);
  assert.equal(stockTrendPeriod("3"), 3);
  assert.equal(stockTrendPeriod(12), 12);
  assert.throws(() => stockTrendPeriod(5), RangeError);
  assert.throws(() => stockTrendPeriod("0"), RangeError);
  assert.deepEqual(recentStockTrendMonths("2026-01-15", 3), ["2025-11", "2025-12", "2026-01"]);
  assert.equal(recentStockTrendMonths("2026-01-15", 12).length, 12);
});