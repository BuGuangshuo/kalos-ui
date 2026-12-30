"use client";

import { useState } from "react";
import { WorkspaceLogo } from "@/components/ui/kalos-workspace-logo";
import { useTemplateMode } from "../template-mode-context";
import { AppShell, ChatFrame, useFrame } from "../ai-chat-shell/app-shell";
import { CHATS, NAV, PROJECTS } from "../ai-chat-shell/assistant-shell";
import { COMPOSER_APPS, DEFAULT_COMPOSER_SETTINGS } from "../ai-chat-shell/composer";
import { useWorkArea, type Artifact } from "../ai-chat-shell/workspace";
import { Start } from "../aichat-start";
import { ARTIFACTS, TOOLS } from "../aichat-start/data";
import { Board, Rows } from "./board";
import "./overview.css";

const chats = [0, 1, 3, 2, 4, 5, 6, 7, 8].map((id, i) => ({
  name: CHATS[id].title,
  time: ["2 小时前", "昨天", "3 天前", "周一", "上周", "上周", "10 月 24 日", "10 月 21 日", "10 月 18 日"][i],
}));
const answers = [
  "第三季度主推轻薄亚麻系列，首发邮件聚焦透气材质和通勤搭配，周五同步上线落地页。",
  "第一句可以用「从早班地铁到傍晚露台，一件亚麻衬衫就够了。」第二版用上月售出 412 件的数字开场。",
  "合作网站统一使用黑色标志，深色底使用反白版，四周保留一个字高的空间。",
  "搜索、社交和邮件三个渠道的每周预算分别是 1,200、800 和 300 美元。",
  "请介绍一次你根据用户反馈调整产品方向的经历。结果如何衡量？",
  "基础套餐月费在 12 至 18 美元之间，主要差异是团队席位和存储额度。",
  "上周的好评集中在面料和剪裁，负面反馈主要与配送时效有关。",
  "欢迎加入 Kalos UI！先创建一个文件夹，再把常用资料添加到工作区。",
  "八月第一周发布新品预告，第二周分享搭配指南，月底回顾用户反馈。",
];
const documents = [
  ["brand-guide.md", "品牌指南", answers[2]],
  ["launch-copy.md", "发布文案", answers[0]],
  ["ad-hooks.md", "广告开场", answers[1]],
  ["interview.md", "面试问题", answers[4]],
  ["reviews.md", "评价摘要", answers[6]],
  ["welcome.md", "欢迎邮件", answers[7]],
  ["calendar.md", "内容日历", answers[8]],
  ["research.md", "市场调研", answers[5]],
  ["audience.md", "受众", "25 至 34 岁，偏爱天然面料和城市通勤穿搭。"],
  ["social.md", "社交媒体", "每周二和周四发布短视频。"],
  ["summary.md", "月报", "本月新增 36 次对话，生成 14 个文件。"],
];
const artifacts: Record<string, Artifact> = {
  "q3-launch-plan.md": ARTIFACTS["q3-launch-checklist.md"],
  "budget-by-channel.csv": ARTIFACTS["q3-launch-budget.csv"],
  "competitor-pricing.csv": {
    table: [
      ["套餐", "月费", "席位"],
      ["基础", "12", "1"],
      ["团队", "18", "3"],
    ],
  },
  ...Object.fromEntries(documents.map(([name, title, text]) => [name, { doc: { title, paragraphs: [text] } }])),
};
const files = Object.keys(artifacts).map((name, i) => ({ name, time: ["1 小时前", "昨天", "周二"][i] ?? "上周" }));
type Props = { loading?: boolean; empty?: boolean; onNavigate?: (label: string) => void };
function Overview({ loading = false, empty = false, onNavigate }: Props) {
  const [page, setPage] = useState("新对话");
  const [session, setSession] = useState(0);
  const [settings, setSettings] = useState(DEFAULT_COMPOSER_SETTINGS);
  const { linked } = settings;
  const workArea = useWorkArea({
    artifacts,
    tools: TOOLS,
    sources: files
      .slice(0, 3)
      .map(({ name }) => ({
        id: name,
        title: name,
        artifact: name,
        source: "生成的文件",
        mark: name.endsWith("csv") ? "表" : "文",
      })),
  });
  const { notify } = useFrame();
  const history = chats.findIndex((chat) => chat.name === page);
  function navigate(label: string) {
    onNavigate?.(label);
    if (label === "新对话") setSession((v) => v + 1);
    else if (!["文件夹", "最近对话", "集成"].includes(label) && !chats.some((chat) => chat.name === label)) {
      notify(label);
      return;
    }
    setPage(label);
  }
  function openFile(name: string) {
    navigate("文件夹");
    workArea.open(name);
  }
  return (
    <AppShell
      workspace="Kalos UI"
      active={page}
      nav={NAV}
      projects={PROJECTS}
      chats={CHATS}
      onNavigate={navigate}
      onOpenChat={(chat) => navigate(chat.title)}
      defaultPanelOpen={false}
      workArea={workArea}
    >
      {page === "新对话" || history >= 0 ? (
        <Start
          key={page + session}
          settings={settings}
          onSettingsChange={setSettings}
          heading={
            <>
              <WorkspaceLogo size={24} framed={false} />
              Kalos UI
            </>
          }
          history={
            history >= 0 ? (
              <>
                <div className="ac-msg-user">{page}</div>
                <div className="ac-msg">
                  <p>{answers[history]}</p>
                </div>
              </>
            ) : null
          }
        >
          <Board
            loading={loading}
            empty={empty}
            chats={chats}
            files={files}
            openChat={navigate}
            openFile={openFile}
            more={navigate}
          />
        </Start>
      ) : (
        <section className="ao-directory">
          <button type="button" onClick={() => navigate("新对话")}>
            助手概览
          </button>
          <h1>{page}</h1>
          {page === "集成" ? (
            COMPOSER_APPS.map(({ id, name, Logo }) => (
              <button
                type="button"
                key={id}
                className="ao-row"
                aria-pressed={linked.includes(id)}
                onClick={() =>
                  setSettings({
                    ...settings,
                    linked: linked.includes(id) ? linked.filter((v) => v !== id) : [...linked, id],
                  })
                }
              >
                <span className="ao-mark">
                  <Logo />
                </span>
                {name}
                <small>{linked.includes(id) ? "已连接" : "连接"}</small>
              </button>
            ))
          ) : (
            <Rows
              items={page === "文件夹" ? files : chats}
              files={page === "文件夹"}
              open={page === "文件夹" ? openFile : navigate}
            />
          )}
        </section>
      )}
    </AppShell>
  );
}
export function KalosAgentAssistantOverview(props: Props = {}) {
  const { mode } = useTemplateMode();
  return (
    <ChatFrame className="ao-frame">
      <Overview key={mode} loading={mode === "loading"} empty={mode === "empty"} {...props} />
    </ChatFrame>
  );
}
