import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, readFile, readdir, rm, access } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { planRegistryWrites, createInstallPlan, detectFramework, install, selectMode } from "../lib/installer.mjs";

// Mock registry items returned by fetchRegistry hook
const mockItems = (extra = []) => [
  { type: "registry:theme", cssVars: { light: { "kalos-color": "#fff" }, dark: { "kalos-color": "#000" } }, files: [] },
  ...extra,
];

const mockFetch = (items = mockItems()) => async () => items;

async function project(t, { framework = "next", style, manager = "npm", dependencies, config = {} } = {}) {
  const cwd = await mkdtemp(join(tmpdir(), "kalos-cli-test-"));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  await writeFile(join(cwd, "package.json"), JSON.stringify({
    name: "consumer",
    packageManager: `${manager}@1.0.0`,
    dependencies: dependencies ?? { [framework]: "latest" },
  }));
  if (style) await writeFile(join(cwd, "components.json"), JSON.stringify({ style, aliases: { ui: "@/my-ui" }, ...config }));
  return cwd;
}

test("interactive and noninteractive installs default to Base UI without a library prompt", async t => {
  const cwd = await project(t);
  for (const interactive of [true, false]) {
    const plan = await createInstallPlan({ cwd, registry: "http://localhost:3000" }, {
      interactive, choose: () => assert.fail("must not prompt for a primitive"),
    });
    assert.equal(plan.base, "base");
    assert.equal(plan.commands.length, 1);
    assert.ok(plan.urls.includes("http://localhost:3000/r/kalos-all.json"));
    await assert.rejects(access(join(cwd, "components.json")));
  }
});

test("configured Base UI projects preserve theme and aliases and only add requested components", async t => {
  const cwd = await project(t, { style: "base-nova", manager: "pnpm" });
  const before = await readFile(join(cwd, "components.json"), "utf8");
  const plan = await createInstallPlan({ cwd, components: ["button", "kalos-card"] }, {
    interactive: true, choose: () => assert.fail("must not prompt for a primitive"),
  });
  assert.equal(plan.commands.length, 1);
  assert.equal(plan.commands[0].command, "pnpm");
  assert.ok(plan.urls.some(arg => arg.endsWith("/r/kalos-button.json")));
  assert.ok(plan.urls.some(arg => arg.endsWith("/r/kalos-card.json")));
  assert.equal(await readFile(join(cwd, "components.json"), "utf8"), before);
});

test("workflow template keeps the host license and resolves versioned registry dependencies", async t => {
  const cwd = await project(t, { dependencies: { next: "latest", react: "19.0.0", cn: "^0.2.4" } });
  await writeFile(join(cwd, "LICENSE"), "host");
  await install({ cwd, components: ["agent-workflow-builder"] }, {
    log() {},
    fetchRegistry: async urls => {
      assert.equal(urls.length, 1);
      assert.ok(urls[0].endsWith("/r/kalos-agent-workflow-builder.json"));
      return [{
        files: [{ path: "LICENSE", target: "@components/kalos-ui/LICENSE", content: "template" }],
        dependencies: ["@base-ui/react", "@base-ui/react@^1.9.0", "cn@^0.2.5", "d3-scale@4.0.3"],
      }];
    },
    run: async () => {},
  });
  const { dependencies } = JSON.parse(await readFile(join(cwd, "package.json"), "utf8"));
  assert.deepEqual(dependencies, {
    next: "latest", react: "19.0.0", cn: "^0.2.4", "@base-ui/react": "^1.9.0", "d3-scale": "4.0.3",
  });
  assert.equal(await readFile(join(cwd, "LICENSE"), "utf8"), "host");
  assert.equal(await readFile(join(cwd, "components/kalos-ui/LICENSE"), "utf8"), "template");
});

test("Next.js, Vite and React Router install the same numbered template alongside components", async t => {
  for (const [framework, dependencies] of integrations) {
    const cwd = await project(t, { style: "base-nova", dependencies });
    const registry = "http://localhost:3000";
    const plan = await createInstallPlan({ cwd, registry, components: ["button", "dashboard-analytics", "kalos-dashboard-analytics"] });
    assert.equal(plan.framework, framework);
    assert.deepEqual(plan.components, ["kalos-button", "kalos-dashboard-analytics"]);
    assert.equal(plan.commands.length, 1);
    assert.ok(plan.urls.some(u => u.endsWith(`/r/kalos-button.json`)));
    assert.ok(plan.urls.some(u => u.endsWith(`/r/kalos-dashboard-analytics.json`)));
    assert.deepEqual((await createInstallPlan({ cwd })).components, ["kalos-all"]);
  }
});

