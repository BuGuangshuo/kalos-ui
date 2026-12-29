"use client";
import Link from "next/link";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { ArrowUpRight, Layers } from "lucide-react";
import { filterLibraryItems, libraryItems, libraryTypes, typeLabel, type LibraryType } from "@/components/library-items";
import { CatalogBlockPreview } from "@/components/catalog-block-preview";
import { CatalogPreview } from "@/components/catalog-preview";
import { DropdownMenuPanelPreview } from "@/components/demos/dropdown-menu";
import { LibrarySidebar } from "@/components/library-sidebar";
import { PagePagination } from "@/components/page-pagination";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
export function CatalogGrid({ type }: { type?: LibraryType }) {
  const [query, setQuery] = useState("");
  const items = filterLibraryItems(query).filter((item) => !type || item.type === type);
  return (
    <div className="workbench">
      <LibrarySidebar
        active="overview"
        activeType={type}
        query={query}
        onQueryChange={setQuery}
      />
      <div className="catalog-content">
        <div className="mobile-catalog-search">
          <Input
            aria-label="筛选组件"
            placeholder="搜索组件…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        {query ? (
          <div className="catalog-result">
            “{query}” 的搜索结果 · {items.length} 个组件
          </div>
        ) : null}
        {items.length ? (
          libraryTypes.map((group) => {
            const entries = items.filter((item) => item.type === group);
            return entries.length ? (
              <section className="catalog-section" data-type={group} key={group}>
                <h2>
                  {typeLabel(group)}
                  <span>{entries.length}</span>
                </h2>
                <div className="component-grid">
                  {entries.map((item) => (
                    <article className="component-card" key={item.slug}>
                      {item.category === "Block" ? <CatalogBlockPreview slug={item.slug} /> : <CatalogPreview slug={item.slug} compact={item.slug !== "kalos-otp-input"}>
                        {item.slug === "kalos-dropdown-menu" ? <DropdownMenuPanelPreview /> : null}
                      </CatalogPreview>}
                      <Link
                        href={`/components/${item.slug}`}
                        className="component-card-label"
                      >
                        <span>
                          {item.title}
                          <small>{item.english}</small>
                        </span>
                        <ArrowUpRight />
                      </Link>
                    </article>
                  ))}
                </div>
              </section>
            ) : null;
          })
        ) : (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Layers />
              </EmptyMedia>
              <EmptyTitle>没有找到匹配的组件</EmptyTitle>
              <EmptyDescription>
                试试其他关键词，例如“按钮”“输入”或“Button”。
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
        {type ? null : <PagePagination previous={{ href: "/docs/getting-started", title: "安装" }} next={{ href: `/components/${libraryItems[0].slug}`, title: libraryItems[0].title }} />}
      </div>
    </div>
  );
}
