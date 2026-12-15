"use client";

import { useId } from "react";
import { KalosLoading, KalosSkeleton } from "@/registry/kalos/kalos-skeleton";
import type { DashboardRange } from "./metrics";
import "./details.css";

const breakdown = [
  { label: "销售总额", values: ["$104,210", "$448,103", "$1,344,309"], tone: "up", points: "0,13 6.67,8.2 13.33,10.6 20,5.8 26.67,8.2 33.33,3.4 40,1", skeleton: [88, 64] },
  { label: "折扣", values: ["−$4,180", "−$17,974", "−$53,922"], tone: "down", points: "0,7 6.67,13 13.33,1 20,7 26.67,13 33.33,7 40,13", skeleton: [72, 52] },
  { label: "退款", values: ["−$1,734", "−$7,456", "−$22,369"], tone: "down", points: "0,1 6.67,5 13.33,5 20,9 26.67,9 33.33,13 40,13", skeleton: [64, 52] },
  { label: "运费", values: ["$2,940", "$12,642", "$37,926"], tone: "up", points: "0,13 6.67,9 13.33,9 20,5 26.67,9 33.33,5 40,1", skeleton: [76, 48] },
  { label: "税费", values: ["$8,316", "$35,759", "$107,276"], tone: "flat", points: "0,7 6.67,7 13.33,7 20,7 26.67,7 33.33,7 40,7", skeleton: [56, 48] },
  { label: "净收入", values: ["$96,412", "$414,572", "$1,243,715"], tone: "up", points: "0,13 6.67,10.6 13.33,10.6 20,8.2 26.67,5.8 33.33,5.8 40,1", skeleton: [92, 64] },
] as const;

type DetailsProps = { range: DashboardRange; loading: boolean };

function valueIndex(range: DashboardRange) {
  return range === 7 ? 0 : range === 30 ? 1 : 2;
}

export function RevenueBreakdown({ range, loading }: DetailsProps) {
  const titleId = useId();
  const index = valueIndex(range);
  const rows = (
    <ul className="d01-breakdown-list">
      {breakdown.map((row) => (
        <li key={row.label}>
          {loading ? (
            <>
              <KalosSkeleton width={row.skeleton[0]} height={10} />
              <KalosSkeleton width={row.skeleton[1]} height={10} />
              <KalosSkeleton width={40} height={14} radius={4} />
            </>
          ) : (
            <>
              <span title={row.label}>{row.label}</span>
              <strong>{row.values[index]}</strong>
              <svg className="d01-breakdown-spark" data-tone={row.tone} viewBox="0 0 40 14" aria-hidden="true">
                <polyline points={row.points} />
              </svg>
            </>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <section className="d01-metric-card d01-breakdown" aria-labelledby={titleId}>
      <h2 id={titleId} className="d01-details-title">收入明细</h2>
      {loading ? <KalosLoading label="正在加载收入明细">{rows}</KalosLoading> : rows}
    </section>
  );
}
