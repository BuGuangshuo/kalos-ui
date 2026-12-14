"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { Select } from "@base-ui/react/select";
import { Switch } from "@base-ui/react/switch";
import { useId, useRef, useState, type ReactNode } from "react";
import { useSlidingHighlight } from "@/components/ui/kalos-highlight";
import { useSelectFocus } from "@/components/ui/kalos-select-focus";
import { Icon } from "../ai-chat-shell/icons";
import { ShellMenu, useShellTheme } from "../ai-chat-shell/menu";
import { getConditions, isTrigger, kindLabels, newCondition, nodeMeta, portLabels, ports, type Condition, type FlowEdge, type FlowNode, type NodeType, type Port } from "./data";
import { FileIcon, NodeIcon } from "./icons";
import "./settings.css";

type SettingsProps = {
  node: FlowNode | null;
  nodes: FlowNode[];
  edges: FlowEdge[];
  mobile: boolean;
  onChange: (node: FlowNode) => void;
  onConnect: (port: Port, to: string, remove?: boolean) => void;
  onDelete: () => void;
  onClose: () => void;
};
type Edit = (patch: Record<string, string>) => void;
type Choice = { label: string; value: string; icon: ReactNode; hint?: string };

const sources: Choice[] = [
  { label: "注册表单", value: "注册表单", icon: <NodeIcon type="signup" size={16} /> },
  { label: "上传表单", value: "上传表单", icon: <NodeIcon type="upload" size={16} /> },
  { label: "共享文件夹", value: "共享文件夹", icon: <Icon name="folder" /> },
  { label: "收件箱", value: "收件箱", icon: <Icon name="mail" /> },
];
const models: Choice[] = [
  { label: "自动", value: "自动", icon: <Icon name="sparkle" />, hint: "为每一步选择合适的模型" },
  { label: "快速", value: "快速", icon: <Icon name="flash" />, hint: "简短回答，成本最低" },
  { label: "推理", value: "推理", icon: <NodeIcon type="agent" size={16} />, hint: "为复杂问题留出更多思考时间" },
];
const methods = ["GET", "POST", "PUT", "DELETE"].map(value => ({ label: value, value, icon: <NodeIcon type="http" size={16} /> }));
const operators: Choice[] = [
  { label: "等于", value: "=", icon: <Icon name="tick" /> },
  { label: "不等于", value: "!=", icon: <Icon name="close" /> },
  { label: "包含", value: "contains", icon: <Icon name="search" /> },
];
const tables: Choice[] = [
  { label: "客户", value: "customers", icon: <Icon name="table" /> },
  { label: "公司", value: "companies", icon: <Icon name="table" /> },
  { label: "注册记录", value: "signups", icon: <Icon name="table" /> },
];
const operations: Choice[] = [
  { label: "插入", value: "insert", icon: <Icon name="plus" /> },
  { label: "更新", value: "update", icon: <Icon name="chevronRight" /> },
  { label: "插入或更新", value: "upsert", icon: <NodeIcon type="database" size={16} /> },
];
const extensions = ".pdf .doc .docx .txt .rtf .odt .csv .xls .xlsx .png .jpg .svg .json .xml .zip .eml".split(" ");
const tools = ["CRM 查询", "网页搜索", "发送邮件", "计算器"];

function Field({ label, children }: { label: ReactNode; children: ReactNode }) {
  return <div className="wf-set-field"><span className="wf-set-label">{label}</span>{children}</div>;
}

function TextField({ label, value, placeholder, multiline, mono, onChange }: {
  label: string;
  value?: string;
  placeholder?: string;
  multiline?: boolean;
  mono?: boolean;
  onChange: (value: string) => void;
}) {
  const common = { "aria-label": label, className: "wf-set-control", value: value ?? "", placeholder };
  return <Field label={label}>
    {multiline
      ? <textarea {...common} rows={4} onChange={event => onChange(event.target.value)} />
      : <input {...common} data-mono={mono || undefined} onChange={event => onChange(event.target.value)} />}
  </Field>;
}

