#!/usr/bin/env node
/**
 * 将注册表文件同步到 GitHub 仓库（https://github.com/BuGuangshuo/kalos-registry）
 * 组件 JSON 通过 jsDelivr CDN 分发：https://cdn.jsdelivr.net/gh/BuGuangshuo/kalos-registry@main/r/...
 *
 * 用法：node scripts/sync-registry.mjs
 * 或：  pnpm registry:sync
 */

import { execSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { mkdtempSync } from "node:fs";

const REGISTRY_REPO = "https://github.com/BuGuangshuo/kalos-registry.git";
const ROOT = resolve(import.meta.dirname, "..");
const PUBLIC_R = join(ROOT, "public", "r");

function run(cmd, cwd, env) {
  execSync(cmd, { cwd, stdio: "inherit", env: { ...process.env, ...env } });
}

// gh CLI が認証トークンを提供するので HTTPS で push できる
let repoWithAuth = REGISTRY_REPO;
try {
  const token = execSync("gh auth token", { encoding: "utf8" }).trim();
  repoWithAuth = REGISTRY_REPO.replace("https://", `https://${token}@`);
} catch {
  console.error("警告：gh CLI 未登录，将尝试不带 token 推送。");
}

const tmpDir = mkdtempSync(join(tmpdir(), "kalos-registry-"));
console.log("克隆 kalos-registry 到临时目录…");
try {
  run(`git clone --depth 1 ${repoWithAuth} .`, tmpDir);
} catch {
  run("git init -b main", tmpDir);
  run(`git remote add origin ${repoWithAuth}`, tmpDir);
}

// 清空旧文件（保留 .git）
const rDir = join(tmpDir, "r");
if (existsSync(rDir)) rmSync(rDir, { recursive: true, force: true });
mkdirSync(rDir, { recursive: true });

// 复制注册表文件
cpSync(PUBLIC_R, rDir, { recursive: true });
for (const f of ["registry.json", "registry-base-ui.json"]) {
  const src = join(ROOT, "public", f);
  if (existsSync(src)) cpSync(src, join(tmpDir, f));
}

writeFileSync(join(tmpDir, "index.html"), `<!doctype html>
<html><head><meta charset="utf-8"><title>Kalos UI Registry</title></head>
<body><p>Kalos UI component registry — <a href="https://kalosui.vercel.app">kalosui.vercel.app</a></p></body>
</html>`);

run("git config user.email 'ci@kalosui.vercel.app'", tmpDir);
run("git config user.name 'Kalos UI CI'", tmpDir);
run("git add -A", tmpDir);

const date = new Date().toISOString().slice(0, 10);
try {
  run(`git commit -m "sync: registry ${date}"`, tmpDir);
} catch {
  console.log("无变更，跳过提交。");
  rmSync(tmpDir, { recursive: true, force: true });
  process.exit(0);
}

run(`git push ${repoWithAuth} HEAD:main --force`, tmpDir);

rmSync(tmpDir, { recursive: true, force: true });
console.log("\n✓ 注册表已同步到 GitHub。");
console.log("  CDN 地址：https://cdn.jsdelivr.net/gh/BuGuangshuo/kalos-registry@main");
console.log("  jsDelivr 会在几分钟内更新缓存。");
