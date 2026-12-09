#!/usr/bin/env node
/**
 * 将注册表文件同步到阿里云 OSS（公共读）
 * 需要环境变量：OSS_ACCESS_KEY_ID, OSS_ACCESS_KEY_SECRET, OSS_REGION, OSS_BUCKET
 *
 * 用法：node scripts/sync-oss.mjs
 * 或：  pnpm registry:sync:oss
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { createHmac, createHash } from "node:crypto";
import { request } from "node:https";

const ROOT = resolve(import.meta.dirname, "..");
const PUBLIC = join(ROOT, "public");

const accessKeyId = process.env.OSS_ACCESS_KEY_ID;
const accessKeySecret = process.env.OSS_ACCESS_KEY_SECRET;
const region = process.env.OSS_REGION;
const bucket = process.env.OSS_BUCKET;

if (!accessKeyId || !accessKeySecret || !region || !bucket) {
  console.log("未配置 OSS 环境变量，跳过同步（Vercel 部署时自动执行）。");
  process.exit(0);
}

const host = `${bucket}.${region}.aliyuncs.com`;

function md5Base64(buf) {
  return createHash("md5").update(buf).digest("base64");
}

function ossSign(method, md5, contentType, date, resource) {
  const str = [method, md5, contentType, date, "", resource].join("\n");
  return createHmac("sha1", accessKeySecret).update(str).digest("base64");
}

function putObject(ossKey, buf, contentType) {
  return new Promise((res, rej) => {
    const md5 = md5Base64(buf);
    const date = new Date().toUTCString();
    const resource = `/${bucket}/${ossKey}`;
    const sig = ossSign("PUT", md5, contentType, date, resource);
    const req = request({
      hostname: host,
      path: `/${ossKey}`,
      method: "PUT",
      headers: {
        "Content-Type": contentType,
        "Content-Length": buf.length,
        "Content-Md5": md5,
        "Date": date,
        "Authorization": `OSS ${accessKeyId}:${sig}`,
      },
    }, (resp) => {
      let body = "";
      resp.on("data", c => body += c);
      resp.on("end", () => {
        if (resp.statusCode >= 200 && resp.statusCode < 300) res();
        else rej(new Error(`PUT ${ossKey} → ${resp.statusCode}: ${body.slice(0, 300)}`));
      });
    });
    req.once("error", rej);
    req.end(buf);
  });
}

function mimeOf(name) {
  if (name.endsWith(".json")) return "application/json";
  if (name.endsWith(".html")) return "text/html";
  return "application/octet-stream";
}

function collectFiles(dir, prefix = "") {
  const result = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const key = prefix ? `${prefix}/${entry}` : entry;
    if (statSync(full).isDirectory()) result.push(...collectFiles(full, key));
    else result.push({ full, ossKey: key });
  }
  return result;
}

const files = [];

// public/r/** → r/**
const rDir = join(PUBLIC, "r");
for (const f of collectFiles(rDir, "r")) files.push(f);

// public/registry*.json → registry*.json
for (const name of readdirSync(PUBLIC)) {
  if (/^registry.*\.json$/.test(name)) files.push({ full: join(PUBLIC, name), ossKey: name });
}

console.log(`准备上传 ${files.length} 个文件到 ${host}`);

let ok = 0, fail = 0;
for (const { full, ossKey } of files) {
  try {
    const buf = readFileSync(full);
    await putObject(ossKey, buf, mimeOf(ossKey));
    process.stdout.write(`  ✓ ${ossKey}\n`);
    ok++;
  } catch (err) {
    process.stderr.write(`  ✗ ${ossKey}: ${err.message}\n`);
    fail++;
  }
}

console.log(`\n上传完成：${ok} 成功，${fail} 失败。`);
if (fail > 0) process.exit(1);