function Picker({ label, items, value, onChange, inline }: {
  label: string;
  items: Choice[];
  value?: string;
  onChange: (value: string) => void;
  inline?: boolean;
}) {
  const theme = useShellTheme();
  const trigger = useRef<HTMLButtonElement>(null);
  const { focused, popupRef, onOpenChange, finalFocus } = useSelectFocus(trigger);
  const highlight = useSlidingHighlight('[role="option"]', '[data-highlighted], [aria-selected="true"], [role="option"]', true);
  const selected = items.find(item => item.value === value);
  const control = <Select.Root modal={false} items={items} value={selected?.value ?? null}
    onOpenChange={onOpenChange} onValueChange={next => { if (next != null) onChange(next); }}>
    <Select.Trigger ref={trigger} aria-label={label} className="wf-set-control" data-focused={focused || undefined}>
      {selected?.icon}
      <span data-placeholder={!selected || undefined} title={selected?.label}>{selected?.label ?? "请选择…"}</span>
      <Icon name="chevronDown" size={14} />
    </Select.Trigger>
    <Select.Portal>
      <Select.Positioner className="ac-menu-positioner" sideOffset={4} align="start" alignItemWithTrigger={false} collisionPadding={8}>
        <Select.Popup ref={element => { popupRef.current = element; }} className="ac-layer wf-set-options" data-theme={theme} finalFocus={finalFocus}>
          <Select.List ref={highlight}>
            {items.map(item => <Select.Item key={item.value} value={item.value} label={item.label}>
              {item.icon}
              <span><Select.ItemText>{item.label}</Select.ItemText>{item.hint && <small>{item.hint}</small>}</span>
              <Select.ItemIndicator><Icon name="tick" size={14} /></Select.ItemIndicator>
            </Select.Item>)}
          </Select.List>
        </Select.Popup>
      </Select.Positioner>
    </Select.Portal>
  </Select.Root>;
  return inline ? control : <Field label={label}>{control}</Field>;
}

function Chips({ label, items, value, onChange, files, disabled }: {
  label: string;
  items: string[];
  value?: string;
  onChange: (next: string) => void;
  files?: boolean;
  disabled?: boolean;
}) {
  const picked = value?.split(",").filter(Boolean) ?? [];
  return <div className="wf-set-chips" role="group" aria-label={label} data-files={files || undefined} data-disabled={disabled || undefined}>
    {items.map(item => {
      const selected = picked.includes(item);
      return <button type="button" key={item} disabled={disabled} aria-pressed={selected} onClick={() =>
        onChange((selected ? picked.filter(name => name !== item) : [...picked, item]).join(","))
      }>
        {files && <FileIcon />}{item}{selected && <Icon name="close" size={10} />}
      </button>;
    })}
  </div>;
}

function FileTypes({ config, edit }: { config: Record<string, string>; edit: Edit }) {
  const specific = config.specific === "true" || !!config.extensions;
  const saved = config.extensions || config.lastExtensions || "";
  return <Field label="文件扩展名">
    <RadioGroup className="wf-set-radios" aria-label="文件扩展名" value={specific ? "specific" : "all"} onValueChange={value =>
      edit({ specific: String(value === "specific"), lastExtensions: saved, extensions: value === "all" ? "" : saved })
    }>
      <Radio.Root value="all"><span />所有文件类型</Radio.Root>
      <Radio.Root value="specific"><span />指定文件类型</Radio.Root>
    </RadioGroup>
    <Chips label="文件类型" items={extensions} value={saved} files disabled={!specific}
      onChange={next => edit({ specific: "true", extensions: next, lastExtensions: next })} />
  </Field>;
}

function Conditions({ node, edit }: { node: FlowNode; edit: Edit }) {
  const conditions = getConditions(node);
  const save = ([first, ...rest]: Condition[]) => edit({ ...first, conditions: JSON.stringify(rest) });
  const change = (index: number, patch: Partial<Condition>) =>
    save(conditions.map((row, i) => i === index ? { ...row, ...patch } : row));
  return <Field label="满足以下条件时走「是」分支">
    {conditions.map((row, index) => {
      const name = `条件 ${index + 1}`;
      return <div key={index} className="wf-set-condition">
        <input aria-label={`${name} 字段`} className="wf-set-control" data-mono="" value={row.field} title={row.field}
          onChange={event => change(index, { field: event.target.value })} />
        <Picker label={`${name} 运算符`} items={operators} value={row.operator} inline onChange={operator => change(index, { operator })} />
        <input aria-label={`${name} 值`} className="wf-set-control" value={row.value} placeholder="值"
          onChange={event => change(index, { value: event.target.value })} />
        <button className="ac-icon-btn" type="button" aria-label={`移除${name}`} disabled={conditions.length === 1}
          onClick={() => save(conditions.filter((_, i) => i !== index))}><Icon name="close" size={13} /></button>
      </div>;
    })}
    <button className="wf-set-action" type="button" onClick={() => save([...conditions, newCondition])}>
      <Icon name="plus" size={13} />添加条件
    </button>
  </Field>;
}