for (const [style, label] of [["radix-nova", "Radix UI"], ["new-york", "Radix UI"], ["aria-nova", "React Aria"]]) {
  test(`retired ${style} configuration is rejected before commands run`, async t => {
    const cwd = await project(t, { style });
    const before = await readFile(join(cwd, "components.json"), "utf8");
    await assert.rejects(install({ cwd }, { interactive: false, fetchRegistry: mockFetch(), run: () => assert.fail("must not install") }), new RegExp(label));
    assert.equal(await readFile(join(cwd, "components.json"), "utf8"), before);
  });
}

for (const base of ["radix", "aria", "react-aria", "unknown"]) {
  test(`retired or invalid --base ${base} is rejected for both modes`, async t => {
    const cwd = await project(t);
    for (const mode of ["init", "add"]) {
      await assert.rejects(install({ mode, cwd, template: mode === "init" ? "vite" : undefined, name: mode === "init" ? "new-app" : undefined, base }, { interactive: false, fetchRegistry: mockFetch(), run: () => assert.fail("must not install") }), /仅支持 Base UI/);
    }
  });
}

test("unrecognized existing component configuration is not silently migrated", async t => {
  const cwd = await project(t, { style: "custom" });
  await assert.rejects(createInstallPlan({ cwd }), /无法确认/);
});

const integrations = [
  ["next", { react: "latest", next: "latest" }],
  ["vite", { react: "latest", vite: "latest", "@vitejs/plugin-react": "latest" }],
  ["react-router", { react: "latest", vite: "latest", "react-router": "latest", "@react-router/dev": "latest" }],
];

for (const [framework, dependencies] of integrations) {
  for (const [base] of [["base", "base-ui"]]) {
    test(`${framework} initializes and installs ${base} with the matching template`, async (t) => {
      const cwd = await project(t, { dependencies });
      const plan = await createInstallPlan({ cwd, base, components: ["button", "dialog"] }, { interactive: false });
      assert.equal(plan.framework, framework);
      assert.equal(plan.base, base);
      assert.equal(plan.commands.length, 1);
      assert.ok(plan.urls.some(u => u.endsWith(`/r/kalos-button.json`)));
      assert.ok(plan.urls.some(u => u.endsWith(`/r/kalos-dialog.json`)));
      await assert.rejects(access(join(cwd, "components.json")));
    });
  }

  test(`${framework} preserves a configured project's aliases, CSS path, RSC and base`, async (t) => {
    const cwd = await project(t, {
      dependencies,
      style: "base-nova",
      config: { rsc: framework === "next", aliases: { ui: "~/shared/ui" }, tailwind: { css: "app/app.css" } },
    });
    const before = await readFile(join(cwd, "components.json"), "utf8");
    let ran = 0;
    await install({ cwd, components: ["input"] }, {
      interactive: false,
      log() {},
      fetchRegistry: mockFetch([{ type: "registry:ui", files: [{ path: "components/ui/kalos-input.tsx", content: "// input" }], dependencies: [] }]),
      run: async (command, directory) => {
        ran++;
        assert.equal(directory, cwd);
        assert.equal(command.command, framework === "next" ? "npm" : (framework === "vite" ? "npm" : "npm"));
      },
    });
    assert.equal(ran, 1);
    assert.equal(await readFile(join(cwd, "components.json"), "utf8"), before);
    await assert.rejects(createInstallPlan({ cwd, base: "radix" }), /仅支持 Base UI/);
  });
}

test("detection handles SWC, router library mode and peer dependencies without classifying every Vite project as React", () => {
  assert.equal(detectFramework({ devDependencies: { "@vitejs/plugin-react-swc": "latest" } }), "vite");
  assert.equal(detectFramework({ dependencies: { react: "latest", "react-router-dom": "latest" } }), "react-router");
  assert.equal(detectFramework({ peerDependencies: { react: "latest", next: "latest" } }), "next");
  assert.equal(detectFramework({ peerDependencies: { react: "latest" } }), undefined);
  assert.equal(detectFramework({ dependencies: { react: "latest", next: "latest", "react-router": "latest" } }), "next");
  assert.equal(detectFramework({ devDependencies: { vite: "latest", "@vitejs/plugin-vue": "latest" } }), undefined);
  assert.equal(detectFramework({ devDependencies: { vite: "latest" } }), undefined);
});

