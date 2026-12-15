import type { CSSProperties } from "react";
import type { Member } from "./run";
import type { layout } from "./camera";

type Scene = Pick<ReturnType<typeof layout>, "vertical" | "points"> & { members: Member[] };

export function Links({ vertical, points, members }: Scene) {
  return <svg width="1" height="1" className="ar-lines" aria-hidden>
    {members.slice(1).map((member, i) => {
      const { x, y } = points[i + 1];
      const sign = i < 2 ? -1 : 1;
      const path = vertical ? `M18 152V${y + 14}q0 10 10 10` :
        `M538 152V186q0 10 ${10 * sign} 10H${x + 124 - 10 * sign}q${10 * sign} 0 ${10 * sign} 10V240`;
      // Each rounded corner replaces two straight 10px segments with a quadratic arc.
      const length = vertical ? y + 24 - 152 + 6.23 : Math.abs(x - 414) + 88 - 7.54;
      return <g key={member.id} data-agent={member.id} data-status={member.status}>
        <path d={path} className="ar-link" strokeDasharray={member.waiting ? "4 4" : undefined} />
        {member.status === "running" && Array.from({ length: 8 }, (_, n) => {
          const dash = 44 - n * 5.5;
          return <path key={n} d={path} strokeDasharray={dash + " " + (length + 88)} className="ar-light"
            style={{ "--dash": dash, "--end": -length } as CSSProperties} />;
        })}
      </g>;
    })}
  </svg>;
}

export function Ports({ vertical, points, members }: Scene) {
  return <svg width="1" height="1" className="ar-lines" aria-hidden>
    {members.map((member, i) => <circle key={member.id} data-agent={member.id} data-status={member.status}
      className="ar-link" r="3.5" cx={vertical ? i ? 28 : 18 : points[i].x + 124}
      cy={i ? points[i].y + (vertical ? 24 : 0) : 152} />)}
  </svg>;
}
