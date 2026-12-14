import { Icon, type IconName } from "../ai-chat-shell/icons";
import type { NodeType } from "./data";

const nodeIcons = {
  signup: "userAdd", upload: "cloudUpload", schedule: "calendar", webhook: "webhook",
  agent: "agentBrain", http: "globe", calculation: "calculator", parser: "fileScript", validation: "validate",
  branch: "gitBranch", merge: "gitMerge", wait: "hourglass", loop: "repeat",
  database: "cylinder", notification: "notify", email: "mail", callback: "link", end: "stopCircle",
} satisfies Record<NodeType, IconName>;

export function NodeIcon({ type, size = 14 }: { type: NodeType; size?: number }) {
  return <Icon name={nodeIcons[type]} size={size} />;
}

export function FileIcon() {
  return <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" fill="currentColor">
    <path opacity=".45" d="M2 2.5A1.5 1.5 0 0 1 3.5 1H7l3 3v6a1.5 1.5 0 0 1-1.5 1.5h-5A1.5 1.5 0 0 1 2 10Z" />
    <path d="M7 1v2q0 1 1 1h2ZM4 6h4v1H4Zm0 2h3v1H4Z" />
  </svg>;
}
