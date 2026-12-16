import { readFile, writeFile, mkdir, lstat, mkdtemp, rename, rm } from "node:fs/promises";
import { resolve, join, dirname } from "node:path";
import { request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";
import { connect as tlsConnect } from "node:tls";
import { URL as NodeURL } from "node:url";
import { execFileSync } from "node:child_process";
import prompts from "prompts";
import spawn from "cross-spawn";

function detectSystemProxy() {
  const env = process.env.HTTPS_PROXY || process.env.https_proxy || process.env.HTTP_PROXY || process.env.http_proxy;
  if (env) return env;
  if (process.platform === "darwin") {
    try {
      const out = execFileSync("scutil", ["--proxy"], { encoding: "utf8", timeout: 2000 });
      const httpsOn = /HTTPSEnable\s*:\s*1/.test(out);
      const httpsHost = out.match(/HTTPSProxy\s*:\s*(\S+)/)?.[1];
      const httpsPort = out.match(/HTTPSPort\s*:\s*(\d+)/)?.[1];
      if (httpsOn && httpsHost && httpsPort) return `http://${httpsHost}:${httpsPort}`;
      const httpOn = /HTTPEnable\s*:\s*1/.test(out);
      const httpHost = out.match(/HTTPProxy\s*:\s*(\S+)/)?.[1];
      const httpPort = out.match(/HTTPPort\s*:\s*(\d+)/)?.[1];
      if (httpOn && httpHost && httpPort) return `http://${httpHost}:${httpPort}`;
    } catch {}
  }
  return null;
}

function fetchViaTunnel(proxyUrl, target) {
  return new Promise((res, rej) => {
    const proxy = new NodeURL(proxyUrl);
    const req = httpRequest({
      host: proxy.hostname, port: parseInt(proxy.port) || 80,
      method: "CONNECT", path: `${target.hostname}:443`,
      headers: { host: `${target.hostname}:443` },
    });
    req.once("error", rej);
    req.once("connect", (_r, socket) => {
      const s = tlsConnect({ host: target.hostname, socket, servername: target.hostname, rejectUnauthorized: false }, () => {
        s.write(`GET ${target.pathname}${target.search} HTTP/1.1\r\nHost: ${target.hostname}\r\nConnection: close\r\n\r\n`);
        let raw = "";
        s.on("data", c => raw += c.toString());
        s.on("end", () => {
          const idx = raw.indexOf("\r\n\r\n");
          const status = parseInt(raw.split("\r\n")[0].split(" ")[1]);
          const body = raw.slice(idx + 4);
          res({ ok: status >= 200 && status < 300, status, json: () => JSON.parse(body) });
        });
      });
      s.once("error", rej);
    });
    req.end();
  });
}

function fetchDirect(target) {
  return new Promise((res, rej) => {
    let data = "";
    const r = httpsRequest({ host: target.hostname, path: target.pathname + target.search, headers: { host: target.hostname } }, (resp) => {
      resp.on("data", c => data += c);
      resp.on("end", () => res({ ok: resp.statusCode >= 200 && resp.statusCode < 300, status: resp.statusCode, json: () => JSON.parse(data) }));
    });
    r.once("error", rej);
    r.end();
  });
}

async function proxyFetch(urlStr) {
  const target = new NodeURL(urlStr);
  const proxyUrl = detectSystemProxy();
  if (proxyUrl) {
    return fetchViaTunnel(proxyUrl, target);
  }
  // Try direct first; if DNS fails, attempt to re-detect (env may have changed)
  try {
    return await fetchDirect(target);
  } catch (err) {
    if (err.code === "ENOTFOUND" || err.code === "ECONNREFUSED") {
      // Re-read env in case proxy was set after process start
      const retryProxy = process.env.HTTPS_PROXY || process.env.https_proxy || process.env.HTTP_PROXY || process.env.http_proxy;
      if (retryProxy) return fetchViaTunnel(retryProxy, target);
    }
    throw err;
  }
}

// ─── Scaffold templates (no shadcn / no GitHub clone) ────────────────────────

const CSS_VARS = `@import "tailwindcss";
@import "tw-animate-css";
@source "../components";

:root {
  --background: #ffffff;
  --foreground: rgba(0, 0, 0, 0.88);
  --card: #ffffff;
  --card-foreground: rgba(0, 0, 0, 0.88);
  --popover: #ffffff;
  --popover-foreground: rgba(0, 0, 0, 0.88);
  --primary: rgba(0, 0, 0, 0.88);
  --primary-foreground: #fcfcfc;
  --secondary: #ffffff;
  --secondary-foreground: rgba(0, 0, 0, 0.88);
  --muted: rgba(0, 0, 0, 0.04);
  --muted-foreground: rgba(0, 0, 0, 0.61);
  --accent: rgba(0, 0, 0, 0.045);
  --accent-foreground: #1f1f1f;
  --destructive: #c4320a;
  --border: #00000014;
  --input: rgba(0, 0, 0, 0.12);
  --ring: #1f1f1f;
  --radius: 0.75rem;
  --font-ui: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
}
.dark {
  --background: #161616;
  --foreground: rgba(255, 255, 255, 0.9);
  --card: #1c1c1e;
  --card-foreground: rgba(255, 255, 255, 0.9);
  --popover: #1f1f22;
  --popover-foreground: rgba(255, 255, 255, 0.9);
  --primary: rgba(255, 255, 255, 0.9);
  --primary-foreground: #161618;
  --secondary: #1c1c1e;
  --secondary-foreground: rgba(255, 255, 255, 0.9);
  --muted: rgba(255, 255, 255, 0.05);
  --muted-foreground: rgba(255, 255, 255, 0.62);
  --accent: rgba(255, 255, 255, 0.07);
  --accent-foreground: #ededed;
  --destructive: #ff8a7a;
  --border: #ffffff1a;
  --input: rgba(255, 255, 255, 0.16);
  --ring: #ededed;
}
`;

const COMPONENTS_JSON = (css, rsc) => JSON.stringify({
  "$schema": "https://ui.shadcn.com/schema.json",
  style: "base-nova",
  rsc,
  tsx: true,
  tailwind: { config: "", css, baseColor: "neutral", cssVariables: true, prefix: "" },
  iconLibrary: "lucide",
  rtl: false,
  aliases: { components: "@/components", utils: "@/lib/utils", ui: "@/components/ui", lib: "@/lib", hooks: "@/hooks" },
}, null, 2) + "\n";

const TSCONFIG_BASE = (extra = {}) => JSON.stringify({
  compilerOptions: {
    target: "ES2020",
    lib: ["dom", "dom.iterable", "esnext"],
    allowJs: true,
    skipLibCheck: true,
    strict: true,
    noEmit: true,
    esModuleInterop: true,
    module: "esnext",
    moduleResolution: "bundler",
    resolveJsonModule: true,
    isolatedModules: true,
    jsx: "react-jsx",
    paths: { "@/*": ["./*"] },
    ...extra,
  },
}, null, 2) + "\n";

function pkgJson(name, scripts, deps, devDeps) {
  return JSON.stringify({ name, version: "0.1.0", private: true, scripts, dependencies: deps, devDependencies: devDeps }, null, 2) + "\n";
}

// pnpm 10.16+ and pnpm 11 read build approvals from pnpm-workspace.yaml.
// Current releases use the `allowBuilds` map; older 10.x only knows the
// `onlyBuiltDependencies` array, so both are written.
const PNPM_WORKSPACE = `allowBuilds:
  esbuild: true
  "@tailwindcss/oxide": true
  "@parcel/watcher": true
onlyBuiltDependencies:
  - esbuild
  - "@tailwindcss/oxide"
  - "@parcel/watcher"
`;

const SHARED_DEPS = {
  "@base-ui/react": "^1.0.0",
  "class-variance-authority": "^0.7.1",
  "cn": "^0.2.5",
  "lucide-react": "^0.400.0",
  "react": "19.0.0",
  "react-dom": "19.0.0",
  "tailwindcss": "^4",
  "tw-animate-css": "^1.0.0",
  "typescript": "^5",
};

const TEMPLATES = {
  next: [
    { path: "package.json", content: pkgJson("my-app",
      { dev: "next dev", build: "next build", start: "next start" },
      { ...SHARED_DEPS, next: "^15.0.0" },
      { "@tailwindcss/postcss": "^4", "@types/node": "^20", "@types/react": "^19", "@types/react-dom": "^19" },
    )},
    { path: "pnpm-workspace.yaml", content: PNPM_WORKSPACE },
    { path: "tsconfig.json", content: JSON.stringify({
      compilerOptions: {
        target: "ES2017", lib: ["dom","dom.iterable","esnext"], allowJs: true, skipLibCheck: true,
        strict: true, noEmit: true, allowImportingTsExtensions: true, esModuleInterop: true,
        module: "esnext", moduleResolution: "bundler", resolveJsonModule: true, isolatedModules: true,
        jsx: "react-jsx", incremental: true, plugins: [{ name: "next" }], paths: { "@/*": ["./*"] },
      },
      include: ["next-env.d.ts", "**/*.ts", "**/*.tsx"],
      exclude: ["node_modules"],
    }, null, 2) + "\n" },
    { path: "next.config.ts", content: 'import type { NextConfig } from "next";\nconst config: NextConfig = {};\nexport default config;\n' },
    { path: "postcss.config.mjs", content: 'export default {\n  plugins: { "@tailwindcss/postcss": {} },\n};\n' },
    { path: "app/globals.css", content: CSS_VARS },
    { path: "app/layout.tsx", content: `import type { Metadata } from "next";\nimport "./globals.css";\nexport const metadata: Metadata = { title: "My App" };\nexport default function RootLayout({ children }: { children: React.ReactNode }) {\n  return <html lang="zh"><body style={{ fontFamily: "var(--font-ui)" }}>{children}</body></html>;\n}\n` },
    { path: "app/page.tsx", content: `import { KalosButton } from "@/components/ui/kalos-button";\n\nexport default function Home() {\n  return (\n    <main style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100vh", gap: "16px" }}>\n      <KalosButton>开始使用</KalosButton>\n      <p style={{ color: "var(--muted-foreground)", fontSize: "13px" }}>Kalos UI 已安装成功</p>\n    </main>\n  );\n}\n` },
    { path: "components.json", content: COMPONENTS_JSON("app/globals.css", true) },
    { path: "lib/utils.ts", content: `export { cn } from "cn";\n` },
  ],
  vite: [
    { path: "package.json", content: pkgJson("my-app",
      { dev: "vite", build: "vite build", preview: "vite preview" },
      { ...SHARED_DEPS },
      { "@types/react": "^19", "@types/react-dom": "^19", "@vitejs/plugin-react": "^4.0.0", "@tailwindcss/vite": "^4", vite: "^6.0.0" },
    )},
    { path: "pnpm-workspace.yaml", content: PNPM_WORKSPACE },
    { path: "tsconfig.json", content: TSCONFIG_BASE() },
    { path: "vite.config.ts", content: `import { defineConfig } from "vite";\nimport react from "@vitejs/plugin-react";\nimport tailwindcss from "@tailwindcss/vite";\nimport path from "path";\nexport default defineConfig({\n  plugins: [react(), tailwindcss()],\n  resolve: { alias: { "@": path.resolve(__dirname, ".") } },\n});\n` },
    { path: "index.html", content: `<!DOCTYPE html>\n<html lang="zh">\n  <head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>My App</title></head>\n  <body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body>\n</html>\n` },
    { path: "src/globals.css", content: CSS_VARS },
    { path: "src/main.tsx", content: `import "./globals.css";\nimport { StrictMode } from "react";\nimport { createRoot } from "react-dom/client";\nimport App from "./App";\ncreateRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);\n` },
    { path: "src/App.tsx", content: `import { KalosButton } from "@/components/ui/kalos-button";\n\nexport default function App() {\n  return (\n    <main style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100vh", gap: "16px" }}>\n      <KalosButton>开始使用</KalosButton>\n      <p style={{ color: "var(--muted-foreground)", fontSize: "13px" }}>Kalos UI 已安装成功</p>\n    </main>\n  );\n}\n` },
    { path: "components.json", content: COMPONENTS_JSON("src/globals.css", false) },
    { path: "lib/utils.ts", content: `export { cn } from "cn";\n` },
  ],
  "react-router": [
    { path: "package.json", content: pkgJson("my-app",
      { dev: "react-router dev", build: "react-router build", start: "serve -s build/client" },
      { ...SHARED_DEPS, "@react-router/node": "^7.0.0", "react-router": "^7.0.0", isbot: "^5", serve: "^14" },
      { "@react-router/dev": "^7.0.0", "@types/react": "^19", "@types/react-dom": "^19", "@tailwindcss/vite": "^4", vite: "^6.0.0" },
    )},
    { path: "pnpm-workspace.yaml", content: PNPM_WORKSPACE },
    { path: "tsconfig.json", content: JSON.stringify({
      ...JSON.parse(TSCONFIG_BASE()),
      include: ["app"],
      exclude: ["node_modules"],
    }, null, 2) + "\n" },
    { path: "react-router.config.ts", content: `import type { Config } from "@react-router/dev/config";\nexport default { ssr: false } satisfies Config;\n` },
    { path: "vite.config.ts", content: `import { defineConfig } from "vite";\nimport { reactRouter } from "@react-router/dev/vite";\nimport tailwindcss from "@tailwindcss/vite";\nimport path from "path";\nexport default defineConfig({\n  plugins: [reactRouter(), tailwindcss()],\n  resolve: { alias: { "@": path.resolve(__dirname, ".") } },\n});\n` },
    { path: "app/globals.css", content: CSS_VARS },
    { path: "app/root.tsx", content: `import { Outlet, Links, Meta, Scripts } from "react-router";\nimport "./globals.css";\nexport default function Root() {\n  return <html lang="zh"><head><meta charSet="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><Meta /><Links /></head><body style={{ fontFamily: "var(--font-ui)" }}><Outlet /><Scripts /></body></html>;\n}\n` },
    { path: "app/routes/home.tsx", content: `import { KalosButton } from "@/components/ui/kalos-button";\n\nexport default function Home() {\n  return (\n    <main style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100vh", gap: "16px" }}>\n      <KalosButton>开始使用</KalosButton>\n      <p style={{ color: "var(--muted-foreground)", fontSize: "13px" }}>Kalos UI 已安装成功</p>\n    </main>\n  );\n}\n` },
    { path: "app/routes.ts", content: `import { type RouteConfig, index } from "@react-router/dev/routes";\nexport default [index("routes/home.tsx")] satisfies RouteConfig;\n` },
    { path: "components.json", content: COMPONENTS_JSON("app/globals.css", false) },
    { path: "lib/utils.ts", content: `export { cn } from "cn";\n` },
  ],
};

async function writeTemplateFiles(files, dir) {
  for (const { path: filePath, content } of files) {
    const full = join(dir, filePath);
    await mkdir(dirname(full), { recursive: true });
    await writeFile(full, content, "utf8");
  }
}

export async function fetchRegistryItems(urls) {
  const items = [];
  for (const url of urls) {
    let res;
    try {
      res = await proxyFetch(url);
    } catch (err) {
      throw new Error(`无法获取注册表条目 ${url}：${err.message}`);
    }
    if (!res.ok) throw new Error(`无法获取注册表条目 ${url}：${res.status}`);
    items.push(await res.json());
  }
  return items;
}

export function planRegistryWrites(items, projectDir) {
  const files = [];
  const deps = new Set();
  const seen = new Set();
  for (const item of items) {
    for (const dep of item.dependencies || []) deps.add(dep);
    if (item.type === "registry:theme") continue; // theme handled separately
    for (const f of item.files || []) {
      if (seen.has(f.path)) continue;
      seen.add(f.path);
      // Template licenses belong alongside the library, never at the host's root.
      const targetPath = f.path === "LICENSE"
        ? "components/kalos-ui/LICENSE"
        : f.path.replace(/^registry\/kalos\//, "components/ui/");
      // Template imports must follow registry components into the host UI directory.
      const content = f.path.startsWith("components/templates/") && /\.tsx?$/.test(f.path)
        ? f.content.replace(/(from\s+["'])@\/registry\/kalos\//g, "$1@/components/ui/")
        : f.content;
      files.push({ path: join(projectDir, targetPath), content });
    }
  }
  return { files, dependencies: [...deps] };
}

export async function mergeThemeVars(projectDir, existingConfig, items) {
  // For add mode: inject CSS vars from theme items into existing globals.css if needed
  const themeItem = items.find(i => i.type === "registry:theme");
  if (!themeItem?.cssVars) return;
  const cssPath = existingConfig?.tailwind?.css;
  if (!cssPath) return;
  const full = join(projectDir, cssPath);
  try {
    const css = await readFile(full, "utf8");
    if (css.includes("--kalos-installed")) return; // already merged
    const { light = {}, dark = {} } = themeItem.cssVars;
    const toVars = (obj) => Object.entries(obj).map(([k, v]) => `  --${k}: ${v};`).join("\n");
    const patch = `\n/* Kalos UI */\n:root {\n  --kalos-installed: 1;\n${toVars(light)}\n}\n.dark {\n${toVars(dark)}\n}\n`;
    await writeFile(full, css + patch, "utf8");
  } catch { /* non-fatal if css file not found */ }
}

export async function mergeDependencies(pkgPath, deps) {
  try {
    const pkg = JSON.parse(await readFile(pkgPath, "utf8"));
    const existing = { ...pkg.dependencies, ...pkg.devDependencies };
    const added = new Map();
    for (const spec of deps) {
      // The first @ in a scoped package belongs to its name.
      const separator = spec.indexOf("@", 1);
      const name = separator === -1 ? spec : spec.slice(0, separator);
      if (Object.hasOwn(existing, name)) continue;
      if (separator !== -1) added.set(name, spec.slice(separator + 1));
      else if (!added.has(name)) added.set(name, "latest");
    }
    if (!added.size) return [];
    pkg.dependencies = { ...pkg.dependencies, ...Object.fromEntries(added) };
    await writeFile(pkgPath, JSON.stringify(pkg, null, 2) + "\n", "utf8");
    return [...added.keys()];
  } catch { return []; }
}

function installCommand(manager) {
  const cmds = { npm: ["npm", ["install"]], pnpm: ["pnpm", ["install"]], yarn: ["yarn", []], bun: ["bun", ["install"]] };
  const [command, args] = cmds[manager] || cmds.npm;
  return { command, args, manager };
}

export const manifest = JSON.parse(await readFile(new URL("../manifest.json", import.meta.url), "utf8"));
function requireBase(value) {
  if (value !== undefined && value !== "base" && value !== "base-ui") {
    throw new Error("Kalos UI 仅支持 Base UI；--base 可省略或设为 base。");
  }
  return "base";
}
const frameworks = [
  { value: "next", title: "Next.js" },
  { value: "vite", title: "React + Vite" },
  { value: "react-router", title: "React Router" },
];
const frameworkOptions = frameworks.map(item => item.value).join("、");
const managers = ["npm", "pnpm", "yarn", "bun"];

async function readJson(path, required = false) {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT" && !required) return undefined;
    if (error.code === "ENOENT") throw new Error("请在已有 React 项目根目录执行 add，或使用 init 创建前端项目。");
    throw new Error(`无法读取 ${path}：${error.message}`);
  }
}

async function exists(path) {
  try { await lstat(path); return true; } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
}

export function detectBase(config, pkg) {
  const style = config?.style || "";
  for (const base of ["base", "radix", "aria"]) if (style.startsWith(`${base}-`)) return base;
  if (["default", "new-york"].includes(style)) return "radix";
  const deps = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies };
  const detected = [
    deps["@base-ui/react"] && "base",
    deps["react-aria-components"] && "aria",
    (deps["radix-ui"] || Object.keys(deps).some((key) => key.startsWith("@radix-ui/"))) && "radix",
  ].filter(Boolean);
  return detected.length === 1 ? detected[0] : undefined;
}

function unsupportedFramework(pkg) {
  const deps = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies };
  return ["@tanstack/react-start", "laravel-vite-plugin", "astro"].some(key => deps[key]);
}

export function detectFramework(pkg) {
  const deps = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies };
  if (unsupportedFramework(pkg)) return undefined;
  if (deps.next) return "next";
  if (["@react-router/dev", "react-router", "react-router-dom"].some((key) => deps[key])) return "react-router";
  const react = ["react", "@vitejs/plugin-react", "@vitejs/plugin-react-swc"].some((key) => deps[key]);
  if (react && (deps.vite || deps["@vitejs/plugin-react"] || deps["@vitejs/plugin-react-swc"])) return "vite";
  return undefined;
}

export async function detectManager(cwd, pkg) {
  const declared = pkg.packageManager?.split("@")[0];
  if (["npm", "pnpm", "yarn", "bun"].includes(declared)) return declared;
  for (const [file, manager] of [["pnpm-lock.yaml", "pnpm"], ["yarn.lock", "yarn"], ["bun.lock", "bun"], ["bun.lockb", "bun"], ["package-lock.json", "npm"]]) {
    if (await exists(join(cwd, file))) return manager;
  }
  return "npm";
}

export async function choose({ message, choices, initial = 0 }) {
  const answer = await prompts({ type: "select", name: "value", message, choices, initial }, {
    onCancel() { throw Object.assign(new Error("已取消安装"), { code: "CANCELLED" }); },
  });
  if (answer.value === undefined) throw Object.assign(new Error("已取消安装"), { code: "CANCELLED" });
  return answer.value;
}

export async function input({ message, initial, validate }) {
  const answer = await prompts({ type: "text", name: "value", message, initial, validate }, {
    onCancel() { throw Object.assign(new Error("已取消安装"), { code: "CANCELLED" }); },
  });
  if (answer.value === undefined) throw Object.assign(new Error("已取消安装"), { code: "CANCELLED" });
  return answer.value;
}



export async function selectMode(options = {}, hooks = {}) {
  if (options.mode) {
    if (!["init", "add"].includes(options.mode)) throw new Error("安装方式仅支持 init 或 add。");
    return options.mode;
  }
  const interactive = hooks.interactive ?? Boolean(process.stdin.isTTY && process.stdout.isTTY);
  const hasProject = await exists(join(resolve(options.cwd || process.cwd()), "package.json"));
  if (!interactive) {
    if (hasProject) return "add";
    throw new Error("新建项目请使用 init，并指定 --template 和 --name。");
  }
  return (hooks.choose || choose)({
    message: "选择安装方式",
    choices: [{ title: "新建项目", value: "init" }, { title: "安装到已有项目", value: "add" }],
    initial: hasProject ? 1 : 0,
  });
}

function registryNames(requested) {
  const allowed = new Set([...manifest.components, "kalos-all", "kalos-theme"]);
  const components = [...new Set((requested?.length ? requested : ["all"]).map((name) => name.startsWith("kalos-") ? name : `kalos-${name}`))];
  for (const name of components) if (!allowed.has(name)) throw new Error(`未知组件或模版 ${name}。可安装：${[...allowed].join(", ")}`);
  return components;
}

function registryOrigin(value) {
  const url = new URL(value || manifest.registry);
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error("--registry 必须是 http(s) 站点地址。");
  }
  return url.href.replace(/\/$/, "");
}

