import { NextResponse } from "next/server";
import { getStockTrend, stockTrendPeriod } from "@/server/stock-trend-query";

export async function GET(request) {
  let months;
  try { months = stockTrendPeriod(new URL(request.url).searchParams.get("months")); }
  catch { return NextResponse.json({ error: "Periode tren tidak valid" }, { status: 400 }); }
  try {
    const trend = await getStockTrend(months);
    if (!trend) return NextResponse.json({ error: "Tren tidak dapat dimuat" }, { status: 503 });
    return NextResponse.json({ months, trend }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error.message === "UNAUTHENTICATED") return NextResponse.json({ error: "Sesi tidak valid" }, { status: 401 });
    if (error.message === "FORBIDDEN") return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
    return NextResponse.json({ error: "Gagal memuat tren" }, { status: 500 });
  }
}
