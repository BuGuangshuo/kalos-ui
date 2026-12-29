"use client";
import { useState } from "react";
import {
  BookText,
  Folder,
  Globe,
  Plus,
  ChevronDown,
  NotebookText,
  Waypoints,
  ClipboardList,
  Clock3,
  ChevronRight,
} from "lucide-react";
import { KalosDropdownMenu } from "@/registry/kalos/kalos-dropdown-menu";
import { ClaudeLogo, DeepSeekLogo, GeminiMark, OpenAILogo } from "../ai-chat-shell/brand";
import { GmailMark, NotionMark } from "../dashboard-analytics/brand-icons";
import { Action, Create, Dots, Fold, Heading, Row, Shell, Toggle, useNav } from "../sidebar-shared";

function FigmaMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 38 57">
      <path fill="#f24e1e" d="M9.5 0H19v19H9.5a9.5 9.5 0 0 1 0-19Z" />
      <path fill="#ff7262" d="M19 0h9.5a9.5 9.5 0 0 1 0 19H19Z" />
      <path fill="#a259ff" d="M9.5 19H19v19H9.5a9.5 9.5 0 0 1 0-19Z" />
      <circle cx="28.5" cy="28.5" r="9.5" fill="#1abcfe" />
      <path fill="#0acf83" d="M9.5 38H19v9.5A9.5 9.5 0 1 1 9.5 38Z" />
    </svg>
  );
}

const models = [
  { name: "GPT-6.3 Astra", Icon: OpenAILogo },
  { name: "Claude Fable 5.2", Icon: ClaudeLogo },
  { name: "Gemini Carbon", Icon: GeminiMark },
  { name: "DeepSeek V4 Pro", Icon: DeepSeekLogo },
];

function ModelPicker() {
  const [model, setModel] = useState(models[0]);
  return (
    <KalosDropdownMenu
      side="top"
      width={232}
      aria-label="选择模型"
      triggerProps={{ variant: "ghost", "aria-label": `选择模型，当前为${model.name}` }}
      trigger={
        <>
          <model.Icon />
          <span>{model.name}</span>
          <ChevronDown aria-hidden />
        </>
      }
      items={models.map((option) => ({
        value: option.name,
        label: option.name,
        icon: <option.Icon />,
        type: "radio",
        checked: model.name === option.name,
        onSelect: () => setModel(option),
      }))}
    />
  );
}

function Settings() {
  const [deep, set] = useState(true);
  const { select } = useNav();
  return (
    <div className="ksb-card ksb-sources">
      <button onClick={() => select("资料来源")}>
        <span>
          <FigmaMark />
        </span>
        <span>
          <GmailMark />
        </span>
        <span>
          <NotionMark />
        </span>
        <small>126 个来源</small>
        <ChevronRight />
      </button>
      <div>
        <ModelPicker />
        <span>深度研究</span>
        <Toggle label="深度研究" value={deep} change={() => set(!deep)} />
      </div>
    </div>
  );
}
function Project() {
  const [open, set] = useState(true);
  const { collapsed, expand } = useNav();
  return (
    <div className="ksb-project">
      <Row
        name="城市出行"
        icon={Folder}
        end={<ChevronDown />}
        expanded={open && !collapsed}
        onClick={() => {
          if (collapsed) expand();
          set(collapsed || !open);
        }}
      />
      <Fold open={open}>
        <div className="ksb-tree">
          <Row name="访谈笔记" group="城市出行" icon={NotebookText} end={12} />
          <Row name="证据看板" group="城市出行" icon={Waypoints} end={27} />
          <Row name="问卷结果" group="城市出行" icon={ClipboardList} end={4} />
          <Row name="向课题提问" group="城市出行" mark={<Dots />} end="⌘ J" />
        </div>
      </Fold>
    </div>
  );
}
export function KalosSidebarResearch() {
  return (
    <Shell variant="research" group="城市出行" section="研究" title="访谈笔记" footer={<Settings />}>
      <Create research />
      <Row name="资料来源" icon={BookText} end={126} />
      <div className="ksb-projects">
        <Row name="研究课题" icon={Folder} />
        <Action icon={Plus} label="新建课题" />
      </div>
      <Row name="提醒" icon={Globe} end={<b>2</b>} />
      <Project />
      <Heading label="全部研究" icon={Clock3}>
        最近
      </Heading>
      <div className="ksb-recent">
        {[
          ["自行车道与沿街商铺", "8 分钟"],
          ["拥堵费实施第一年", "2 小时"],
          ["夜班公交需求", "1 天"],
          ["停车费与客流量", "3 天"],
          ["学校街道试点", "1 周"],
        ].map(([name, time]) => (
          <Row name={name} group="最近" key={name} end={time} />
        ))}
      </div>
    </Shell>
  );
}
