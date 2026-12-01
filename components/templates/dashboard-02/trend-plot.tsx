import { curveLinear } from "d3-shape";
import { useMemo, useState, type ReactNode } from "react";
import { AccessiblePlot } from "../dashboard-01/overview/accessible-plot";
import { ChartLegendKey, focusRing } from "../dashboard-01/overview/chart-controls";
import { ChartLegendHoverProvider } from "../dashboard-01/overview/bklit/chart-legend-hover";
import { Grid } from "../dashboard-01/overview/bklit/grid";
import { Line, LineChart } from "../dashboard-01/overview/bklit/line-chart";
import { ChartTooltip } from "../dashboard-01/overview/bklit/tooltip/chart-tooltip";
import { TooltipContent } from "../dashboard-01/overview/bklit/tooltip/tooltip-content";
import { XAxis } from "../dashboard-01/overview/bklit/x-axis";
import { YAxis } from "../dashboard-01/overview/bklit/y-axis";
import { chartData, trendSeries, type TrendKind } from "./chart-data";
import type { DashboardRange } from "./metrics";

const margin = { top: 0, right: 16, bottom: 24, left: 48 };
const number = new Intl.NumberFormat("zh-CN");
const shortNumber = new Intl.NumberFormat("zh-CN", { notation: "compact", maximumFractionDigits: 1 });
const shortDate = new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric", timeZone: "UTC" });
const axisMaximums = {
  7: { revenue: 6000, sessions: 3000, order: 160 },
  30: { revenue: 30000, sessions: 16000, order: 160 },
  90: { revenue: 80000, sessions: 40000, order: 160 },
} as const;
const weekday = new Intl.DateTimeFormat("zh-CN", { weekday: "short", timeZone: "UTC" });

export function TrendPlot({ range, kind, label, heading }: { range: DashboardRange; kind: TrendKind; label: string; heading: ReactNode }) {
  const series = trendSeries[kind];
  const [hovered, setHovered] = useState<number | null>(null);
  const data = useMemo(() => chartData[range].points.map((point, index) => {
    const actualDate = new Date(point.date);
    const dateLabel = shortDate.format(actualDate);
    // Each observation occupies one slot, including the shorter final reporting interval.
    const slot = new Date(index * 86_400_000);
    return {
      ...point,
      slot,
      dateLabel,
      title: range === 7 ? dateLabel + " " + weekday.format(actualDate) : dateLabel,
    };
  }), [range]);
  const prefix = kind === "sessions" ? "" : "$";
  const axisTop = axisMaximums[range][kind];
  const ticks = useMemo(() => [0, axisTop / 2, axisTop], [axisTop]);
  const domain = useMemo(() => ({ left: [0, axisTop] as [number, number] }), [axisTop]);
  const labels = data.map(row => row.dateLabel);
  const tickerLabels = data.map(row => row.dateLabel.replace("月", "月 "));
  const summaries = data.map(row => [row.title, ...series.map(({ key, label }) => label + " " + prefix + number.format(row[key]))].join("，"));
  const lines = series.map(({ key, color }) => (
    <Line key={key} dataKey={key} stroke={color} strokeWidth={1.5}
      curve={curveLinear} fadeEdges={false} showHighlight={false} />
  ));

  return (
    <ChartLegendHoverProvider hoveredIndex={hovered} onHoverChange={setHovered}>
      <div className="d02-chart-heading">
        {heading}
        <div role="group" aria-label={label + "图例"} className="d02-trend-legend">
          {series.map(({ key, label, color }, index) => (
            <button key={key} type="button" className={`inline-flex cursor-pointer rounded-sm ${focusRing}`}
              onPointerEnter={() => setHovered(index)} onPointerLeave={() => setHovered(null)}
              onFocus={() => setHovered(index)} onBlur={() => setHovered(null)}>
              <ChartLegendKey label={label} color={color} />
            </button>
          ))}
        </div>
      </div>
      <div className="d02-trend-plot">
        <AccessiblePlot label={label} values={summaries}>
          <LineChart data={data} margin={margin} aspectRatio="auto" className="size-full"
            xDataKey="slot" yDomainOverrides={domain}>
            <Grid horizontal rowTickValues={ticks} strokeDasharray="none" fadeHorizontal={false} />
            {lines}
            <XAxis labels={labels} numTicks={3} alignFirstLabel />
            <YAxis tickValues={ticks} formatValue={value => prefix + (value >= 10_000 ? shortNumber.format(value) : number.format(value))} />
            <ChartTooltip dateLabels={tickerLabels}
              datePillClassName="px-2 [&_[data-ticker-item]>span]:text-xs [&_[data-ticker-item]>span]:font-normal" content={({ point }) => (
              <TooltipContent title={String(point.title)} rows={series.map(({ key, label, color }) => ({
                label, color, value: prefix + number.format(Number(point[key])),
              }))} />
            )} />
          </LineChart>
        </AccessiblePlot>
      </div>
    </ChartLegendHoverProvider>
  );
}
