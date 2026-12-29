import type { Metadata } from "next";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { SiteShell } from "@/components/site-shell";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: {
    default: `${site.name} — 面向智能体应用的UI组件库。`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  icons: { icon: "/icon.svg" },
  openGraph: {
    title: site.name,
    description: site.description,
    type: "website",
  },
};

// A wheel gesture can cross the entire section before the home bundle hydrates.
const initialScrollGuard = `(() => {
  if (location.pathname !== "/") return;
  const navigation = performance.getEntriesByType("navigation")[0]?.type;
  if (navigation === "reload") {
    const restoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    window.scrollTo({ top: 0, behavior: "instant" });
    window.addEventListener("pageshow", () => {
      // The browser can restore scroll after pageshow, before the next paint.
      requestAnimationFrame(() => { history.scrollRestoration = restoration; });
    }, { once: true });
  }
  if (location.hash || navigation === "back_forward") return;
  const clamp = () => {
    const section = document.getElementById("screens");
    if (!section) return;
    const offset = section.getBoundingClientRect().top - 88;
    if (offset < -0.5) window.scrollBy({ top: offset, behavior: "instant" });
  };
  const stop = () => {
    clearTimeout(timer);
    window.removeEventListener("scroll", clamp);
    window.removeEventListener("kh-scroll-ready", stop);
  };
  const timer = setTimeout(stop, 8000);
  window.addEventListener("scroll", clamp);
  window.addEventListener("kh-scroll-ready", stop);
})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <Script id="kh-initial-scroll" strategy="beforeInteractive">
          {initialScrollGuard}
        </Script>
        <SiteShell>{children}</SiteShell>
        <Analytics />
      </body>
    </html>
  );
}
