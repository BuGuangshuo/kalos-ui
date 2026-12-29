import { WorkspaceLogo } from "@/components/ui/kalos-workspace-logo";
import { KALOS_WORDMARK_VIEWBOX, KALOS_WORDMARK } from "@/lib/brand";
import { cn } from "@/lib/utils";

export function BrandMark({ size = 64 }: { size?: number }) {
  return <WorkspaceLogo framed={false} className="brand-symbol" size={size} />;
}

export function BrandLogo({ className }: { className?: string }) {
  return (
    <div className={cn("brand-lockup", className)}>
      <BrandMark />
      <svg viewBox={KALOS_WORDMARK_VIEWBOX} className="brand-wordmark" aria-hidden="true">
        <path fill="currentColor" d={KALOS_WORDMARK} />
      </svg>
    </div>
  );
}

export { GithubIcon, OpenAIIcon } from "@/components/demos/brand-icons";