function NodeFields({ node, edit }: { node: FlowNode; edit: Edit }) {
  const { type, config = {} } = node;
  const meta = nodeMeta(type);
  const set = (key: string) => (value: string) => edit({ [key]: value });
  if (meta.kind === "trigger") return <>
    {!config.source && <p className="wf-set-note" role="status">
      <Icon name="alert" size={14} /><span>请先选择事件来源。未配置时，工作流会跳过此触发器。</span>
    </p>}
    <Picker label="触发来源" items={sources} value={config.source} onChange={set("source")} />
    {type === "upload" && <FileTypes config={config} edit={edit} />}
  </>;
  switch (type) {
    case "agent":
      return <>
        <Picker label="模型" items={models} value={config.model ?? "自动"} onChange={set("model")} />
        <TextField label="指令" value={config.instructions} multiline placeholder="智能体应该如何处理运行数据？" onChange={set("instructions")} />
        <Field label="工具"><Chips label="工具" items={tools} value={config.tools} onChange={set("tools")} /></Field>
      </>;
    case "http":
      return <div className="wf-set-http">
        <Picker label="方法" items={methods} value={config.method ?? "GET"} onChange={set("method")} />
        <TextField label="URL" mono value={config.url} placeholder="https://…" onChange={set("url")} />
      </div>;
    case "branch":
      return <Conditions node={node} edit={edit} />;
    case "database":
      return <>
        <Picker label="数据表" items={tables} value={config.table} onChange={set("table")} />
        <Picker label="操作" items={operations} value={config.operation ?? "insert"} onChange={set("operation")} />
      </>;
    case "notification":
    case "email":
      return <>
        {type === "email"
          ? <TextField label="收件人" value={config.to} placeholder="team@northwind.dev" onChange={set("to")} />
          : <TextField label="频道" value={config.channel} placeholder="#channel" mono onChange={set("channel")} />}
        <TextField label="消息" value={config.message} placeholder="可使用运行数据中的 {{字段}}" multiline onChange={set("message")} />
      </>;
    default:
      return <p className="wf-set-description">{meta.description}</p>;
  }
}

type ConnectionsProps = Pick<SettingsProps, "nodes" | "edges" | "onConnect"> & { node: FlowNode };

function Connections({ node, nodes, edges, onConnect }: ConnectionsProps) {
  const outputs = ports(node.type);
  if (!outputs.length) return null;
  const targets = nodes.filter(target => target.id !== node.id && !isTrigger(target.type));
  return <div className="wf-set-group">
    <span className="wf-set-heading">连接</span>
    {outputs.map(port => {
      const links = edges.filter(edge => edge.from === node.id && edge.port === port);
      const available = targets.filter(target => !links.some(edge => edge.to === target.id));
      const label = port === "out" ? "" : portLabels[port];
      return <div className="wf-set-connections" key={port}>
        {label && <span className="wf-set-label">{label}</span>}
        {links.map(edge => {
          const target = nodes.find(other => other.id === edge.to);
          if (!target) return null;
          const name = target.title || nodeMeta(target.type).label;
          return <div key={edge.id} className="wf-set-link">
            <NodeIcon type={target.type} size={14} />
            <span title={name} dir="auto">{name}</span>
            <button type="button" className="ac-icon-btn" aria-label={`断开与${name}的连接`} onClick={() => onConnect(port, target.id, true)}>
              <Icon name="close" size={13} />
            </button>
          </div>;
        })}
        <ShellMenu title="连接到" className="wf-set-targets"
          trigger={<button type="button" className="wf-set-action" aria-label={`${label}连接到…`} disabled={!available.length}>
            <Icon name="link" size={13} />连接到…
          </button>}
          items={available.map((target, index) => ({
            label: available.some(other => other.id !== target.id && other.title === target.title)
              ? `${target.title || nodeMeta(target.type).label} (${index + 1})` : target.title || nodeMeta(target.type).label,
            description: kindLabels[nodeMeta(target.type).kind],
            logo: <NodeIcon type={target.type} size={15} />,
            onSelect: () => onConnect(port, target.id),
          }))} />
      </div>;
    })}
  </div>;
}