for (const framework of ["next", "vite", "react-router"]) {
  test(`--framework ${framework} supports projects with dependencies managed outside the package`, async (t) => {
    const cwd = await project(t, { dependencies: {} });
    const plan = await createInstallPlan({ cwd, framework, base: "base" }, { interactive: false });
    assert.equal(plan.framework, framework);
  });
}

for (const framework of ["vue", "nuxt"]) {
  test(`${framework} projects are rejected before prompting or running commands, including with an override`, async (t) => {
    const cwd = await project(t, { framework });
    for (const override of [undefined, "vite"]) {
      await assert.rejects(install({ cwd, framework: override, base: "base" }, {
        interactive: true,
        choose: async () => assert.fail("unsupported projects must not prompt"),
        fetchRegistry: mockFetch(),
        run: async () => assert.fail("unsupported projects must not install"),
      }), /不再支持 Vue/);
    }
    await assert.rejects(access(join(cwd, "components.json")));
  });
}

test("retired configuration and unsupported framework flags cannot install React over another framework", async (t) => {
  const retired = await project(t, { style: "reka-nova" });
  await assert.rejects(createInstallPlan({ cwd: retired, framework: "vite", base: "base" }), /不再支持 Vue/);
  const cwd = await project(t);
  for (const framework of ["react", "vue", "svelte", "start", "laravel", "astro"]) {
    await assert.rejects(createInstallPlan({ cwd, framework, base: "base" }), /--framework 仅支持/);
  }
});

test("dry-run only describes actions, including when the project path contains spaces", async (t) => {
  const directory = await project(t);
  const cwd = join(directory, "my app");
  await mkdir(cwd);
  const { copyFile } = await import("node:fs/promises");
  await copyFile(join(directory, "package.json"), join(cwd, "package.json"));
  const output = [];
  const plan = await install({ cwd, base: "base", dryRun: true }, {
    interactive: false,
    fetchRegistry: mockFetch(),
    run: async () => assert.fail("dry-run must not spawn commands"),
    log: (line) => output.push(line),
  });
  assert.equal(plan.cwd, cwd);
  assert.ok(output.at(-1).includes("未修改项目"));
  await assert.rejects(access(join(cwd, "components.json")));
});

test("unknown components and invalid registry addresses fail before installation", async (t) => {
  const cwd = await project(t);
  await assert.rejects(createInstallPlan({ cwd, base: "base", components: ["not-a-component"] }), /未知组件/);
  await assert.rejects(createInstallPlan({ cwd, base: "base", registry: "file:///tmp/components" }), /http/);
});

for (const template of ["next", "vite", "react-router"]) {
  for (const [base] of [["base", "base-ui"]]) {
    test(`init creates a ${template} / ${base} plan with the full library and theme`, async (t) => {
      const cwd = await project(t);
      const plan = await createInstallPlan({ mode: "init", cwd, template, base, name: "my-app", registry: "http://localhost:3000" }, { interactive: false });
      assert.equal(plan.mode, "init");
      assert.equal(plan.projectDir, join(cwd, "my-app"));
      assert.equal(plan.framework, template);
      assert.equal(plan.commands.length, 1);
      assert.ok(plan.urls.includes(`http://localhost:3000/r/kalos-button.json`));
      assert.ok(plan.urls.includes(`http://localhost:3000/r/kalos-theme.json`));
      await assert.rejects(access(plan.projectDir));
    });
  }
}

test("interactive init collects scaffold, project name and package manager before writing anything", async (t) => {
  const cwd = await project(t);
  const questions = [];
  const plan = await createInstallPlan({ mode: "init", cwd }, {
    interactive: true,
    choose: async question => {
      questions.push(question.message);
      if (question.message === "选择前端脚手架") assert.deepEqual(question.choices.map(choice => choice.value), ["next", "vite", "react-router"]);
      return { "选择前端脚手架": "vite", "选择包管理器": "pnpm" }[question.message];
    },
    input: async question => { questions.push(question.message); return "my-project"; },
  });
  assert.deepEqual(questions, ["选择前端脚手架", "项目名称", "选择包管理器"]);
  assert.equal(plan.commands[0].command, "pnpm");
  assert.equal(plan.base, "base");
  assert.deepEqual(await readdir(cwd), ["package.json"]);
});

