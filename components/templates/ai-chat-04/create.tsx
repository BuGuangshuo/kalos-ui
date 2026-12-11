"use client";

import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { useRef, useState, type CSSProperties, type FormEvent, type RefObject } from "react";
import type { Agent } from "./data";
import { AgentMark, ModelLogo } from "./visuals";
import "./detail.css";

const models = ["Opus 5.5", "Sonnet 5.5", "Haiku 5.5", "GPT-6", "GPT-6 mini", "Gemini 3.8 Pro", "Gemini 3.8 Flash", "Grok 5"];
const colors = [["蓝色", "#0190fe"], ["紫色", "#a651f0"], ["青色", "#13b3a0"], ["粉色", "#ee3e9e"], ["橙色", "#f28a2e"], ["黄色", "#e8b000"]] as const;
type CreateProps = { open: boolean; onClose: () => void; onCreate: (agent: Agent) => void };

function AgentForm({ onClose, onCreate, nameRef }: Omit<CreateProps, "open"> & { nameRef: RefObject<HTMLInputElement | null> }) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [model, setModel] = useState(models[1]);
  const [color, setColor] = useState<string>(colors[0][1]);
  const valid = Boolean(name.trim() && role.trim());
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!valid) return;
    onCreate({id: crypto.randomUUID(), name: name.trim(), role: role.trim(), model, color, status:"idle", runs:0, cost:0, daily:Array(14).fill(0), owner:"Alex Morgan", instructions:"", skills:[], apps:[], recent:[]});
    onClose();
  }
  return <form onSubmit={submit} onKeyDown={event => {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) { event.preventDefault(); event.currentTarget.requestSubmit(); }
  }}>
    <header className="ag-form-head"><span className="ag-form-mark"><AgentMark name={name || "智能体"} color={color} size={20}/></span>
      <div><Dialog.Title>新建智能体</Dialog.Title></div>
      <Dialog.Close title="关闭" aria-label="关闭"><X size={15}/></Dialog.Close>
    </header>
    <div className="ag-form-fields">
      <label><span>名称</span><input ref={nameRef} value={name} maxLength={40} placeholder="例如：Scout" onChange={e=>setName(e.target.value)} required/></label>
      <label><span>职责</span><textarea value={role} rows={2} maxLength={120} placeholder="例如：寻找与现有客户相似的潜在客户" onChange={e=>setRole(e.target.value)} required/></label>
      <fieldset><legend>模型</legend><div className="ag-models">{models.map(value => <label key={value}><input type="radio" name="model" value={value} checked={model===value} onChange={()=>setModel(value)}/><ModelLogo name={value} size={14}/>{value}</label>)}</div></fieldset>
      <fieldset><legend>颜色</legend><div className="ag-colors">{colors.map(([label,value]) => <label key={value} title={label} style={{"--ag-swatch":value} as CSSProperties}><input type="radio" name="color" aria-label={label} value={value} checked={color===value} onChange={()=>setColor(value)}/></label>)}</div></fieldset>
    </div>
    <footer className="ag-form-foot"><Dialog.Close>取消</Dialog.Close><button className="ag-submit" disabled={!valid} type="submit">创建智能体</button></footer>
  </form>;
}

export function CreateAgent({open,onClose,onCreate}: CreateProps) {
  const nameRef = useRef<HTMLInputElement>(null);
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  return <Dialog.Root open={open} onOpenChange={next=>{if(!next)onClose();}}>
    <div ref={setContainer} className="ag-portal"/>
    {container && <Dialog.Portal container={container}><Dialog.Backdrop className="ag-modal-backdrop"/><Dialog.Popup className="ag-modal" initialFocus={nameRef}><AgentForm nameRef={nameRef} onClose={onClose} onCreate={onCreate}/></Dialog.Popup></Dialog.Portal>}
  </Dialog.Root>;
}
