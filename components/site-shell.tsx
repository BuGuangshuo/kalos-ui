"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ThemeProvider } from "next-themes";
import {
  Terminal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Toaster } from "@/components/ui/sonner";
import { KalosToaster } from "@/registry/kalos/kalos-toast";
import { site } from "@/lib/site";
import { TemplatePreviewHost } from "@/components/templates/template-preview-host";
import { scalesWithParent, templates } from "@/lib/templates";
import { installerCommand, type InstallationMode } from "@/lib/installer";
import { CopyButton } from "@/components/copy-button";
import { BrandLogo, GithubIcon } from "@/components/brand";
import { PreviewThemeSetter, ThemeToggle } from "@/components/theme-toggle";
import { KalosTooltipProvider } from "@/registry/kalos/kalos-tooltip";
import { GlobalSearch } from "@/components/global-search";
import { MobileNavTrigger, SiteNavigation } from "@/components/site-navigation";
const HomeShell = dynamic(() =>
  import("@/components/home/shell").then((module) => module.HomeShell),
);

function Header({ overlay }: { overlay: boolean }) {
  const [menu, setMenu] = useState(false);
  return (
    <>
      <a className="skip-link" href="#main-content">
        跳至主要内容
      </a>
      <header className="site-header" data-overlay={overlay}>
        <div className="header-inner">
          <Link href="/" className="brand" aria-label="Kalos UI 首页">
            <BrandLogo className="brand-lockup" />
          </Link>
          <SiteNavigation className="desktop-nav" />
          <div className="header-actions">
            <GlobalSearch />
            <ThemeToggle />
            <a
              className="icon-link"
              href={site.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub 仓库"
            >
              <GithubIcon />
            </a>
            <Link className="nav-start" href="/docs/getting-started">
              开始使用
            </Link>
            <MobileNavTrigger open={menu} onClick={() => setMenu(!menu)} />
          </div>
        </div>
        {menu ? (
          <SiteNavigation className="mobile-nav" label="移动导航" onNavigate={() => setMenu(false)} />
        ) : null}
      </header>
    </>
  );
}
export { CopyButton } from "@/components/copy-button";
const subscribeWindow = () => () => {};
const getOrigin = () => window.location.origin;
const getServerOrigin = () => site.url;

export function InstallCommand({ slug = "kalos-button", manager = "npm", mode = "add", template }: { slug?: string; manager?: string; mode?: InstallationMode; template?: string }) {
  const origin = useSyncExternalStore(
    subscribeWindow,
    getOrigin,
    getServerOrigin,
  );
  const value = installerCommand(origin, manager, slug, mode, template);
  return (
    <div className="install-command">
      <Terminal />
      <code>{value}</code>
      <CopyButton value={value} label="复制安装命令" compact />
    </div>
  );
}
export function BundleInstall() {
  return (
    <Dialog>
      <DialogTrigger render={<Button className="pill-button" />}>
        安装组件库
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>将 Kalos UI 添加到项目</DialogTitle>
        <DialogDescription>
          在项目根目录运行，安装器会识别框架并安装 Base UI 组件源码。
          同时安装组件、Block 和对应的 Demo。
        </DialogDescription>
        <InstallCommand slug="kalos-all" />
      </DialogContent>
    </Dialog>
  );
}
function focusPreview(main: HTMLElement | null) {
  if (main && window.parent === window && document.activeElement === document.body) {
    main.querySelector<HTMLElement>("[data-template-focus]")?.focus({ preventScroll: true });
  }
}

function PreviewThemeProvider({ children, defaultTheme }: { children: React.ReactNode; defaultTheme: "system" | "dark" }) {
  const [override, setOverride] = useState<"light" | "dark">();
  useEffect(() => {
    const followSite = (event: StorageEvent) => {
      if (event.key === "theme" || event.key === null) setOverride(undefined);
    };
    window.addEventListener("storage", followSite);
    return () => window.removeEventListener("storage", followSite);
  }, []);

  return <ThemeProvider attribute="class" defaultTheme={defaultTheme} enableSystem forcedTheme={override}>
    <PreviewThemeSetter.Provider value={setOverride}>{children}</PreviewThemeSetter.Provider>
  </ThemeProvider>;
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const previewTemplate = templates.find(({ previewHref }) =>
    pathname === previewHref || pathname.startsWith(`${previewHref}/`),
  );
  useEffect(() => {
    if (previewTemplate && window.parent !== window) {
      window.parent.postMessage({ type: "kalos-template-route", pathname }, window.location.origin);
    }
  }, [previewTemplate, pathname]);
  const standaloneLanding = previewTemplate?.category === "Landing Page" &&
    typeof window !== "undefined" && window.parent === window;
  if (previewTemplate) return <PreviewThemeProvider defaultTheme={standaloneLanding ? "system" : "dark"}>
    <main id="main-content" ref={focusPreview}>
      <TemplatePreviewHost
        key={previewTemplate.slug}
        modes={previewTemplate.modes}
        floatingPreview={previewTemplate.floatingPreview}
        scaleWithParent={scalesWithParent(previewTemplate)}
      >
        {children}
      </TemplatePreviewHost>
    </main>
  </PreviewThemeProvider>;

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <KalosTooltipProvider>
        {pathname === "/" ? (
          <HomeShell>{children}</HomeShell>
        ) : (
          <>
            <Header overlay={pathname === "/templates"} />
            <main id="main-content">{children}</main>
          </>
        )}
        <Toaster position="bottom-right" />
        <KalosToaster />
      </KalosTooltipProvider>
    </ThemeProvider>
  );
}
