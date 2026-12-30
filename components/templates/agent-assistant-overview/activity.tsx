import { useState, type KeyboardEvent } from "react";
import { Skel } from "../ai-chat-shell/app-shell";
import { Icon } from "../ai-chat-shell/icons";

// 每行一周，从 2026 年 2 月 1 日（周日）开始。
const days = [
  [0, 3, 0, 2, 1, 0, 0],
  [0, 2, 1, 0, 0, 0, 0],
  [0, 2, 3, 1, 2, 0, 0],
  [2, 3, 2, 3, 3, 0, 0],
  [3, 2, 4, 3, 1, 0, 0],
  [2, 4, 4, 2, 1, 0, 0],
  [2, 3, 1, 3, 1, 0, 0],
  [1, 2, 1, 1, 2, 0, 0],
  [3, 4, 3, 4, 1, 0, 0],
  [1, 1, 1, 3, 4, 0, 0],
  [3, 3, 4, 5, 4, 0, 0],
  [4, 2, 1, 4, 3, 1, 0],
  [5, 3, 3, 4, 3, 0, 1],
  [2, 3, 4, 4, 4, 1, 1],
  [5, 3, 4, 2, 5, 1, 0],
  [5, 3, 4, 4, 5, 0, 0],
  [5, 5, 4, 4, 4, 0, 0],
  [6, 3, 5, 6, 2, 0, 1],
  [3, 5, 2, 5, 4, 0, 0],
  [6, 4, 5, 2, 5, 2, 0],
  [4, 3, 3, 3, 6, 0, 0],
  [2, 4, 4, 6, 2, 0, 1],
  [4, 6, 2, 4, 5, 1, 0],
  [4, 6, 4, 3, 4, 2, 2],
  [5, 5, 3, 4, 3, 0, 1],
  [4, 6, 5, 3, 4, 3, 1],
  [6, 6, 3, 3, 3, 0, 1],
  [6, 4, 6, 5, 3, 3, 2],
  [4, 6, 4, 5, 5, 3, 1],
  [6, 4, 5, 6, 4, 4, 1],
  [4, 4, 7, 6, 6, 1, 0],
  [7, 4, 6, 5, 5, 3, 3],
  [5, 5, 4, 5, 7, 2, 3],
  [5, 5, 6, 6, 5, 3, 2],
  [6, 5, 6, 7, 6, 1, 2],
  [6, 5, 4, 6, 6, 1, 3],
  [5, 4, 8, 8, 7, 2, 1],
  [5, 6, 8, 6, 4, 1, 3],
  [8, 7, 7, 7, 6, 2, 3],
  [5, 6, 6, 7, 5, 3, 4],
].flat();
const total = days.reduce((sum, n) => sum + n, 0);
const last = days.length - 1;
const format = new Intl.DateTimeFormat("zh-CN", { month: "short", day: "numeric", weekday: "short", timeZone: "UTC" });
function describe(i: number) {
  return `${days[i]} 次对话 · ${format.format(Date.UTC(2026, 1, i + 1))}`;
}
const moves: Record<string, number> = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 };
export function Activity({ loading }: { loading: boolean }) {
  const [active, setActive] = useState<number | null>(null);
  function move(e: KeyboardEvent) {
    if (e.key === "Escape") {
      setActive(null);
      return;
    }
    if (!(e.key in moves) && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    setActive((i) =>
      e.key === "Home" ? 0 : e.key === "End" ? last : Math.max(0, Math.min(last, (i ?? last) + moves[e.key])),
    );
  }
  return (
    <section className="ao-card ao-wide">
      <h2>
        <Icon name="calendar" size={14} />
        活跃度
      </h2>
      {loading ? (
        <div className="ao-heat ac-skel" />
      ) : (
        <div
          className="ao-heat"
          role="slider"
          tabIndex={0}
          aria-label={`最近 40 周共 ${total} 次对话，方向键查看每日次数`}
          aria-valuemin={0}
          aria-valuemax={last}
          aria-valuenow={active ?? last}
          aria-valuetext={describe(active ?? last)}
          onKeyDown={move}
          onFocus={() => setActive((i) => i ?? last)}
          onBlur={() => setActive(null)}
          onPointerLeave={() => setActive(null)}
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const week = Math.min(39, Math.max(0, Math.floor(((e.clientX - r.left) * 40) / r.width)));
            const day = Math.min(6, Math.max(0, Math.floor(((e.clientY - r.top) * 7) / r.height)));
            setActive(week * 7 + day);
          }}
        >
          {days.map((count, i) => (
            <i key={i} data-level={Math.ceil(count / 2)} data-active={active === i || undefined} />
          ))}
          {active !== null && (
            <span
              className="ao-tip"
              style={{ left: `${(Math.floor(active / 7) + 0.5) * 2.5}%`, top: `${((active % 7) * 100) / 7}%` }}
            >
              {describe(active)}
            </span>
          )}
        </div>
      )}
      <div className="ao-foot">
        {loading ? (
          <>
            <Skel width="44%" height={8} />
            <Skel width={56} height={8} />
          </>
        ) : (
          <>
            <span>{total} 次对话 · 214 个文件 · 38 次自动化</span>
            <span>2月 – 11月</span>
          </>
        )}
      </div>
    </section>
  );
}
