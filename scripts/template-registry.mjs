import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import ts from "typescript";
import { templateFileTarget } from "../lib/template-source.ts";
import pkg from "../package.json" with { type: "json" };

async function directoryFiles(directory) {
  const entries = await readdir(directory, { recursive: true, withFileTypes: true });
  return entries.filter(entry => entry.isFile() && !entry.name.startsWith("."))
    .map(entry => join(entry.parentPath, entry.name)).sort();
}

async function resolveImport(from, specifier) {
  const path = specifier.startsWith("@/") ? specifier.slice(2) : join(dirname(from), specifier);
  for (const suffix of ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]) {
    if (await stat(path + suffix).then(entry => entry.isFile(), () => false)) return path + suffix;
  }
  throw new Error(`Missing registry import ${specifier} in ${from}`);
}

// Each template installs as a React component; the host owns its router and entry points.
export async function templateRegistryItem(template) {
  return reactRegistryItem(template, await directoryFiles(`components/templates/${template.slug}`));
}

export function demoRegistryItem(item, block = false) {
  const slug = item.slug.replace(/^kalos-/, "");
  const entry = `components/demos/${slug}/index.tsx`;
  const component = block ? `registry/kalos/blocks/${slug}/index.tsx` : `registry/kalos/kalos-${slug}.tsx`;
  return reactRegistryItem({ ...item, slug }, [entry, component], block ? "registry:block" : "registry:ui");
}

async function reactRegistryItem({ slug, english, description }, roots, demoType) {
  const targetFor = path => demoType && path.startsWith("registry/kalos/kalos-")
    ? path.replace("registry/kalos/", "@ui/") : templateFileTarget(path);
  const files = new Map();
  const packages = new Set();
  const add = (path, target) => {
    // registry:file is copied verbatim by shadcn. TypeScript needs its alias
    // and JSX transforms for host projects with their own components paths.
    const type = /\.tsx?$/.test(path) ? "registry:component" : "registry:file";
    files.set(target, { path, target, type });
  };

  for (const path of roots) add(path, targetFor(path));
  add("LICENSE", "@components/kalos-ui/LICENSE");

  // Map iteration includes files discovered through transitive imports.
  for (const { path } of files.values()) {
    if (!/\.(?:tsx?|css)$/.test(path)) continue;
    const source = await readFile(path, "utf8");
    if (demoType) {
      assert(!/from ["'](?:radix-ui|@radix-ui\/|react-aria-components)/.test(source), `${path}: unsupported primitive`);
      for (const [, asset] of source.matchAll(/["'(]\/([\w/-]+\.svg)["')]/g)) {
        add(`public/${asset}`, `public/${asset}`);
      }
    }
    const imports = path.endsWith(".css")
      ? [...source.matchAll(/@import\s+["']([^"']+)["']/g)].map(match => match[1])
      : ts.preProcessFile(source, true, true).importedFiles.map(file => file.fileName);
    for (const name of imports) {
      if (name === "@/lib/utils") {
        if (demoType) packages.add("cn");
        continue;
      }
      if (name.startsWith(".") || name.startsWith("@/")) {
        const local = await resolveImport(path, name);
        const target = targetFor(local);
        if (!files.has(target)) add(local, target);
      } else {
        packages.add(name.split("/").slice(0, name.startsWith("@") ? 2 : 1).join("/"));
      }
    }
  }
  const dependencies = [];
  const devDependencies = [];
  for (const name of [...packages].sort()) {
    if (["react", "react-dom"].includes(name)) continue;
    assert.notEqual(name, "next", `${slug} must install in any React host`);
    const version = pkg.dependencies[name];
    if (version) dependencies.push(`${name}@${version}`);
    const types = `@types/${name.replace(/^@/, "").replace("/", "__")}`;
    if (pkg.devDependencies[types]) devDependencies.push(`${types}@${pkg.devDependencies[types]}`);
    assert.ok(version || pkg.devDependencies[types], `Missing package for ${slug}: ${name}`);
  }
  return {
    name: `kalos-${slug}`, type: demoType ?? "registry:block", title: english, description,
    ...(demoType && { meta: { demo: roots[0] } }),
    dependencies, devDependencies, files: [...files.values()],
  };
}
