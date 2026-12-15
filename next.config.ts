import type { NextConfig } from "next";
import { blocks } from "./lib/blocks";

// 模版改名前的路由与安装名
const legacyTemplates = {
  "dashboard-01": "dashboard-analytics",
  "dashboard-02": "dashboard-mix-a",
  "dashboard-03": "dashboard-card",
  "ai-chat-01": "aichat-start",
  "ai-chat-02": "aichat-double-sidebar",
  "ai-chat-03": "agent-thread",
  "ai-chat-04": "dashboard-card",
  "ai-chat-05": "agent-workflow-builder",
  "ai-chat-06": "agent-ai-workflow-builder",
  "ai-chat-07": "agent-agent-run",
};

const nextConfig: NextConfig = {
  devIndicators: false,
  redirects() {
    return [
      { source: "/templates/dashboard/:path*", destination: "/templates/dashboard-analytics/:path*", permanent: true },
      { source: "/templates/dashboard-:theme(light|dark).webp", destination: "/templates/dashboard-analytics-:theme.webp", permanent: true },
      ...Object.entries(legacyTemplates).flatMap(([from, to]) => [
        { source: `/templates/${from}/:path*`, destination: `/templates/${to}/:path*`, permanent: true },
        { source: `/templates/${from}-:theme(light|dark).webp`, destination: `/templates/${to}-:theme.webp`, permanent: true },
        { source: `/r/kalos-${from}.json`, destination: `/r/kalos-${to}.json`, permanent: true },
        { source: `/r/base-ui/kalos-${from}.json`, destination: `/r/base-ui/kalos-${to}.json`, permanent: true },
      ]),
      { source: "/block", destination: `/components/${blocks[0].slug}`, permanent: true },
      ...blocks.map(({ slug }) => ({ source: `/block/${slug}`, destination: `/components/${slug}`, permanent: true })),
      { source: "/components/kalos-tabs", destination: "/components/kalos-segmented-control", permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        condition: { not: { path: /\.module\.css$/ } },
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};
export default nextConfig;
