import { KalosTiltCard } from "@/registry/kalos/kalos-tilt-card";
import "@fontsource/inter/latin-400.css";
import "./tilt-card-demo.css";

export function TiltCardDemo({ compact, height }: { compact?: boolean; height?: number }) {
  return (
    <div className="kalos-tilt-card ktc-demo" data-compact={compact || undefined} style={{ height }}>
      <KalosTiltCard />
      {!compact && <span>Move your pointer over the card</span>}
    </div>
  );
}
