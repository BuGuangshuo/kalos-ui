import { useId, useMemo, useState } from "react";
import { KalosLoading, KalosSkeleton } from "@/registry/kalos/kalos-skeleton";
import { AccessiblePlot } from "../dashboard-01/overview/accessible-plot";
import { ChartLegendKey } from "../dashboard-01/overview/chart-controls";
import { Bar } from "../dashboard-01/overview/bklit/bar";
import { BarChart } from "../dashboard-01/overview/bklit/bar-chart";
import { BarXAxis } from "../dashboard-01/overview/bklit/bar-x-axis";
import { useChartStable } from "../dashboard-01/overview/bklit/chart-context";
import { ChartStatFlow } from "../dashboard-01/overview/bklit/chart-stat-flow";
import { Grid } from "../dashboard-01/overview/bklit/grid";
import { Legend } from "../dashboard-01/overview/bklit/legend/legend";
import { useLegend, useLegendItem } from "../dashboard-01/overview/bklit/legend/legend-context";
import { ChartTooltip } from "../dashboard-01/overview/bklit/tooltip/chart-tooltip";
import { TooltipContent } from "../dashboard-01/overview/bklit/tooltip/tooltip-content";
import { YAxis } from "../dashboard-01/overview/bklit/y-axis";
import { niceYDomain, resolveBarValueDomain } from "../dashboard-01/overview/bklit/y-domain-utils";
import type { DashboardRange } from "./metrics";
import { PieCenter } from "./pie/pie-center";
import { PieChart } from "./pie/pie-chart";
import { PieSlice } from "./pie/pie-slice";
import "./sales-analysis.css";

const sales = {
  7: {
    orders: [75, 92, 83, 106, 95, 114, 119],
    revenue: [36637, 59775],
    checkout: [1920, 1236, 790],
  },
  30: {
    orders: [387, 436, 502, 486, 539, 590],
    revenue: [169975, 244597],
    checkout: [8320, 5390, 3410],
  },
  90: {
    orders: [1176, 1340, 1430, 1492, 1605, 1778],
    revenue: [485049, 758666],
    checkout: [24680, 15740, 10216],
  },
} as const;

const products = [
  { label: "年度套餐", sales: { 7: 38400, 30: 165120, 90: 495360 } },
  { label: "团队席位", sales: { 7: 24150, 30: 103845, 90: 311535 } },
  { label: "月度套餐", sales: { 7: 18920, 30: 81356, 90: 244068 } },
  { label: "增值服务", sales: { 7: 9640, 30: 41452, 90: 124356 } },
] as const;

const customers = ["新客户", "老客户"] as const;
const stages = ["加入购物车", "前往结账", "提交订单", "支付成功"] as const;
const number = new Intl.NumberFormat("zh-CN");
const percent = new Intl.NumberFormat("zh-CN", { style: "percent", maximumFractionDigits: 1 });
const date = new Intl.DateTimeFormat("zh-CN", { timeZone: "UTC", month: "short", day: "numeric" });
const day = 86_400_000;
const periodEnd = Date.UTC(2025, 2, 9);

function orderBucket(range: DashboardRange, index: number) {
  const length = range / sales[range].orders.length;
  const start = periodEnd - (range - 1 - index * length) * day;
  const end = start + (length - 1) * day;
  return { start: date.format(start), end: date.format(end), label: length === 1 ? date.format(start) : `${date.format(start)}–${date.format(end)}` };
}

function SalesCard({ title, loading, children, className = "" }: {
  className?: string;
  title: string;
  loading: boolean;
  children: React.ReactNode;
}) {
  const heading = useId();
  return (
    <section className={`d02-metric-card d02-sales-card ${className}`.trimEnd()} aria-labelledby={heading}>
      <h2 id={heading} className="d02-metric-label">{title}</h2>
      {loading ? (
        <KalosLoading label={`正在加载${title}`} className="d02-sales-loading">
          <KalosSkeleton width={88} height={24} />
          <KalosSkeleton width="100%" height={128} radius={6} />
          <KalosSkeleton width="54%" height={10} />
        </KalosLoading>
      ) : children}
    </section>
  );
}

const barColor = "var(--chart-1)";
const orderBarWidth = (plotWidth: number) => Math.min(38, plotWidth * 0.07);

function OrderTrend({ range, total }: { range: DashboardRange; total: number }) {
  const maxValue = Math.max(...sales[range].orders);
  const [, axisTop] = niceYDomain(resolveBarValueDomain({ minValue: 0, maxValue }));
  const ticks = [0, axisTop / 2, axisTop];
  const rows = sales[range].orders.map((orders, index) => {
    const bucket = orderBucket(range, index);
    return { name: bucket.start, period: bucket.label, orders };
  });

  return (
    <>
      <p className="d02-sales-value">{number.format(total)}<small>笔</small></p>
      <div className="d02-sales-plot">
        <AccessiblePlot label="订单量趋势柱状图" values={rows.map(row => `${row.period}，${number.format(row.orders)} 笔`)}>
          <BarChart data={rows} barWidth={orderBarWidth} className="size-full" aspectRatio="auto" margin={{ top: 16, right: 8, bottom: 36, left: 37 }}>
            <Grid horizontal rowTickValues={ticks} fadeHorizontal={false} strokeDasharray="none" />
            <YAxis tickValues={ticks} formatValue={value => number.format(value)} />
            <BarXAxis maxLabels={{ base: 3, sm: 7 }} />
            <Bar dataKey="orders" fill={barColor} lineCap={4} />
            <ChartTooltip content={({ point }) => (
              <TooltipContent title={String(point.period)} rows={[{ label: "订单量", color: barColor, value: number.format(Number(point.orders)) + " 笔" }]} />
            )} />
          </BarChart>
        </AccessiblePlot>
      </div>
    </>
  );
}

