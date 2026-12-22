import type { CSSProperties } from "react";
import { styleHref, styleText } from "@/components/ui/kalos-agent-mode-styles";

type AgentModeProps = {
  active?: boolean;
  agent?: string;
  label?: string;
  placeholder?: string;
  agentPlaceholder?: string;
  className?: string;
  style?: CSSProperties;
};

function pixelMask(agent: string) {
  if (agent === "agent") return 0b101101010;
  let hash = 5381;
  for (const char of agent) hash = Math.imul(hash, 33) ^ char.charCodeAt(0);
  return (hash & 511) || 16;
}

export function KalosAgentMode({
  active, agent = "agent", label = "Agent", placeholder = "问点什么",
  agentPlaceholder = "给智能体分配任务", className = "", style,
}: AgentModeProps) {
  const mask = pixelMask(agent);
  return (
    <div className={`kalos-agent-mode ${className}`} data-active={active} style={style} aria-hidden="true">
      <style href={styleHref} precedence="kalos">{styleText}</style>
      <div className="kam-card">
        <div className="kam-prompt">
          <span>{placeholder}</span><span>{agentPlaceholder}</span>
        </div>
        <div className="kam-tools">
          <svg viewBox="0 0 30 30"><path d="M6 15h18M15 6v18" /></svg>
          <svg viewBox="0 0 30 30"><path d="M10 14v6a5 5 0 0 0 10 0V8a3 3 0 0 0-6 0v12a1 1 0 0 0 2 0V10" /></svg>
          <span className="kam-pill">
            <span className="kam-pixels">
              {Array.from({ length: 9 }, (_, i) => (
                <i key={i} style={{ opacity: mask >> i & 1, animationDelay: `${(i % 3 + Math.floor(i / 3)) * 120}ms` }} />
              ))}
            </span>
            {label}
            <span className="kam-pointer">
              <svg width="28" height="34" viewBox="0 0 28 34">
                <path d="M1 7Q1 -2 8 2L24 16Q31 25 21 24L14 23L8 31Q1 37 1 26Z" />
              </svg>
            </span>
          </span>
          <svg viewBox="0 0 30 30"><rect x="11" y="4" width="8" height="15" rx="4" /><path d="M7 14a8 8 0 0 0 16 0M15 22v4" /></svg>
        </div>
      </div>
    </div>
  );
}
