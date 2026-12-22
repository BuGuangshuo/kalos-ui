// Generated from design tokens and design/enrichment-orbit.css.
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
export const styleHref = "kalos-enrichment-orbit-6f7e5cbbcadb";
export const styleText = ".kalos-enrichment-orbit{--keo-comet-period:7s;--keo-node-period:22s;--keo-coral:#ff6b5c;--keo-peach:#ffb89e;--keo-lilac:#c8a8e5;--keo-blue:#a8b5ff;--keo-ring:#e4e7ec;--keo-tile:#ffffff;--keo-edge:#e4e7ec;--keo-sliver:#eaecef;--keo-icon:#6b6f76;--keo-icon-opacity:0.55;--keo-mark:#171717;--keo-tile-shadow:0.06;--keo-node-shadow:0.07;--keo-stage:#fafafa;--keo-outline:rgba(10, 10, 10, 0.1)}\n:is(.dark,[data-theme=dark]) .kalos-enrichment-orbit{--keo-ring:rgba(255, 255, 255, 0.14);--keo-tile:#232326;--keo-edge:rgba(255, 255, 255, 0.08);--keo-sliver:#1a1a1c;--keo-icon:#c4c4c4;--keo-mark:#ededed;--keo-tile-shadow:0.4;--keo-node-shadow:0.4;--keo-stage:#1f1f21;--keo-outline:rgba(255, 255, 255, 0.07)}\n.kalos-enrichment-orbit {\n  position: relative;\n  width: 100%;\n  aspect-ratio: 3 / 2;\n  overflow: hidden;\n}\n.keo-art {\n  position: absolute;\n  inset: 0;\n  display: block;\n  width: 100%;\n  height: 100%;\n}\n\n/* Comets: one full turn around the center every 7 s */\n.keo-spin {\n  transform-origin: 160px 120px;\n  animation: keo-turn var(--keo-comet-period) linear infinite;\n}\n.keo-reverse { animation-direction: reverse; }\n\n/* Nodes: one orbit every 22 s, turned back around their own center to stay upright */\n.keo-orbit {\n  transform-origin: 160px 120px;\n  animation: keo-turn var(--keo-node-period) linear infinite;\n}\n.keo-upright {\n  transform-box: fill-box;\n  transform-origin: center;\n  animation: keo-turn var(--keo-node-period) linear infinite reverse;\n}\n@keyframes keo-turn {\n  from { transform: rotate(0deg); }\n  to { transform: rotate(360deg); }\n}\n";