function CustomerLegendItem({ selected, onSelect }: { selected: number; onSelect: (index: number) => void }) {
  const { item, index, percentage } = useLegendItem();
  const { setHoveredIndex } = useLegend();
  const amount = "$" + number.format(item.value);
  return (
    <button type="button" aria-pressed={selected === index}
      aria-label={`${item.label}，收入 ${amount}，占比 ${percent.format(percentage / 100)}`}
      onPointerEnter={() => setHoveredIndex(index)} onPointerLeave={() => setHoveredIndex(null)}
      onFocus={() => setHoveredIndex(index)} onBlur={() => setHoveredIndex(null)} onClick={() => onSelect(index)}>
      <ChartLegendKey label={item.label} color={item.color} /><strong>{amount}</strong>
    </button>
  );
}

function CustomerRevenue({ range }: { range: DashboardRange }) {
  const amounts = sales[range].revenue;
  const total = amounts[0] + amounts[1];
  const items = useMemo(() => customers.map((label, i) => ({
    label, value: amounts[i], maxValue: total, color: `var(--chart-${i + 1})`,
  })), [amounts, total]);
  const [selected, setSelected] = useState(1);
  const [hovered, setHovered] = useState<number | null>(null);
  const activeItem = items[hovered ?? selected];
  return (
    <div className="d02-customers">
      <figure role="img" aria-label={items.map(item => `${item.label} ${percent.format(item.value / total)}`).join("，")}
        className="d02-customer-ring">
        <PieChart data={items} innerRadius={50} hoverOffset={7}
          hoveredIndex={hovered} onHoverChange={setHovered}>
          {items.map((item, i) => (
            <g key={item.label} onClick={() => setSelected(i)}><PieSlice index={i} /></g>
          ))}
          <PieCenter className="flex-col">
            {() => (
              <ChartStatFlow label={activeItem.label} value={activeItem.value / total}
                formatOptions={{ style: "percent", maximumFractionDigits: 0 }}
                valueClassName="text-base leading-none font-semibold tabular-nums text-(--d02-ink)"
                labelClassName="mt-1 text-[10px] leading-4 text-(--chart-foreground-muted)" />
            )}
          </PieCenter>
        </PieChart>
      </figure>
      <Legend items={items} hoveredIndex={hovered} onHoverChange={setHovered} className="d02-customer-legend">
        <CustomerLegendItem selected={selected} onSelect={setSelected} />
      </Legend>
    </div>
  );
}

type SalesRow = { label: string; value: number; display: string };

function SalesBarLabels({ rows }: { rows: SalesRow[] }) {
  const { barScale, bandWidth, innerWidth } = useChartStable();
  if (!barScale || !bandWidth) return null;
  return (
    <g className="d02-sales-bar-labels" pointerEvents="none">
      {rows.map(row => (
        <g key={row.label} transform={`translate(0, ${(barScale(row.label) ?? 0) + bandWidth / 2})`}>
          <text x={-8} textAnchor="end" dominantBaseline="central">{row.label}</text>
          <text className="d02-sales-bar-value" x={innerWidth + 8} dominantBaseline="central">{row.display}</text>
        </g>
      ))}
    </g>
  );
}

function SalesBarList({ summary, caption, label, metric, rows }: {
  summary: string;
  caption: string;
  label: string;
  metric: string;
  rows: SalesRow[];
}) {
  return (
    <>
      <p className="d02-sales-value">{summary}<small>{caption}</small></p>
      <div className="d02-sales-plot">
        <AccessiblePlot label={label} values={rows.map(row => `${row.label}，${row.display}`)}>
          <BarChart data={rows} xDataKey="label" orientation="horizontal" className="size-full" aspectRatio="auto"
            barWidth={8} margin={{ top: 0, right: 62, bottom: 0, left: 70 }}>
            <Bar dataKey="value" fill={barColor} lineCap={4} />
            <SalesBarLabels rows={rows} />
            <ChartTooltip showDatePill={false} content={({ point }) => (
              <TooltipContent title={String(point.label)} rows={[{ label: metric, color: barColor, value: String(point.display) }]} />
            )} />
          </BarChart>
        </AccessiblePlot>
      </div>
    </>
  );
}

export function TopProducts({ range, loading }: { range: DashboardRange; loading: boolean }) {
  const rows = products.map(product => {
    const value = product.sales[range];
    return { label: product.label, value, display: "$" + number.format(value) };
  });
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  return (
    <SalesCard className="d02-products" title="商品排行" loading={loading}>
      <SalesBarList summary={"$" + number.format(total)} caption="合计" label="商品排行条形图" metric="销售额" rows={rows} />
    </SalesCard>
  );
}

function PurchaseFunnel({ range, orders }: { range: DashboardRange; orders: number }) {
  const counts = [...sales[range].checkout, orders];
  const rows = stages.map((label, i) => ({ label, value: counts[i], display: number.format(counts[i]) }));
  return <SalesBarList summary={percent.format(orders / counts[0])} caption="加购至支付" label="购买转化漏斗条形图" metric="数量" rows={rows} />;
}

export function SalesAnalysis({ range, loading }: { range: DashboardRange; loading: boolean }) {
  const total = sales[range].orders.reduce<number>((sum, value) => sum + value, 0);
  return (
    <>
      <SalesCard className="d02-order-trend" title="订单量趋势" loading={loading}><OrderTrend range={range} total={total} /></SalesCard>
      <SalesCard title="新老客户收入占比" loading={loading}><CustomerRevenue range={range} /></SalesCard>
      <SalesCard title="购买转化漏斗" loading={loading}><PurchaseFunnel range={range} orders={total} /></SalesCard>
    </>
  );
}
