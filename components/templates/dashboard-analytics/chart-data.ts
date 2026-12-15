export type TrendKind = "revenue" | "sessions" | "order";

export const trendSeries = {
  revenue: [
    { key: "organic", label: "自然流量", color: "var(--chart-1)" },
    { key: "paid", label: "付费广告", color: "var(--chart-2)" },
    { key: "referral", label: "引荐流量", color: "var(--chart-3)" },
    { key: "email", label: "电子邮件", color: "var(--chart-4)" },
  ],
  sessions: [
    { key: "sessions", label: "本周", color: "var(--chart-1)" },
    { key: "previousSessions", label: "上周", color: "var(--chart-2)" },
  ],
  order: [
    { key: "order", label: "本周", color: "var(--chart-1)" },
    { key: "previousOrder", label: "上周", color: "var(--chart-2)" },
  ],
} as const;

export const chartData = {
  7: {
    totals: { revenue: "$9.64万", sessions: "1.64万", order: "$141" },
    points: [
      { date: "2025-03-03", organic: 4200, paid: 3600, referral: 1800, email: 1200, sessions: 1800, previousSessions: 1600, order: 118, previousOrder: 112 },
      { date: "2025-03-04", organic: 4700, paid: 3300, referral: 2300, email: 1100, sessions: 2100, previousSessions: 1700, order: 124, previousOrder: 115 },
      { date: "2025-03-05", organic: 3900, paid: 4400, referral: 2000, email: 1700, sessions: 2000, previousSessions: 1900, order: 121, previousOrder: 119 },
      { date: "2025-03-06", organic: 4600, paid: 4800, referral: 1500, email: 2100, sessions: 2500, previousSessions: 1800, order: 132, previousOrder: 117 },
      { date: "2025-03-07", organic: 5400, paid: 4000, referral: 2400, email: 1600, sessions: 2700, previousSessions: 2000, order: 129, previousOrder: 121 },
      { date: "2025-03-08", organic: 5100, paid: 4500, referral: 2200, email: 1300, sessions: 2400, previousSessions: 1900, order: 137, previousOrder: 120 },
      { date: "2025-03-09", organic: 5900, paid: 4200, referral: 2700, email: 1500, sessions: 3000, previousSessions: 2100, order: 141, previousOrder: 124 },
    ],
  },
  30: {
    totals: { revenue: "$41.45万", sessions: "7.05万", order: "$141" },
    points: [
      { date: "2025-02-09", organic: 18100, paid: 16700, referral: 8400, email: 5200, sessions: 7800, previousSessions: 7600, order: 118, previousOrder: 112 },
      { date: "2025-02-14", organic: 22000, paid: 14700, referral: 9400, email: 4300, sessions: 10000, previousSessions: 7700, order: 124, previousOrder: 115 },
      { date: "2025-02-19", organic: 16400, paid: 17300, referral: 8000, email: 7400, sessions: 8200, previousSessions: 7400, order: 121, previousOrder: 119 },
      { date: "2025-02-24", organic: 18100, paid: 20300, referral: 6900, email: 9800, sessions: 9800, previousSessions: 7600, order: 132, previousOrder: 117 },
      { date: "2025-03-01", organic: 24300, paid: 18700, referral: 10900, email: 6700, sessions: 12200, previousSessions: 9400, order: 129, previousOrder: 121 },
      { date: "2025-03-05", organic: 23500, paid: 19200, referral: 8700, email: 5200, sessions: 11000, previousSessions: 8300, order: 137, previousOrder: 120 },
      { date: "2025-03-09", organic: 23800, paid: 16500, referral: 11200, email: 6800, sessions: 11900, previousSessions: 8200, order: 141, previousOrder: 124 },
    ],
  },
  90: {
    totals: { revenue: "$120万", sessions: "21.16万", order: "$141" },
    points: [
      { date: "2024-12-10", organic: 54200, paid: 50000, referral: 25100, email: 15700, sessions: 23500, previousSessions: 22900, order: 118, previousOrder: 112 },
      { date: "2024-12-25", organic: 66000, paid: 44200, referral: 28300, email: 12900, sessions: 30100, previousSessions: 23000, order: 124, previousOrder: 115 },
      { date: "2025-01-09", organic: 49200, paid: 51900, referral: 24000, email: 22200, sessions: 24700, previousSessions: 22200, order: 121, previousOrder: 119 },
      { date: "2025-01-24", organic: 54400, paid: 60900, referral: 20600, email: 29500, sessions: 29300, previousSessions: 22700, order: 132, previousOrder: 117 },
      { date: "2025-02-08", organic: 72800, paid: 56200, referral: 32600, email: 20000, sessions: 36500, previousSessions: 28300, order: 129, previousOrder: 121 },
      { date: "2025-02-23", organic: 70500, paid: 57700, referral: 26100, email: 15400, sessions: 33000, previousSessions: 24900, order: 137, previousOrder: 120 },
      { date: "2025-03-09", organic: 71300, paid: 49400, referral: 33700, email: 20400, sessions: 35700, previousSessions: 24700, order: 141, previousOrder: 124 },
    ],
  },
} as const;
