"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { useFrame } from "../ai-chat-shell/app-shell";
import { Icon } from "../ai-chat-shell/icons";
import { Comments, type CommentHandle } from "./comments";
import { CanvasToolbar, PathBar } from "./controls";
import { connection, isTrigger, nodeMeta, ports, sampleEdges, sampleNodes, type FlowEdge, type FlowNode, type Graph, type NodeType, type Point, type Port, type View } from "./data";
import { clamp, fitView, H, magnify, neighbor, outlet, reveal, screen, snap, W, world } from "./geometry";
import { useCanvasGestures, useCanvasHandler } from "./gestures";
import type { WorkflowProps } from "./index";
import { Connections, nameOf, NodeCard } from "./nodes";
import { Palette } from "./palette";
import { RunPanel, useWorkflowRun } from "./run-panel";
import { Settings } from "./settings";

type Props = WorkflowProps & {
  workspace: string;
  onNavigate: (page: string) => void;
  navigation: { page: string; revision: number };
};
type Picker = { from: FlowNode; port: Port; point?: Point };

export function Workflow({ mode, nodes: initialNodes, edges: initialEdges, workspace, user, project, branch, comments,
  stepResults, onChange, onPublish, navigation, onNavigate }: Props) {
  const { notify } = useFrame();
  const frame = useRef<HTMLDivElement>(null);
  const notes = useRef<CommentHandle>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [paletteOpen, setPalette] = useState(true);
  const [sheet, setSheet] = useState(false);
  const [comment, setComment] = useState(false);
  const [selected, select] = useState<string | null>(null);
  const [edgeId, setEdge] = useState<string | null>(null);
  const [settings, setSettings] = useState(false);
  const [picker, setPicker] = useState<Picker | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);
  const [camera, setCamera] = useState<View | null>(null);
  const [animate, setAnimate] = useState(false);
  const [graph, setGraph] = useState<Graph>(() => mode === "empty" ? { nodes: [], edges: [] } : {
    nodes: initialNodes ?? sampleNodes, edges: initialEdges ?? (initialNodes ? [] : sampleEdges),
  });
  const history = useRef<Graph[]>([]);
  const future = useRef<Graph[]>([]);
  const unique = useRef(0);
  const { nodes, edges } = graph;
  const loading = mode === "loading";
  const run = useWorkflowRun({ nodes, edges, stepResults, loading });
  const mobile = size.width < 640;
  const palette = mobile ? sheet : paletteOpen;
  const current = nodes.find(node => node.id === selected);
  const right = settings && current && !mobile ? 330 : 0;
  const left = palette && !mobile ? 226 : 0;
  const bounds = { ...size, height: size.height - run.height, left, right, mobile };
  const midpoint = { x: (size.width + left - right) / 2, y: bounds.height / 2 };
  const view = camera ?? fitView(nodes, { ...size, mobile, left: mobile ? 0 : 220, right: 0 }, true);
  const placeholder = !["工作流", "运行记录"].includes(navigation.page);
  const nodeElement = (node: FlowNode) => frame.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(node.id)}"] .wf-node`);
  const focusNode = (node?: FlowNode) => (node && nodeElement(node))?.focus({ preventScroll: true });

  useLayoutEffect(() => {
    const root = frame.current!;
    let narrow = root.clientWidth < 640;
    const measure = () => {
      const width = root.clientWidth;
      const height = root.clientHeight;
      if (!width || !height) return;
      if (narrow !== (width < 640)) {
        narrow = width < 640;
        setCamera(null);
        setAnimate(false);
        setSheet(false);
        setSettings(false);
        setPicker(null);
      }
      setSize({ width, height });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  const changeView = (next: View, smooth = true) => {
    setAnimate(smooth);
    setCamera(next);
  };
  const fit = () => changeView(fitView(nodes, { ...bounds, left: left ? 220 : 0 }));
  const zoom = (scale: number) => changeView(magnify(view, { x: size.width / 2, y: bounds.height / 2 }, scale));
  const follow = useCanvasHandler((id: string) => {
    const node = nodes.find(n => n.id === id);
    if (node) changeView(reveal(view, node, bounds));
  });
  useEffect(() => {
    const id = run.currentId;
    if (!id) return;
    const request = requestAnimationFrame(() => follow(id));
    return () => cancelAnimationFrame(request);
  }, [follow, run.currentId]);
  const navigate = useCanvasHandler((page: string) => {
    if (page === "运行记录") run.setTab("运行记录");
    if (run.open !== (page === "运行记录")) run.toggle();
  });
  useEffect(() => {
    if (!navigation.revision) return;
    const request = requestAnimationFrame(() => navigate(navigation.page));
    return () => cancelAnimationFrame(request);
  }, [navigate, navigation]);

  const commit = (next: Graph, record = true) => {
    if (loading) return;
    if (record) {
      history.current = [...history.current.slice(-79), graph];
      future.current = [];
    }
    if (!camera) setCamera(view);
    setGraph(next);
    onChange?.(next);
  };
  const changeNode = (updated: FlowNode) => commit({ edges, nodes: nodes.map(n => n.id === updated.id ? updated : n) });
  const clear = () => { select(null); setEdge(null); setSettings(false); setPicker(null); };
  const undo = (redo: boolean) => {
    const next = (redo ? future : history).current.pop();
    if (!next) return;
    (redo ? history : future).current.push(graph);
    clear();
    commit(next, false);
  };
  const remove = (node: FlowNode) => {
    const rest = nodes.filter(n => n.id !== node.id);
    commit({ nodes: rest, edges: edges.filter(e => e.from !== node.id && e.to !== node.id) });
    clear();
    focusNode(rest[Math.min(nodes.indexOf(node), rest.length - 1)]);
    notify(`已移除${nameOf(node)}`);
  };
  const connect = (from: string, port: Port, to: string, disconnect = false) => {
    const exists = edges.find(e => e.from === from && e.to === to && e.port === port);
    if (disconnect === !!exists) commit({
      nodes, edges: exists ? edges.filter(e => e !== exists) : [...edges, connection(from, to, port)],
    });
  };
  const freePort = (node: FlowNode) => ports(node.type).find(port => !edges.some(e => e.from === node.id && e.port === port));
  const openPicker = (from: FlowNode, port: Port, point?: Point) => {
    select(from.id);
    setEdge(null);
    setSettings(false);
    setPicker({ from, port, point });
  };
  const add = (type: NodeType, drop?: Point, origin?: Picker) => {
    if (loading) return;
    const parent = origin?.from;
    const center = world({ x: size.width / 2, y: bounds.height / 2 }, view);
    const point = drop ?? (parent ? {
      x: parent.x + (origin.port === "out" ? 0 : origin.port === "yes" ? -160 : 160), y: parent.y + 150,
    } : { x: center.x - W / 2, y: center.y - H / 2 });
    let x = snap(point.x);
    const y = snap(point.y);
    if (!drop) {
      const row = nodes.filter(n => Math.abs(n.y - y) < H + 26).sort((a, b) => a.x - b.x);
      for (const n of row) {
        if (Math.abs(n.x - x) < W + 16) x = snap(n.x + 330);
      }
    }
    let id: string;
    do { id = `${type}-${++unique.current}`; } while (nodes.some(n => n.id === id));
    const node = { id, type, title: nodeMeta(type).label, x, y };
    const nextEdges = parent && !isTrigger(type) ? [...edges, connection(parent.id, id, origin.port)] : edges;
    commit({ nodes: [...nodes, node], edges: nextEdges });
    select(id);
    setEdge(null);
    setSheet(false);
    setPicker(null);
    setSettings(false);
    setFresh(id);
    if (!drop) changeView(reveal(view, node, { ...bounds, right: 0 }));
    notify(`已添加${node.title}`);
  };
  const openNode = (node: FlowNode, edit: boolean) => {
    select(node.id);
    setEdge(null);
    setPicker(null);
    setSettings(edit);
    const right = edit && !mobile ? 330 : 0;
    const hideList = !!right && size.width - right - left < W + 40;
    if (hideList) setPalette(false);
    if (!mobile || !edit) changeView(reveal(view, node, { ...bounds, right, left: hideList ? 0 : left }));
    if (!edit) focusNode(node);
  };
  const closeSettings = () => { setSettings(false); focusNode(current); };
  const gestures = useCanvasGestures({
    frame, view, nodes, move: node => { changeNode(node); select(node.id); setEdge(null); },
    add, pan: next => changeView(next, false),
    connect: (node, port, target, point) => {
      if (target) connect(node.id, port, target.id);
      else openPicker(node, port, point);
    },
    tap: point => {
      clear();
      if (comment) {
        notes.current?.place(point);
        setComment(false);
      }
    },
  });

  const focusEdge = (edge: FlowEdge) => {
    setEdge(edge.id);
    setSettings(false);
    frame.current?.querySelector<SVGPathElement>(`[data-edge="${CSS.escape(edge.id)}"]`)?.focus({ preventScroll: true });
  };
  const onNodeKey = (e: KeyboardEvent, node: FlowNode) => {
    const { key } = e;
    if (key === "Enter") {
      openNode(node, true);
      focusPanel.current = true;
    } else if (key === "Delete" || key === "Backspace") remove(node);
    else if (key === "a" || key === "A") {
      const port = freePort(node);
      if (port) openPicker(node, port);
    } else if (key === "e" || key === "E") {
      const edge = edges.find(edge => edge.from === node.id || edge.to === node.id);
      if (edge) { select(node.id); focusEdge(edge); }
    } else if (key.startsWith("Arrow") || key === "Home" || key === "End") {
      if (e.altKey && key.startsWith("Arrow")) {
        const step = e.shiftKey ? 50 : 10;
        const x = node.x + (key === "ArrowLeft" ? -step : key === "ArrowRight" ? step : 0);
        const y = node.y + (key === "ArrowUp" ? -step : key === "ArrowDown" ? step : 0);
        changeNode({ ...node, x, y });
        changeView(reveal(view, { x, y }, bounds));
      } else {
        const next = neighbor(nodes, edges, node, key);
        if (next) openNode(next, false);
      }
    } else return;
    e.preventDefault();
  };
  const focusPanel = useRef(false);
  useLayoutEffect(() => {
    if (!focusPanel.current) return;
    frame.current?.querySelector<HTMLElement>(".wf-settings")?.focus({ preventScroll: true });
    focusPanel.current = false;
  });

  const onEdgeKey = (e: KeyboardEvent, edge: FlowEdge) => {
    const links = edges.filter(e => e.from === selected || e.to === selected);
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      const index = links.indexOf(edge) + (e.key === "ArrowRight" ? 1 : -1);
      if (links.length) focusEdge(links[(index + links.length) % links.length]);
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      const node = nodes.find(n => n.id === (e.key === "ArrowDown" ? edge.to : edge.from));
      if (node) openNode(node, false);
    } else return;
    e.preventDefault();
  };

  const shortcut = useCanvasHandler((e: globalThis.KeyboardEvent) => {
    if (e.defaultPrevented || e.isComposing || placeholder || !(e.target instanceof Element)) return;
    if (e.target !== document.body && !frame.current?.contains(e.target)) return;
    if (e.target.closest('[role="dialog"], [role="listbox"], [role="menu"]')) return;
    if (e.key === "Escape") {
      if (gestures.draft || gestures.ghost || gestures.moving) gestures.cancel();
      else if (picker) { setPicker(null); focusNode(picker.from); }
      else if (notes.current?.close()) return;
      else if (settings) closeSettings();
      else if (sheet) setSheet(false);
      else if (run.open) run.close();
      else if (comment) setComment(false);
      else if (edgeId) { setEdge(null); focusNode(current); }
      else clear();
      return;
    }
    if (e.target.closest("textarea, input, select, [contenteditable], .wf-comments, .wf-settings, .wf-run-panel")) return;
    if (e.ctrlKey || e.metaKey) {
      if (e.key.toLowerCase() !== "z") return;
      undo(e.shiftKey);
    } else if (e.key === "Delete" || e.key === "Backspace") {
      if (edgeId) {
        commit({ nodes, edges: edges.filter(edge => edge.id !== edgeId) });
        setEdge(null);
        focusNode(current);
      } else if (current) remove(current);
    } else if (e.code === "Space" && !e.target.closest("button")) gestures.setSpace(true);
    else if (e.key === "v" || e.key === "c") setComment(e.key === "c");
    else if (e.key === "=" || e.key === "+") zoom(view.zoom * 1.2);
    else if (e.key === "-") zoom(view.zoom / 1.2);
    else if (e.code === "Digit1" && e.shiftKey) fit();
    else return;
    e.preventDefault();
  });
  useEffect(() => {
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [shortcut]);

  const visible = gestures.moving ? nodes.map(n => n.id === gestures.moving?.id ? gestures.moving : n) : nodes;
  const lookup = new Map(visible.map(n => [n.id, n]));
  const point = picker && screen(picker.point ?? outlet(picker.from, picker.port), view);
  const anchor = point && {
    x: clamp(point.x - 120, 8, size.width - 248),
    y: clamp(point.y + 382 > bounds.height ? point.y - 340 : point.y + 42, 8, bounds.height - 348),
  };
  // Measure the canvas before painting the graph at its initial zoom and position.
  if (!size.width || !size.height) return <div className="wf" ref={frame} />;

  // Keep the dot grid legible when the canvas zooms out.
  let grid = 20 * view.zoom;
  while (grid < 16) grid *= 2;
  const transform = `translate(${view.x}px, ${view.y}px) scale(${view.zoom})`;
  const vars = { "--wf-run-height": run.height + "px", "--wf-tools-x": midpoint.x + "px" } as CSSProperties;
  return <div className="wf" ref={frame} style={vars} data-resizing={run.resizing || undefined} {...gestures.events}>
    <PathBar workspace={workspace} project={project ?? "新客户引导"} branch={branch ?? "Main"} onNavigate={onNavigate}
      onPublish={onPublish && (target => onPublish(target, graph))} />
    {palette && <Palette mobile={mobile} onClose={() => mobile ? setSheet(false) : setPalette(false)}
      onDrag={gestures.begin} onAdd={type => {
        const port = current && freePort(current);
        add(type, undefined, current && port && !isTrigger(type) ? { from: current, port } : undefined);
      }} />}
    <div className="wf-viewport" role="region" aria-label="工作流画布" tabIndex={-1} aria-busy={loading}
      data-tool={gestures.space ? "pan" : comment ? "comment" : "select"} data-moving={gestures.panning || undefined}
      data-animate={animate || undefined}
      style={{ backgroundPosition: `${view.x}px ${view.y}px`, backgroundSize: `${grid}px ${grid}px` }}
      onPointerDown={e => { if (e.target === e.currentTarget) gestures.begin(e); }}>
      <div className="wf-world" style={{ transform }}>
        <Connections edges={edges} lookup={lookup} run={run} selected={edgeId} draft={gestures.draft} onKey={onEdgeKey}
          onSelect={edge => { select(edge.from); focusEdge(edge); }} />
        {visible.map(node => <NodeCard key={node.id} node={node} lookup={lookup} edges={edges} run={run}
          tabStop={node.id === (current?.id ?? nodes[0]?.id)} selected={!edgeId && selected === node.id}
          fresh={fresh === node.id} dragging={gestures.moving?.id === node.id}
          target={gestures.draft?.target?.id === node.id} onDown={gestures.begin} onAdd={openPicker}
          onKey={onNodeKey} onOpen={() => openNode(node, true)} />)}
      </div>
      {!nodes.length && !loading && <div className="wf-welcome">
        <span><Icon name="flash" size={18} /></span>
        <b>添加触发器</b><p>从节点列表拖入触发器，或在这里添加一个。</p>
        <button type="button" className="wf-btn" onClick={() => add("signup")}><Icon name="plus" size={14} />添加触发器</button>
      </div>}
      <Comments ref={notes} initial={comments} view={view} author={user?.name ?? "Alex Morgan"} />
    </div>
    {gestures.ghost && <div className="wf-world wf-ghost-layer" style={{ transform }}>
      <NodeCard node={gestures.ghost} lookup={lookup} edges={[]} run={run} ghost />
    </div>}
    <CanvasToolbar palette={palette} togglePalette={() => mobile ? setSheet(!sheet) : setPalette(!paletteOpen)}
      comment={comment} setComment={setComment} zoom={view.zoom} onZoom={zoom} onFit={fit} run={run} />
    <RunPanel run={run} onSelect={(id, edit) => {
      const node = lookup.get(id);
      if (node) openNode(node, edit);
    }} />
    <Settings node={settings ? current ?? null : null} nodes={nodes} edges={edges} mobile={mobile}
      onChange={changeNode} onConnect={(port, to, remove) => current && connect(current.id, port, to, remove)}
      onDelete={() => current && remove(current)} onClose={closeSettings} />
    {picker && anchor && <Palette anchor={anchor} mobile={mobile} onClose={() => setPicker(null)}
      onAdd={type => add(type, picker.point && { x: picker.point.x - W / 2, y: picker.point.y }, picker)} />}
    {placeholder && <div className="wf-placeholder">
      <span><Icon name="inbox" size={20} /></span><b>{navigation.page}</b>
      <button type="button" className="wf-btn" onClick={() => onNavigate("工作流")}><Icon name="back" size={14} />返回工作流</button>
    </div>}
  </div>;
}
