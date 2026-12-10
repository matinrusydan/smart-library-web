import { connection } from "next/server";
import { listCirculation } from "@/server/circulation-queries";
import { getStockTrend } from "@/server/stock-trend-query";
import CirculationPage from "@/features/circulation/CirculationPage";

export default async function Page() {
  await connection();
  const [initialData, stockTrend] = await Promise.all([
    listCirculation({ kind: "stock", page: 1, pageSize: 10 }),
    getStockTrend(),
  ]);
  return <CirculationPage kind="stock" initialData={initialData} stockTrend={stockTrend} />;
}