function validateName(value) {
  return typeof value === "string" && value.length <= 128 && /^[a-z0-9][a-z0-9._-]*$/.test(value) && value !== "node_modules"
    ? true
    : "项目名使用小写字母、数字、连字符、下划线或点，不能包含目录路径。";
}

async function createProjectPlan(options, hooks) {
  const cwd = resolve(options.cwd || process.cwd());
  if (!await exists(cwd)) throw new Error("--cwd 指定的父目录不存在。");
  const interactive = hooks.interactive ?? Boolean(process.stdin.isTTY && process.stdout.isTTY);
  const select = hooks.choose || choose;
  const registry = registryOrigin(options.registry);
  const components = registryNames(options.components?.length ? options.components : ["kalos-button"]);
  if (!components.includes("kalos-theme")) components.push("kalos-theme");
  let framework = options.template || options.framework;
  if (!framework && interactive) framework = await select({ message: "选择前端脚手架", choices: frameworks });
  if (!frameworks.some((item) => item.value === framework)) throw new Error("新建项目请通过 --template next、vite 或 react-router 选择脚手架。");
  const base = requireBase(options.base);
  let name = options.name;
  if (name === undefined && interactive) name = await (hooks.input || input)({ message: "项目名称", initial: "my-app", validate: validateName });
  if (name === undefined) throw new Error("新建项目请通过 --name 指定项目名称。");
  const valid = validateName(name);
  if (valid !== true) throw new Error(valid);
  const projectDir = join(cwd, name);
  if (await exists(projectDir)) throw new Error(`目标目录 ${projectDir} 已存在。请选择新的项目名，或使用 add 安装到已有项目。`);
  let manager = options.packageManager;
  if (manager === undefined && interactive) manager = await select({ message: "选择包管理器", choices: managers.map(value => ({ title: value, value })) });
  manager ??= "npm";
  if (!managers.includes(manager)) throw new Error("--package-manager 仅支持 npm、pnpm、yarn 或 bun。");
  const urls = components.map(component => `${registry}/r/${component}.json`);
  return {
    mode: "init", cwd, projectDir, name, framework, base, manager, registry, components, urls,
    commands: [installCommand(manager)],
  };
}

