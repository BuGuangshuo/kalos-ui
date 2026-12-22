import { Hero } from "@/components/home/hero";
import { ExamplesSection } from "@/components/home/examples";
import { Features } from "@/components/home/features";

// A wheel gesture can cross the entire section before the home bundle hydrates.
const initialScrollGuard = `(() => {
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

export default function Home() {
  return (
    <>
      <script id="kh-initial-scroll" dangerouslySetInnerHTML={{ __html: initialScrollGuard }} />
      <Hero />
      <ExamplesSection />
      <Features />
    </>
  );
}
