import cliPackage from "@/packages/cli/package.json";
import { site } from "@/lib/site";

const npmPackage = "kalosui";
const runners: Record<string, string> = {
  npm: "npx",
  pnpm: "pnpm dlx",
  yarn: "yarn dlx",
  bun: "bun x",
};

export type InstallationMode = "init" | "add";

export function installerCommand(origin: string, manager = "npm", slug = "kalos-all", mode: InstallationMode = "add", template?: string) {
  const component = slug.replace(/^kalos-/, "");
  const selection = mode === "init" ? ` init${template ? ` --template ${template}` : ""}` : component === "all" ? " add" : ` add ${component}`;
  const runner = runners[manager] || runners.npm;

  // For the production registry use the npm package name; for custom registries fall back to the hosted tgz.
  if (origin.replace(/\/$/, "") === site.url.replace(/\/$/, "")) {
    const localRegistry = "";
    return `${runner} ${npmPackage}@latest${selection}${localRegistry}`;
  }

  // Custom / self-hosted registry: keep tgz form with --registry flag.
  const tgzUrl = `${origin}/cli/kalos-ui-${cliPackage.version}.tgz`;
  const localRegistry = ` --registry ${origin}`;
  return `${runner} ${tgzUrl}${selection}${localRegistry}`;
}