export async function createInstallPlan(options = {}, hooks = {}) {
  if (options.mode === "init") return createProjectPlan(options, hooks);
  if (options.mode && options.mode !== "add") throw new Error("安装方式仅支持 init 或 add。");
  if (options.template || options.name || options.packageManager) throw new Error("--template、--name 和 --package-manager 用于 init；已有项目请直接使用 add。");
  const cwd = resolve(options.cwd || process.cwd());
  const pkg = await readJson(join(cwd, "package.json"), true);
  const config = await readJson(join(cwd, "components.json"));
  const select = hooks.choose || choose;
  const interactive = hooks.interactive ?? Boolean(process.stdin.isTTY && process.stdout.isTTY);
  const components = registryNames(options.components);
  const detectedFramework = detectFramework(pkg);
  const deps = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies };
  if (config?.style?.startsWith("reka-") || (!detectedFramework && ["vue", "nuxt", "@vitejs/plugin-vue", "@astrojs/vue"].some((key) => deps[key]))) {
    throw new Error("当前版本提供 React 组件，不再支持 Vue / Nuxt。");
  }
  if (unsupportedFramework(pkg)) throw new Error("当前安装器仅支持 Next.js、Vite 和 React Router 项目。");
  let framework = options.framework || detectedFramework;
  if (!framework) {
    if (!interactive) throw new Error(`无法识别 React 项目，请通过 --framework ${frameworkOptions} 指定。`);
    framework = await select({ message: "你的项目使用什么框架？", choices: frameworks });
  }
  if (!frameworks.some((item) => item.value === framework)) throw new Error(`--framework 仅支持 ${frameworkOptions}。`);

  const base = requireBase(options.base);
  const current = detectBase(config, pkg);
  if (current && current !== base) {
    const label = current === "radix" ? "Radix UI" : "React Aria";
    throw new Error(`当前项目已配置 ${label}，Kalos UI 仅支持 Base UI。请先完成基础库迁移，再运行安装器。`);
  }
  if (config && !current) throw new Error("无法确认现有 components.json 使用 Base UI。请先将项目迁移并配置为 base-* 风格，再运行安装器。");

  const registry = registryOrigin(options.registry);
  const manager = await detectManager(cwd, pkg);
  const urls = components.map((name) => `${registry}/r/${name}.json`);
  return { mode: "add", cwd, framework, base, manager, registry, components, urls, config, commands: [installCommand(manager)] };
}

