// Generated from design tokens and design/logo-cluster.css.
/*
MIT License

Copyright (c) 2026 BuGuangshuo (Kalos UI)
Copyright (c) 2023 shadcn (base components)
Copyright (c) 2026 Florian Höller (adfects) (component adaptations)
Copyright (c) 2025 Hugeicons (interface glyphs)
Copyright (c) 2026 uixmat (dashboard charts)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
export const styleHref = "kalos-logo-cluster-bbef8103b317";
export const styleText = ".kalos-logo-cluster{--klc-bubble:#ffffff;--klc-mid:#ffffff;--klc-ring:rgba(0, 0, 0, 0.06);--klc-shadow:0 1px 2px rgba(0, 0, 0, 0.05), 0 8px 20px -8px rgba(0, 0, 0, 0.12);--klc-shadow-hover:0 2px 4px rgba(0, 0, 0, 0.06), 0 14px 28px -10px rgba(0, 0, 0, 0.18);--klc-ink:#171717;--klc-ease-out:cubic-bezier(0.34, 1.56, 0.64, 1);--klc-spin:48s;--klc-spotify:#1ED760;--klc-stripe:#635BFF;--klc-google-calendar:#4285F4;--klc-linear:#5E6AD2;--klc-figma:#F24E1E;--klc-figma-coral:#FF7262;--klc-figma-purple:#A259FF;--klc-figma-blue:#1ABCFE;--klc-figma-green:#0ACF83;--klc-stage:#fafafa;--klc-outline:rgba(10, 10, 10, 0.1)}\n:is(.dark,[data-theme=dark]) .kalos-logo-cluster{--klc-bubble:#232326;--klc-mid:#2a2a2e;--klc-ring:rgba(255, 255, 255, 0.08);--klc-shadow:0 1px 2px rgba(0, 0, 0, 0.4), 0 8px 20px -8px rgba(0, 0, 0, 0.6);--klc-shadow-hover:0 2px 4px rgba(0, 0, 0, 0.45), 0 14px 28px -10px rgba(0, 0, 0, 0.7);--klc-ink:#ededed;--klc-stage:#1f1f21;--klc-outline:rgba(255, 255, 255, 0.07)}\n.kalos-logo-cluster {\n  width: 100%;\n  max-width: 420px;\n  aspect-ratio: 1;\n}\n.klc-frame {\n  container-type: inline-size;\n  position: relative;\n  width: 100%;\n  aspect-ratio: 1;\n}\n.klc-mid, .klc-face {\n  display: grid;\n  place-items: center;\n  border-radius: 50%;\n  box-shadow: 0 0 0 1px var(--klc-ring), var(--klc-shadow);\n}\n.klc-mid, .klc-bubble {\n  --klc-unit: calc(100cqw / 320);\n  position: absolute;\n  left: 50%;\n  top: 50%;\n  opacity: 0;\n}\n.klc-mid {\n  z-index: 1;\n  width: calc(132 * var(--klc-unit));\n  aspect-ratio: 1;\n  translate: -50% -50%;\n  scale: 0.6;\n  background: var(--klc-mid);\n  color: var(--klc-ink);\n}\n.klc-mid svg { width: 34%; height: auto; }\n.kalos-logo-cluster[data-shown] .klc-mid {\n  animation: klc-mid 420ms var(--klc-ease-out) both;\n}\n.klc-orbit { position: absolute; inset: 0; }\n.klc-bubble {\n  --klc-diameter: calc(var(--klc-size) * var(--klc-unit));\n  width: var(--klc-diameter);\n  height: var(--klc-diameter);\n  margin: calc(-0.5 * var(--klc-diameter)) 0 0 calc(-0.5 * var(--klc-diameter));\n  scale: 0.3;\n}\n.kalos-logo-cluster[data-shown] .klc-bubble {\n  animation: klc-out 520ms var(--klc-ease-out) var(--klc-delay) both;\n}\n.klc-face {\n  width: 100%;\n  height: 100%;\n  background: var(--klc-bubble);\n  transition: scale 260ms var(--klc-ease-out), box-shadow 260ms ease;\n}\n.klc-face svg { width: 50%; height: 50%; }\n\n/* Counter-rotate the faces on the same timeline to keep the marks upright. */\n.kalos-logo-cluster[data-shown] :is(.klc-orbit, .klc-face) {\n  animation: klc-spin var(--klc-spin) linear 800ms infinite;\n}\n.kalos-logo-cluster[data-shown] .klc-face { animation-direction: reverse; }\n.kalos-logo-cluster[data-paused] :is(.klc-orbit, .klc-face) { animation-play-state: paused; }\n@media (hover: hover) {\n  .klc-face:hover {\n    scale: 1.12;\n    box-shadow: 0 0 0 1px var(--klc-ring), var(--klc-shadow-hover);\n  }\n}\n@keyframes klc-mid {\n  to { opacity: 1; scale: 1; }\n}\n@keyframes klc-out {\n  0% { opacity: 0; translate: 0 0; scale: 0.3; }\n  25% { opacity: 1; }\n  100% {\n    opacity: 1;\n    translate: calc(var(--klc-unit) * var(--klc-x)) calc(var(--klc-unit) * var(--klc-y));\n    scale: 1;\n  }\n}\n@keyframes klc-spin {\n  to { rotate: 360deg; }\n}\n";