const outputs: Partial<Record<NodeType, object>> = {
  signup: { user: { id: "usr_8f2k41", name: "Ada Brooks", email: "ada@brightline.io", domain: "brightline.io" } },
  upload: { file: { name: "contract.pdf", extension: ".pdf", size: 184320 } },
  agent: { segment: "Mid-market", confidence: 0.92 },
  http: { status: 200, company: { name: "Brightline", employees: 140 } },
  branch: { matched: "yes" },
  notification: { delivered: true },
  database: { record_id: "cus_31a9" },
};

function exampleOutput(node: FlowNode) {
  const name = node.title.trim().toLowerCase().replace(/\s+/g, "_") || node.type;
  return JSON.stringify({
    [name]: { type: node.type, executed_at: "2026-11-05T09:41:12.084Z", node_id: node.id, ...outputs[node.type] },
  }, null, 2);
}

export function Settings({ node, nodes, edges, mobile, onChange, onConnect, onDelete, onClose }: SettingsProps) {
  const titleId = useId();
  const popup = useRef<HTMLDivElement>(null);
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  if (!node) return null;
  const { label, kind } = nodeMeta(node.type);
  const trigger = kind === "trigger";
  const edit: Edit = patch => onChange({ ...node, config: { ...node.config, ...patch } });
  const title = node.title || label;
  const name = <TextField label="显示名称" value={node.title} placeholder={label}
    onChange={value => onChange({ ...node, title: value })} />;
  const content = <>
    <header className="wf-set-head">
      <span className="wf-set-icon" data-trigger={trigger ? node.config?.source ? "ready" : "missing" : undefined}>
        <NodeIcon type={node.type} size={15} />
      </span>
      <div className="wf-set-title">
        <b id={titleId} title={title} dir="auto">{title}</b>
        <small>{kindLabels[kind]} · {label}</small>
      </div>
      <button type="button" className="ac-icon-btn" aria-label={`移除${title}`} onClick={onDelete}><Icon name="trash" size={15} /></button>
      <button type="button" className="ac-icon-btn" aria-label="关闭设置" onClick={onClose}><Icon name="close" size={15} /></button>
    </header>
    <div key={node.id} className="wf-set-body">
      <NodeFields node={node} edit={edit} />
      {trigger ? <div className="wf-set-group">
        <span className="wf-set-heading">选项</span>
        <Switch.Root className="wf-set-switch" checked={node.config?.active !== "false"}
          onCheckedChange={active => edit({ active: String(active) })}>
          <span><Switch.Thumb /></span>启用触发器
        </Switch.Root>
        {name}
      </div> : name}
      <Connections node={node} nodes={nodes} edges={edges} onConnect={onConnect} />
      <Field label={<>输出结构 <small>示例数据</small></>}>
        <pre className="wf-set-output" aria-label="输出结构示例数据" dir="ltr">{exampleOutput(node)}</pre>
      </Field>
    </div>
  </>;
  if (!mobile) return <aside className="wf-settings" role="region" tabIndex={-1} aria-labelledby={titleId}>{content}</aside>;
  return <Dialog.Root open onOpenChange={open => { if (!open) onClose(); }}>
    <div ref={setContainer} />
    {container && <Dialog.Portal container={container}>
      <Dialog.Backdrop className="wf-set-backdrop" />
      <Dialog.Popup ref={popup} initialFocus={popup} className="wf-settings" aria-labelledby={titleId} aria-describedby={undefined}>
        {content}
      </Dialog.Popup>
    </Dialog.Portal>}
  </Dialog.Root>;
}