export function runCommand({ command, args, manager }, cwd) {
  return new Promise((done, reject) => {
    const baseEnv = { ...process.env };
    delete baseEnv.npm_config_allow_scripts;
    const child = spawn(command, args, {
      cwd, stdio: "inherit",
      env: { ...baseEnv, SHADCN_GITHUB_URL: "https://gitee.com/shadcn-ui/ui.git", ...(manager ? { npm_config_user_agent: `${manager}/kalos-ui` } : {}) },
    });
    child.once("error", reject);
    child.once("close", (code, signal) => {
      if (code === 0) done();
      else reject(Object.assign(new Error(signal ? `安装已中断（${signal}）。` : `安装命令退出，状态码 ${code}。`), { exitCode: code || 1 }));
    });
  });
}

export async function install(options = {}, hooks = {}) {
  const plan = await createInstallPlan(options, hooks);
  const log = hooks.log || console.log;
  log(`\nKalos UI · ${frameworks.find((item) => item.value === plan.framework).title} · Base UI\n`);
  if (plan.mode === "init") log(`新建项目：${plan.projectDir}\n`);
  let staging;
  try {
    let target;
    if (!options.dryRun) {
      if (plan.mode === "init") {
        staging = await mkdtemp(join(plan.cwd, ".kalos-init-"));
        target = join(staging, plan.name);
        await mkdir(target, { recursive: true });
        await writeTemplateFiles(TEMPLATES[plan.framework], target);
        log(`写入 ${plan.framework} 脚手架模板`);
      } else {
        target = plan.cwd;
      }
      const items = await (hooks.fetchRegistry || fetchRegistryItems)(plan.urls);
      const { files, dependencies } = planRegistryWrites(items, target);
      for (const file of files) {
        await mkdir(dirname(file.path), { recursive: true });
        await writeFile(file.path, file.content, "utf8");
      }
      log(`写入 ${files.length} 个组件文件`);
      await mergeThemeVars(target, plan.config, items);
      const added = await mergeDependencies(join(target, "package.json"), dependencies);
      if (added.length) log(`新增依赖：${added.join(", ")}`);
    } else if (plan.mode === "init") {
      log(`将创建 ${plan.framework} 脚手架并写入注册表中的组件文件`);
    }
    for (const command of plan.commands) {
      log([command.command, ...command.args.map((arg) => /\s/.test(arg) ? JSON.stringify(arg) : arg)].join(" "));
      if (!options.dryRun) await (hooks.run || runCommand)(command, target);
    }
    if (staging) {
      if (await exists(plan.projectDir)) throw new Error(`目标目录 ${plan.projectDir} 已存在，未覆盖。`);
      await rename(join(staging, plan.name), plan.projectDir);
    }
  } finally {
    if (staging) await rm(staging, { recursive: true, force: true });
  }
  log(options.dryRun ? "\n预览完成，未修改项目。" : plan.mode === "init" ? `\n项目已创建：${plan.projectDir}\n进入项目后运行 ${plan.manager === "npm" ? "npm run" : plan.manager} dev。` : "\nKalos UI 安装完成。");
  return plan;
}
