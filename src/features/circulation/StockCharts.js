import { useRef, useState } from "react";
import { Panel } from "@/components/ui/Panel";

const number = (value) => new Intl.NumberFormat("id-ID").format(value);
const monthParts = (month) => {
  const [year, index] = month.split("-").map(Number);
  const date = new Date(Date.UTC(year, index - 1, 1));
  return {
    month: new Intl.DateTimeFormat("id-ID", { month: "short", timeZone: "UTC" }).format(date),
    year: String(year),
    full: new Intl.DateTimeFormat("id-ID", { month: "short", year: "numeric", timeZone: "UTC" }).format(date),
  };
};
const percentOf = (value, total) => total > 0 ? Math.round((value / total) * 100) : 0;

function niceStep(raw) {
  const power = 10 ** Math.floor(Math.log10(Math.max(raw, 1)));
  const scaled = raw / power;
  return (scaled <= 1 ? 1 : scaled <= 2 ? 2 : scaled <= 5 ? 5 : 10) * power;
}

export function StockCharts({ summary, stockTrend }) {
  const total = Math.max(0, Number(summary.totalCopies) || 0);
  const available = Math.max(0, Number(summary.availableCopies) || 0);
  const damaged = Math.max(0, Number(summary.damagedCopies) || 0);
  const lost = Math.max(0, Number(summary.lostCopies) || 0);
  const borrowed = Math.max(0, total - available - damaged - lost);
  const segments = [
    { key: "available", label: "Tersedia", value: available, stroke: "var(--color-primary)", dot: "bg-primary" },
    { key: "borrowed", label: "Dipinjam", value: borrowed, stroke: "var(--color-warning)", dot: "bg-(--color-warning)" },
    { key: "damaged", label: "Rusak", value: damaged, stroke: "var(--color-info)", dot: "bg-info" },
    { key: "lost", label: "Hilang", value: lost, stroke: "var(--color-danger)", dot: "bg-danger" },
  ];
  const ringWidth = 21, ringRadius = 45, circumference = 2 * Math.PI * ringRadius;
  const arcs = segments.reduce((list, item) => {
    if (!total || item.value <= 0) return list;
    const length = (item.value / total) * circumference;
    const previous = list.length ? list[list.length - 1] : null;
    const start = previous ? previous.start + previous.length : 0;
    return [...list, { ...item, length, start }];
  }, []);

  const [months, setMonths] = useState(6);
  const [trend, setTrend] = useState(stockTrend);
  const [busy, setBusy] = useState(false);
  const [trendError, setTrendError] = useState("");
  const requestId = useRef(0);

  async function changeMonths(next) {
    if (next === months) return;
    setMonths(next);
    const current = ++requestId.current;
    if (next === 6 && Array.isArray(stockTrend) && stockTrend.length === 6) {
      setTrend(stockTrend); setTrendError(""); setBusy(false);
      return;
    }
    setBusy(true); setTrendError("");
    try {
      const response = await fetch(`/api/circulation/trend?months=${next}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Tren tidak dapat dimuat.");
      if (current === requestId.current) setTrend(data.trend);
    } catch (error) {
      if (current === requestId.current) setTrendError(error.message);
    } finally {
      if (current === requestId.current) setBusy(false);
    }
  }

  return <section aria-label="Grafik stok buku" className="mt-3 grid grid-cols-1 items-stretch gap-3 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
    <Panel title="Komposisi Stok Buku" className="flex h-full flex-col">
      {summary.totalCopies == null || summary.availableCopies == null ? <ChartMessage>Ringkasan stok belum tersedia.</ChartMessage> : <>
        <div className="@container flex flex-1 flex-col items-center justify-center gap-5 px-6 py-5 sm:flex-row sm:items-center sm:justify-evenly sm:gap-7 sm:px-9 sm:py-4">
          <div className="relative size-40 shrink-0 sm:size-44 @min-[32rem]:size-48 @min-[38rem]:size-52" role="img" aria-label={segments.map((item) => `${number(item.value)} ${item.label.toLowerCase()}`).join(", ")}>
            <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden="true">
              {total === 0 && <circle cx="60" cy="60" r={ringRadius} fill="none" stroke="var(--color-border)" strokeWidth={ringWidth} />}
              {total > 0 && arcs.map((item) => <circle key={item.key} cx="60" cy="60" r={ringRadius} fill="none" stroke={item.stroke} strokeWidth={ringWidth} strokeDasharray={`${item.length} ${circumference}`} strokeDashoffset={-item.start} strokeLinecap="butt" />)}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center"><span className={`max-w-full px-1 font-display font-bold leading-none tracking-tight tabular-nums ${total >= 1000000 ? "text-base" : total >= 100000 ? "text-xl" : "text-2xl"}`}>{number(total)}</span><span className="mt-1 text-[11px] leading-none text-muted">Eksemplar</span></div>
          </div>
          <ul className="flex w-full max-w-56 min-w-0 flex-col justify-center gap-2.5 text-sm @min-[21.5rem]:w-auto @min-[21.5rem]:min-w-[8.5rem] @min-[21.5rem]:max-w-none" aria-label="Rincian komposisi stok">
            {segments.map((item) => {
              const percent = percentOf(item.value, total);
              return <li key={item.key} className="flex min-w-0 items-center justify-center gap-2.5 @min-[21.5rem]:grid @min-[21.5rem]:grid-cols-[0.625rem_minmax(0,1fr)_2.5rem] @min-[21.5rem]:gap-x-3">
                <span className={`size-2.5 shrink-0 justify-self-center rounded-full ${item.dot}`} aria-hidden="true"/>
                <span className="min-w-0 truncate text-muted @min-[21.5rem]:text-center">{item.label}</span>
                {percent > 0 && <strong className="shrink-0 tabular-nums @min-[21.5rem]:text-right">{percent}%</strong>}
                <span className="sr-only">{number(item.value)} eksemplar</span>
              </li>;
            })}
          </ul>
        </div>
        <p className="px-6 text-xs leading-relaxed text-muted sm:px-9">Jumlah mengikuti hasil pencarian dan status stok saat ini.</p>
      </>}
    </Panel>
    <Panel title="Tren Pergerakan Stok" className="flex h-full min-w-0 flex-col" action={
      <select aria-label="Periode tren" value={months} disabled={busy} onChange={(event) => changeMonths(Number(event.target.value))} className="rounded-md border border-border bg-surface px-2 py-1 text-xs font-medium text-text disabled:opacity-60">
        <option value={3}>3 Bulan Terakhir</option>
        <option value={6}>6 Bulan Terakhir</option>
        <option value={12}>12 Bulan Terakhir</option>
      </select>
    }>
      <div className="flex-1 px-2 sm:px-3">
        {trendError && <p role="alert" className="mb-2 text-xs text-danger">{trendError}</p>}
        {!Array.isArray(trend) || !trend.length ? <ChartMessage>Tren bulanan tidak dapat dimuat.</ChartMessage> : <MonthlyTrend trend={trend} busy={busy} />}
      </div>
    </Panel>
  </section>;
}

function ChartMessage({ children }) {
  return <div className="grid min-h-28 place-items-center px-4 text-center text-sm text-muted">{children}</div>;
}

function MonthlyTrend({ trend, busy }) {
  const width = 560, height = 208, left = 8, right = 8, top = 8, bottom = 8;
  const plotHeight = "h-[140px] xl:h-[176px]";
  const dataMax = Math.max(0, ...trend.flatMap((item) => [item.borrowed, item.returned]));
  const step = dataMax <= 10 ? 2 : niceStep(dataMax / 5);
  const axisMax = dataMax <= 10 ? 10 : Math.ceil(dataMax / step) * step;
  const ticks = Array.from({ length: axisMax / step + 1 }, (_, index) => index * step);
  const point = (value, index) => `${width * (index + 0.5) / trend.length},${top + (height - top - bottom) * (1 - value / axisMax)}`;
  const borrowedPoints = trend.map((item, index) => point(item.borrowed, index)).join(" ");
  const returnedPoints = trend.map((item, index) => point(item.returned, index)).join(" ");
  const yPosition = (value) => `${((top + (height - top - bottom) * (1 - value / axisMax)) / height) * 100}%`;

  return <>
    <div className="mb-2 flex flex-wrap gap-x-5 gap-y-2 text-xs" aria-label="Legenda tren bulanan">
      <span className="flex items-center gap-2"><i className="h-0.5 w-4 rounded bg-primary" aria-hidden="true"/>Dipinjam</span>
      <span className="flex items-center gap-2"><i className="h-0.5 w-4 rounded bg-success" aria-hidden="true"/>Dikembalikan</span>
    </div>
    <div className={`flex items-start gap-2 ${busy ? "opacity-60" : ""}`} aria-busy={busy} role="img" aria-label="Grafik bulanan peminjaman dan pengembalian eksemplar">
      <div className={`relative ${plotHeight} w-max min-w-10 shrink-0 text-right text-[12px] leading-none tabular-nums text-muted`} aria-hidden="true">
        <span className="invisible block whitespace-nowrap">{number(axisMax)}</span>
        {ticks.map((tick) => <span key={tick} className="absolute right-0 -translate-y-1/2 whitespace-nowrap" style={{ top: yPosition(tick) }}>{number(tick)}</span>)}
      </div>
      <div className="@container min-w-0 flex-1 overflow-hidden">
        <div className={`relative ${plotHeight}`}>
          <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="block h-full w-full overflow-visible" aria-hidden="true">
            {ticks.map((tick) => { const y = top + (height - top - bottom) * (1 - tick / axisMax); return <line key={tick} x1={left} x2={width - right} y1={y} y2={y} stroke="var(--color-border)" strokeDasharray="3 5" vectorEffect="non-scaling-stroke"/>; })}
            <polyline points={borrowedPoints} fill="none" stroke="var(--color-primary)" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
            <polyline points={returnedPoints} fill="none" stroke="var(--color-success)" strokeWidth="3" strokeDasharray="6 4" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
          </svg>
          {trend.map((item, index) => <span key={item.month} aria-hidden="true">
            <span className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary" style={{ left: `${(index + 0.5) / trend.length * 100}%`, top: yPosition(item.borrowed) }}/>
            <span className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-success" style={{ left: `${(index + 0.5) / trend.length * 100}%`, top: yPosition(item.returned) }}/>
          </span>)}
        </div>
        <div className="mt-1 grid text-center text-[12px] leading-tight text-muted" style={{ gridTemplateColumns: `repeat(${trend.length}, minmax(0, 1fr))` }} aria-hidden="true">
          {trend.map((item) => { const parts = monthParts(item.month); return <span key={item.month} className="min-w-0"><span className="block @min-[22rem]:mr-1 @min-[22rem]:inline">{parts.month}</span><span className="block @min-[22rem]:inline">{parts.year}</span></span>; })}
        </div>
      </div>
    </div>
    <ul className="sr-only" aria-label="Nilai tren bulanan">{trend.map((item) => <li key={item.month}>{monthParts(item.month).full}: Dipinjam {number(item.borrowed)} eksemplar; Dikembalikan {number(item.returned)} eksemplar.</li>)}</ul>
    <p className="mt-2 text-xs leading-relaxed text-muted">Jumlah eksemplar yang dipinjam dan dikembalikan per bulan · seluruh koleksi, tidak mengikuti pencarian.</p>
  </>;
}
