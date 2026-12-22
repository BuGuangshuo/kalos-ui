"use client";
import { Fragment, useState } from "react";
import { Code2, Eye } from "lucide-react";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { DocTabsList as TabsList, DocTabsTrigger as TabsTrigger } from "@/components/doc-tabs";
import { CodeBlock } from "@/components/code-block";
import { ComponentToolbar } from "@/components/component-toolbar";

export function PreviewTabs({
  slug,
  source,
  prompt,
  children,
}: {
  slug: string;
  source: string;
  prompt: string;
  children: React.ReactNode;
}) {
  const [revision, setRevision] = useState(0);
  return (
    <Tabs defaultValue="preview" className="detail-tabs">
      <div className="detail-preview-toolbar detail-preview-toolbar--component">
        <TabsList className="detail-view-tabs" aria-label="组件视图">
          <TabsTrigger value="preview"><Eye data-icon="inline-start" />预览</TabsTrigger>
          <TabsTrigger value="code"><Code2 data-icon="inline-start" />源码</TabsTrigger>
        </TabsList>
        <ComponentToolbar source={source} prompt={prompt} onRefresh={() => setRevision(value => value + 1)} />
      </div>
      <TabsContent value="preview">
        <Fragment key={revision}>{children}</Fragment>
      </TabsContent>
      <TabsContent value="code">
        <CodeBlock
          code={source}
          filename={`${slug}.tsx`}
          language="tsx"
        />
      </TabsContent>
    </Tabs>
  );
}
