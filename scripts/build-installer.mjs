import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { cp, copyFile, mkdir, mkdtemp, readFile, readdir, rm, writeFile, chmod } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { blocks } from "../lib/blocks.ts";
import { catalog } from "../lib/catalog.ts";
import { visuals } from "../lib/visuals.ts";
import { templates } from "../lib/templates.ts";

const directory = resolve("packages/cli");
const pkg = JSON.parse(await readFile(join(directory, "package.json"), "utf8"));
const ossRegistryUrl = process.env.OSS_REGISTRY_URL || "https://kalos-ui.oss-cn-beijing.aliyuncs.com";
await writeFile(join(directory, "manifest.json"), JSON.stringify({
  registry: ossRegistryUrl.replace(/\/$/, ""),
  components: [...[...catalog, ...visuals].map(item => item.slug), ...[...blocks, ...templates].map(item => `kalos-${item.slug}`)],
}, null, 2) + "\n");
await chmod(join(directory, "bin/kalos-ui.mjs"), 0o755);
const temporary = await mkdtemp(join(tmpdir(), "kalos-installer-"));
try {
  const staging = join(temporary, "package");
  await mkdir(staging);
  for (const file of ["package.json", ...pkg.files]) {
    await cp(file === "LICENSE" ? file : join(directory, file), join(staging, file), { recursive: true });
  }
  const { stdout } = await promisify(execFile)("npm", ["pack", "--json", "--ignore-scripts", "--pack-destination", temporary], { cwd: staging });
  const [{ filename }] = JSON.parse(stdout);
  await mkdir("public/cli", { recursive: true });
  const output = `public/cli/kalos-ui-${pkg.version}.tgz`;
  await copyFile(join(temporary, filename), output);
  await Promise.all((await readdir("public/cli")).filter(name => /^kalos-ui-.*\.tgz$/.test(name) && name !== `kalos-ui-${pkg.version}.tgz`).map(name => rm(join("public/cli", name))));
  console.log(`Built interactive installer: ${output}`);
} finally {
  await rm(temporary, { recursive: true, force: true });
}