test("React Router init supplies the default Node entry and serves the SPA build", async (t) => {
  const cwd = await project(t);
  const { projectDir } = await install({ mode: "init", cwd, template: "react-router", name: "my-app" }, {
    interactive: false, fetchRegistry: mockFetch(), run() {}, log() {},
  });
  const pkg = JSON.parse(await readFile(join(projectDir, "package.json"), "utf8"));
  assert.equal(pkg.dependencies["@react-router/node"], pkg.dependencies["react-router"]);
  assert.ok(pkg.dependencies.isbot);
  assert.ok(pkg.dependencies.serve);
  assert.equal(pkg.scripts.start, "serve -s build/client");
});

test("Next.js init wires Tailwind v4 into PostCSS", async (t) => {
  const cwd = await project(t);
  const { projectDir } = await install({ mode: "init", cwd, template: "next", name: "my-app" }, {
    interactive: false, fetchRegistry: mockFetch(), run() {}, log() {},
  });
  const pkg = JSON.parse(await readFile(join(projectDir, "package.json"), "utf8"));
  const { default: config } = await import(pathToFileURL(join(projectDir, "postcss.config.mjs")).href);
  assert.equal(pkg.devDependencies["@tailwindcss/postcss"], pkg.dependencies.tailwindcss);
  assert.deepEqual(config.plugins["@tailwindcss/postcss"], {});
  const css = await readFile(join(projectDir, "app/globals.css"), "utf8");
  assert.match(css, /--color-destructive: var\(--destructive\)/);
  assert.match(css, /--kalos-color: #fff/);
  assert.match(css, /--kalos-color: #000/);
});

test("init stages the new scaffold separately and moves it without modifying the parent project", async (t) => {
  const cwd = await project(t, { style: "radix-nova" });
  const before = await readFile(join(cwd, "components.json"), "utf8");
  const plan = await install({ mode: "init", cwd, template: "vite", base: "base", name: "new-app", yes: true }, {
    interactive: false,
    log() {},
    fetchRegistry: mockFetch(),
    run: async (_command, workingDirectory) => {
      assert.notEqual(workingDirectory, cwd);
      assert.ok(workingDirectory.startsWith(cwd));
    },
  });
  assert.ok(await readFile(join(plan.projectDir, "package.json"), "utf8"));
  assert.equal(await readFile(join(cwd, "components.json"), "utf8"), before);
  assert.ok(!(await readdir(cwd)).some(name => name.startsWith(".kalos-init-")));
});

test("init refuses existing destinations and invalid names without launching commands", async (t) => {
  const cwd = await project(t);
  const options = { mode: "init", cwd, template: "vite", base: "base" };
  for (const name of ["../outside", "/tmp/elsewhere", ".", "..", "two words", "UPPERCASE", "node_modules"]) {
    await assert.rejects(createInstallPlan({ ...options, name }), /项目名/);
  }
  await mkdir(join(cwd, "existing"));
  await writeFile(join(cwd, "existing", "keep.txt"), "user data");
  await assert.rejects(install({ ...options, name: "existing" }, { fetchRegistry: mockFetch(), run: () => assert.fail("must not overwrite a destination") }), /已存在/);
  assert.equal(await readFile(join(cwd, "existing", "keep.txt"), "utf8"), "user data");
});

test("failed init cleans its staging files and never creates the requested project", async (t) => {
  const cwd = await project(t);
  await assert.rejects(install({ mode: "init", cwd, template: "vite", base: "base", name: "my-app" }, {
    interactive: false,
    log() {},
    fetchRegistry: mockFetch(),
    run: async (_command, directory) => {
      await writeFile(join(directory, "partial.txt"), "partial scaffold");
      throw new Error("scaffold failed");
    },
  }), /scaffold failed/);
  assert.deepEqual(await readdir(cwd), ["package.json"]);
});

test("init dry-run and cancellation leave the filesystem unchanged", async (t) => {
  const cwd = await project(t);
  await install({ mode: "init", cwd, template: "react-router", base: "base", name: "my-app", dryRun: true }, {
    interactive: false, log() {}, fetchRegistry: mockFetch(), run: () => assert.fail("dry-run must not run"),
  });
  await assert.rejects(install({ mode: "init", cwd }, {
    interactive: true,
    choose: async () => { throw Object.assign(new Error("cancelled"), { code: "CANCELLED" }); },
    fetchRegistry: mockFetch(),
    run: () => assert.fail("cancellation must not run"),
  }), { code: "CANCELLED" });
  assert.deepEqual(await readdir(cwd), ["package.json"]);
});

test("noninteractive init requires explicit scaffold and project name", async (t) => {
  const cwd = await project(t);
  await assert.rejects(install({ mode: "init", cwd }, { interactive: false, fetchRegistry: mockFetch(), run: () => {} }), /--template/);
});

test("add never scaffolds a project in an empty directory", async (t) => {
  const cwd = await mkdtemp(join(tmpdir(), "kalos-cli-test-"));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  await assert.rejects(createInstallPlan({ cwd, base: "base" }, { interactive: false }), /React 项目根目录/);
});

test("the default entry offers exactly two installation modes and preserves noninteractive add", async (t) => {
  const cwd = await project(t);
  assert.equal(await selectMode({ cwd }, { interactive: false }), "add");
  const modes = [];
  await selectMode({ cwd }, { interactive: true, choose: async ({ choices }) => { modes.push(...choices.map(c => c.value)); return "add"; } });
  assert.deepEqual(modes, ["init", "add"]);
});

test("unsupported frameworks cannot be detected as Vite or installed through an override", async (t) => {
  for (const pkg of [
    { dependencies: { "@tanstack/react-start": "latest" } },
    { dependencies: { "laravel-vite-plugin": "latest" } },
    { dependencies: { astro: "latest" } },
  ]) {
    const cwd = await mkdtemp(join(tmpdir(), "kalos-cli-test-"));
    t.after(() => rm(cwd, { recursive: true, force: true }));
    await writeFile(join(cwd, "package.json"), JSON.stringify(pkg));
    await assert.rejects(createInstallPlan({ cwd, base: "base" }, { interactive: false }), /仅支持/);
  }
});

test("init refuses unsupported scaffold flags without creating a project", async (t) => {
  const cwd = await project(t);
  for (const template of ["angular", "svelte", "solid"]) {
    await assert.rejects(createInstallPlan({ mode: "init", cwd, template, name: "app", base: "base" }, { interactive: false }), /--template/);
  }
});

test("template imports resolve to the installed pagination component", () => {
  const { files } = planRegistryWrites([{ files: [
    { path: "components/templates/dashboard-table/table.tsx", content: 'import { KalosPagination } from "@/registry/kalos/kalos-pagination";' },
    { path: "registry/kalos/kalos-pagination.tsx", content: "export function KalosPagination() {}" },
  ] }], "/demo");
  assert.equal(files[0].content, 'import { KalosPagination } from "@/components/ui/kalos-pagination";');
  assert.equal(files[1].path, join("/demo", "components/ui/kalos-pagination.tsx"));
});

test("demo installs use host aliases, deduplicate shared files and preserve edits", async t => {
  const cwd = await project(t, { style: "base-nova", config: {
    aliases: { components: "~/widgets", ui: "~/shared/ui" },
  } });
  await writeFile(join(cwd, "tsconfig.json"), JSON.stringify({ compilerOptions: { paths: { "~/*": ["./src/*"] } } }));
  const names = ["button", "dialog", "agent-overview"];
  const items = await Promise.all(names.map(async name =>
    JSON.parse(await readFile(new URL(`../../../public/r/kalos-${name}.json`, import.meta.url), "utf8"))));
  const hooks = { fetchRegistry: mockFetch(items), log() {}, run: async () => {} };
  await install({ cwd, components: names }, hooks);
  const source = path => readFile(join(cwd, "src", path), "utf8");
  assert.match(await source("widgets/demos/dialog/index.tsx"), /from "~\/shared\/ui\/kalos-input"/);
  assert.match(await source("widgets/demos/agent-overview/index.tsx"), /from "~\/widgets\/blocks\/agent-overview\/component"/);
  await access(join(cwd, "src/widgets/blocks/agent-overview/styles.css"));
  await access(join(cwd, "src/widgets/demos/button/styles.css"));
  const button = "shared/ui/kalos-button.tsx";
  await writeFile(join(cwd, "src", button), "// local edit");
  await install({ cwd, components: names }, hooks);
  assert.equal(await source(button), "// local edit");
  const { files } = planRegistryWrites(items, cwd);
  assert.equal(files.filter(file => file.path.endsWith("/kalos-button.tsx")).length, 1);
});

test("registry targets cannot escape the host project", () => {
  const files = [{ path: "components/demos/sample.tsx", target: "@components/../../outside.tsx", content: "sample" }];
  assert.throws(() => planRegistryWrites([{ files }], "/project"), /安装路径超出/);
});
