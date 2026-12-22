"use client";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { KalosIrisGradient } from "@/registry/kalos/kalos-iris-gradient";
import { ArrowUp, Menu } from "lucide-react";
import { GlobalSearch } from "@/components/global-search";
import { GithubIcon } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { site } from "@/lib/site";
import { visualGroups } from "@/lib/visuals";
import { newComponentSlugs } from "@/lib/changelog-releases";
import { groups, menuColumns } from "./groups";
import { HomeMark } from "./mark";
import "./colors.css";
import "./home.css";

function Logo() {
  return (
    <Link className="kh-logo" href="/" aria-label="Kalos UI 首页">
      <HomeMark />
      Kalos UI
    </Link>
  );
}
function Navigation() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", escape);
    const scroll = () => setScrolled(window.scrollY > 0);
    scroll();
    window.addEventListener("scroll", scroll);

    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("keydown", escape);
    };
  }, []);
  return (
    <header className="kh-nav" data-scrolled={scrolled}>
      <Logo />
      <nav aria-label="首页导航" className="kh-links">
        <div
          className="kh-disclosure"
          onMouseEnter={() => {
            if (matchMedia("(hover:hover)").matches) setOpen(true);
          }}
          onMouseLeave={() => setOpen(false)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setOpen(false);
              e.currentTarget.querySelector("button")?.focus();
            }
          }}
        >
          <button
            aria-expanded={open}
            aria-controls={open ? "kh-menu" : undefined}
            onClick={(e) => setOpen(e.detail && matchMedia("(hover:hover)").matches ? true : !open)}
          >
            <span>组件</span>
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <path d="M3 4.5h6L6 7.7Z" fill="currentColor" stroke="currentColor" strokeLinejoin="round" />
            </svg>
            <Menu size={17} aria-label="菜单" />
          </button>
          {open && (
            <div id="kh-menu" className="kh-menu" onClick={() => setOpen(false)}>
              <div className="kh-menu-card">
                {menuColumns.map(({ title, entries }) => (
                  <div className="kh-menu-column" key={title}>
                    <span>{title}</span>
                    {entries.map(({ label, items, href, caption }) => (
                      <Link key={label} href={href}>
                        <strong>
                          {label}
                          <small>{items.length}</small>
                          {items.some((item) => newComponentSlugs.has(item.slug)) && <span>New</span>}
                        </strong>
                        {caption}
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
              <div className="kh-menu-footer">
                <Link href="/docs/getting-started">快速开始</Link>
                <Link href="/docs/changelog">查看更新日志</Link>
              </div>
            </div>
          )}
        </div>
        <Link href="/docs/getting-started">使用文档</Link>
      </nav>
      <div className="kh-actions">
        <ThemeToggle />
        <a className="kh-btn kh-github" aria-label="GitHub" href={site.github} target="_blank" rel="noreferrer">
          <GithubIcon />
        </a>
        <GlobalSearch />
        <Link className="kh-btn kh-primary" href="/docs/getting-started">
          开始使用
        </Link>
      </div>
    </header>
  );
}

export function HomeShell({ children }: { children: ReactNode }) {
  return (
    <div className="kh" id="page-top">
      <a className="skip-link" href="#main-content">
        跳至主要内容
      </a>
      <Navigation />
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <footer className="kh-footer">
        <div className="kh-footer-background" aria-hidden="true">
          <KalosIrisGradient />
        </div>
        <div className="kh-footer-inner">
          <div>
            <Logo />
            <p>用于构建 AI 产品的 React 组件、Block 和模版。</p>
          </div>
          <div>
            <h3>组件库</h3>
            {groups.map((g) => (
              <Link href={g.href} key={g.label}>
                {g.label}
              </Link>
            ))}
          </div>
          <div>
            <h3>视觉</h3>
            {visualGroups.map(({ label, items }) => (
              <Link href={items[0].href} key={label}>
                {label}
              </Link>
            ))}
          </div>
          <div>
            <h3>文档</h3>
            <Link href="/docs/getting-started">快速开始</Link>
            <Link href="/docs/tokens">设计系统</Link>
            <Link href="/docs/registry">注册表</Link>
            <Link href="/docs/changelog">更新日志</Link>
          </div>
          <div>
            <h3>开发者</h3>
            <Link href="/docs/skills">AI Skill</Link>
            <Link href="/docs/mcp">MCP</Link>
            <a href={site.github}>GitHub</a>
          </div>
          <div className="kh-footer-bottom">
            <p>
              © 2026 Kalos UI · 由{" "}
              <a href="https://github.com/BuGuangshuo" target="_blank" rel="noreferrer">
                <GithubIcon /> BuGuangshuo
              </a>{" "}
              制作
            </p>
            <a href="#page-top">返回顶部 <ArrowUp size={14} aria-hidden="true" /></a>
          </div>
        </div>
      </footer>
    </div>
  );
}
