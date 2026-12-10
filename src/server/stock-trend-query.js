import "server-only";
import { db } from "@/lib/db";
import { requireUser } from "@/server/auth";
import { jakartaToday } from "./validation-circulation.js";
import { mapStockTrendRows, recentStockTrendMonths } from "./stock-trend.js";

export { stockTrendPeriod, STOCK_TREND_PERIODS } from "./stock-trend.js";

export async function getStockTrend(months = 6) {
  await requireUser(["superadmin", "petugas"]);
  const today = jakartaToday();
  const keys = recentStockTrendMonths(today, months);
  const firstMonth = `${keys[0]}-01`;
  try {
    const { rows } = await db.raw(`
      select event_month as month, event_type, sum(quantity)::bigint as quantity
      from (
        select to_char(br.borrowed_at, 'YYYY-MM') as event_month, 'borrowed' as event_type, bi.quantity
        from borrowings br join borrowing_items bi on bi.borrowing_id = br.id
        where br.borrowed_at >= ?::date and br.borrowed_at <= ?::date
        union all
        select to_char(br.returned_at, 'YYYY-MM') as event_month, 'returned' as event_type, bi.quantity
        from borrowings br join borrowing_items bi on bi.borrowing_id = br.id
        where br.returned_at is not null and br.returned_at >= ?::date and br.returned_at <= ?::date
      ) events
      group by event_month, event_type
    `, [firstMonth, today, firstMonth, today]);
    return mapStockTrendRows(keys, rows);
  } catch {
    console.error("Monitoring Stok: gagal memuat tren bulanan.");
    return null;
  }
}
