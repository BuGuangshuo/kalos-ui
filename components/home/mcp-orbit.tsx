import { useId } from "react";
import { AIToolIcon } from "@/components/ai-tool-icons";
import { HomeMark } from "./mark";

// The shared Codex icon uses the OpenAI mark.
const tools = ["codex", "claude", "cursor", "v0", "gemini"] as const;
const spacing = 360 / tools.length;

function TileShadow({ id, small = false }: { id: string; small?: boolean }) {
  return (
    <filter id={id} x="-60%" y="-60%" width="220%" height="220%">
      <feDropShadow
        dx="0"
        dy={small ? 2 : 3}
        stdDeviation={small ? 2.5 : 4}
        floodOpacity={
          small ? "var(--kh-orbit-node-shadow)" : "var(--kh-orbit-shadow)"
        }
        result="tile"
      />
      <feOffset in="SourceAlpha" dy={small ? -3 : -4} result="raised" />
      <feComposite in="SourceAlpha" in2="raised" operator="out" result="rim" />
      <feFlood floodColor="var(--kh-orbit-rim)" />
      <feComposite in2="rim" operator="in" />
      <feComposite in2="tile" operator="over" />
    </filter>
  );
}

export function McpOrbit() {
  const id = useId();
  const arc = `url(#${id}-arc)`;
  return (
    <div className="kh-orbit">
      <svg
        viewBox="16 12 288 216"
        role="img"
        aria-label="GPT、Claude、Cursor、v0 和 Gemini 环绕 Kalos UI"
      >
        <defs>
          <TileShadow id={id + "-center"} />
          <TileShadow id={id + "-node"} small />
          <linearGradient id={id + "-arc"}>
            <stop stopColor="#ff6b5c" stopOpacity="0" />
            <stop offset="22%" stopColor="#ffb89e" stopOpacity=".9" />
            <stop offset="50%" stopColor="#c8a8e5" stopOpacity=".9" />
            <stop offset="78%" stopColor="#a8b5ff" stopOpacity=".9" />
            <stop offset="100%" stopColor="#a8b5ff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g fill="none" stroke="var(--kh-orbit-line)" strokeWidth="1.2">
          <circle cx="160" cy="120" r="80" />
          <circle cx="160" cy="120" r="56" strokeOpacity=".45" />
        </g>
        <g fill="none" stroke={arc} strokeWidth="1.6" strokeLinecap="round">
          <path className="kh-orbit-arc" d="M114.1 54.5a80 80 0 0 1 91.8 0" />
          <path className="kh-orbit-arc" d="M120.4 80.4a56 56 0 0 1 79.2 0" />
        </g>
        <rect
          className="kh-orbit-tile"
          x="134"
          y="94"
          width="52"
          height="52"
          rx="12"
          filter={`url(#${id}-center)`}
        />
        <g transform="translate(143 101) scale(1.7)">
          <HomeMark />
        </g>
        {tools.map((tool, index) => (
          <g key={tool} transform={`rotate(${index * spacing} 160 120)`}>
            <g className="kh-orbit-turn">
              <g transform={`translate(160 40) rotate(${-index * spacing})`}>
                <g className="kh-orbit-upright">
                  <circle
                    className="kh-orbit-tile"
                    r="17"
                    filter={`url(#${id}-node)`}
                  />
                  <svg
                    x="-8"
                    y="-9.5"
                    width="16"
                    height="16"
                    color={
                      tool === "claude"
                        ? "var(--kh-orbit-claude)"
                        : "var(--kh-orbit-icon)"
                    }
                  >
                    {tool === "gemini" ? (
                      <image href="/decision-card/gemini.svg" width="16" height="16" />
                    ) : (
                      <AIToolIcon tool={tool} />
                    )}
                  </svg>
                </g>
              </g>
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}
