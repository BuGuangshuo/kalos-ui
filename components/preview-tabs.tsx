"use client";
import { Fragment, useState } from "react";
import { Code2, Eye } from "lucide-react";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { DocTabsList as TabsList, DocTabsTrigger as TabsTrigger } from "@/components/doc-tabs";
import SourceViewer, { copyRegistrySource } from "@/components/source-viewer";
import { demoEntry } from "@/lib/component-prompt";
import { CodeBlock } from "@/components/code-block";
import { ComponentToolbar } from "@/components/component-toolbar";

export function PreviewTabs({
  slug,
  source,
  prompt,
  children,
}: {
  slug: string;
  source?: string;
  prompt: string;
  children: React.ReactNode;
}) {
  const [revision, setRevision] = useState(0);
  const href = `/r/${slug}.json`;
  return (
    <Tabs defaultValue="preview" className="detail-tabs">
      <div className="detail-preview-toolbar detail-preview-toolbar--component">
        <TabsList className="detail-view-tabs" aria-label="组件视图">
          <TabsTrigger value="preview"><Eye data-icon="inline-start" />预览</TabsTrigger>
          <TabsTrigger value="code"><Code2 data-icon="inline-start" />源码</TabsTrigger>
        </TabsList>
        <ComponentToolbar source={source ?? (() => copyRegistrySource(href))}
          demo={source === undefined ? slug : undefined}
          copyLabel={source === undefined ? "复制 Demo 全部源码" : undefined}
          prompt={prompt} onRefresh={() => setRevision(value => value + 1)} />
      </div>
      <TabsContent value="preview">
        <Fragment key={revision}>{children}</Fragment>
      </TabsContent>
      <TabsContent value="code">
        {source === undefined
          ? <SourceViewer key={slug} href={href} defaultPath={demoEntry(slug)} registry manual={false} label="Demo 源文件" />
          : <CodeBlock code={source} filename={`${slug}.tsx`} language="tsx" />}
      </TabsContent>
    </Tabs>
  );
}
