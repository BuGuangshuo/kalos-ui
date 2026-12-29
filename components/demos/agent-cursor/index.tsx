"use client";

import "../surface.css";
import { useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import {
  KalosAgentCursor,
  acceptSuggestion,
  type AgentCursor,
  type DocBlock,
  type DocCell,
  type DocComment,
  type DocSuggestion,
} from "@/registry/kalos/kalos-agent-cursor";

const brands = [
  <span
    key="claude"
    style={{
      background: "#df7650",
      mask: "url(/decision-card/claude.svg) center/contain no-repeat",
      width: "100%",
      height: "100%",
    }}
  />,
  <svg key="gemini" viewBox="0 0 24 24" aria-hidden>
    <path fill="#3975ff" d="M12 0Q13 10 24 12Q14 13 12 24Q10 14 0 12Q10 10 12 0" />
  </svg>,
  <svg key="mistral" viewBox="0 0 15 13" aria-hidden>
    {["#ffd800", "#ffaf00", "#ff8200", "#ff5100", "#fa3000"].map((fill, i) => (
      <path
        key={fill}
        fill={fill}
        d={
          [
            "M0 0h3v3H0zm12 0h3v3h-3z",
            "M0 3h6v2H0zm9 0h6v2H9z",
            "M0 5h15v3H0z",
            "M0 8h3v2H0zm6 0h3v2H6zm6 0h3v2h-3z",
            "M0 10h3v3H0zm12 0h3v3h-3z",
          ][i]
        }
      />
    ))}
  </svg>,
  <span
    key="openai"
    style={{
      background: "currentColor",
      mask: "url(/decision-card/openai.svg) center/contain no-repeat",
      width: "100%",
      height: "100%",
    }}
  />,
];
const tabs = [
  { id: "doc", label: "Doc" },
  { id: "table", label: "Table" },
];
const intro =
  "Teams lose about 40% of their week to status updates. Pulse turns that work into a short daily brief, so nobody has to write one.";
const code = 'const rollout = {\n  waitlist: "Nov 3",\n  everyone: "second week of November",\n};';
const headline = "Pulse 2.0 – launch brief";
const docEdits = [
  {
    id: "rate",
    agent: "Researcher",
    block: "intro",
    at: intro.indexOf("about"),
    remove: "about 40%",
    insert: "38%",
    note: "Q3 survey of 1,240 teams.",
    start: 2700,
  },
  {
    id: "date",
    agent: "Coder",
    block: "code",
    at: code.indexOf("second"),
    remove: "second week of November",
    insert: "Nov 10",
    note: "Use the same date format as the waitlist.",
    start: 3500,
  },
  {
    id: "name",
    agent: "Writer",
    block: "title",
    at: headline.indexOf("brief"),
    remove: "brief",
    insert: "plan",
    note: "It's a plan with dates now, not a brief",
    start: 4150,
  },
];
const tableEdits = [
  {
    id: "due",
    agent: "Planner",
    block: "3-2",
    at: 0,
    remove: "Nov 12",
    insert: "Nov 10",
    note: "Send on launch day.",
    start: 2300,
  },
  {
    id: "owner",
    agent: "Analyst",
    block: "4-1",
    at: 0,
    remove: "—",
    insert: "Maya",
    note: "Maya is hosting the Q&A.",
    start: 3200,
  },
  {
    id: "status",
    agent: "Ops",
    block: "2-3",
    at: 0,
    remove: "To do",
    insert: "Doing",
    note: "Recording has started.",
    start: 3550,
  },
];
function tableBlocks(t: number): DocBlock[] {
  const data = [
    ["Task", "Owner", "Due", "Status"],
    ["Write the launch post", "Writer", "Nov 3", "Doing"],
    ["Record the demo video", "Designer", "Nov 5", "To do"],
    ["Email the waitlist", "Ops", "Nov 12", "To do"],
    ["Live Q&A", "—", "Nov 14", "Idea"],
  ];
  for (const [start, row] of [
    [5650, ["Press kit", "Designer", "Nov 8", "To do"]],
    [8050, ["Partner email", "Ops", "Nov 11", "To do"]],
  ] as const) {
    if (t < start) continue;
    data.push(row.map((s, i) => s.slice(0, Math.max(0, Math.floor((t - start - i * 640) / 48)))));
  }
  const rows = data.map((row, r) =>
    row.map((text, c): DocCell => ({
      id: r + "-" + c,
      text,
      tone: r && c === 3 ? (text === "Doing" ? "blue" : text === "Idea" ? "orange" : "neutral") : undefined,
    })),
  );
  return [
    { id: "title", kind: "title", text: "Pulse 2.0 – launch tasks" },
    { id: "tasks", kind: "table", rows },
  ];
}
function docBlocks(t: number): DocBlock[] {
  return [
    { id: "title", kind: "title", text: headline },
    { id: "intro", text: intro },
    { id: "image", kind: "image", width: t < 3550 ? 0.5 : 0.36, float: "left", loading: true, alt: "Launch preview" },
    {
      id: "hero",
      text: "The hero is the brief itself: one calm screen a team lead reads on Monday morning. Short, current and written from the work, so the week starts without a status meeting.",
    },
    { id: "section", kind: "heading", text: "Rollout" },
    { id: "code", kind: "code", text: code },
    { id: "launch", text: "Launch week: one short post, a demo video and an email to the waitlist." },
    { id: "features", kind: "heading", text: "What ships" },
    { id: "briefs", kind: "item", text: "Daily briefs for every project, written from the work itself" },
    { id: "nudges", kind: "item", text: "Nudges when a task has been quiet for too long" },
  ];
}
function timeline(
  table: boolean,
  t: number,
  blocks: DocBlock[],
  comments: DocComment[],
): Record<string, AgentCursor | null> {
  const writing = comments.find((c) => c.open);
  if (table) {
    const adding = (row: number, start: number, agent: string): AgentCursor => {
      const col = Math.min(3, Math.floor((t - start) / 640));
      const cell = blocks[1].rows?.[row]?.[col];
      return {
        block: cell?.id ?? "tasks",
        at: cell?.text.length,
        typing: !!cell,
        point: cell ? undefined : [agent === "Planner" ? 0.06 : 0.1, 0.93],
        doing: "Adding a task",
      };
    };
    return {
      Planner:
        t > 12300
          ? null
          : t < 5400
            ? {
                block: "3-2",
                doing: t < 1700 ? "Checking the dates" : "Fixing the date",
                typing: t >= 2300,
                select: t >= 1700 && t < 2300 ? [0, 6] : false,
              }
            : t < 7350
              ? { block: "4-2", doing: "Checking the Q&A date" }
              : t < 10900
                ? adding(6, 8050, "Planner")
                : { block: "6-0", at: 13, doing: "Done" },
      Analyst:
        t < 600 || t > 9050
          ? null
          : t < 4200
            ? { block: "4-1", doing: t < 2650 ? "Finding an owner" : "Assigning", typing: t >= 3200 }
            : adding(5, 5650, "Analyst"),
      Ops: t < 900 || t > 7100 ? null : { block: "2-3", doing: "Updating the status", typing: t >= 3550 },
      Reviewer:
        t < 1300 || t > 7950
          ? null
          : writing
            ? { in: "comment", block: writing.id, at: writing.text.length, typing: true, doing: "Leaving a note" }
            : { block: t < 4050 ? "1-0" : "2-0", at: 6, doing: t < 4050 ? "Reading the tasks" : "Reading on" },
    };
  }
  return {
    Researcher:
      t > 9800
        ? null
        : writing
          ? { in: "comment", block: writing.id, at: writing.text.length, typing: true, doing: "Adding the source" }
          : t >= 8050
            ? { block: "intro", at: 85, doing: "Done" }
            : {
                block: "intro",
                at: 11,
                doing: t < 2550 ? "Checking the numbers" : "Fixing the number",
                select: t >= 1750 && t < 2700 ? [11, 20] : false,
                typing: t >= 2700,
              },
    Designer:
      t < 550 || t > 5600
        ? null
        : {
            block: "image",
            point: t >= 2900 && t < 4250 ? [1, 1] : [0.55, 0.5],
            select: t >= 2900 && t < 4250,
            doing: t < 2900 ? "Waiting for the render" : t < 4250 ? "Resizing the hero" : "Looks right",
          },
    Coder:
      t < 850 || t > 8800
        ? null
        : {
            block: "code",
            at: t < 6000 ? code.indexOf("second") : code.indexOf("waitlist"),
            select: t >= 1900 && t < 3500 ? [code.indexOf("second"), code.indexOf("November") + 8] : false,
            typing: t >= 3500 && t < 6000,
            doing: t < 1850 ? "Reading the config" : t < 6000 ? "Fixing the date" : "Checking the rest",
          },
    Writer:
      t < 1250 || t > 5350
        ? null
        : {
            block: "title",
            at: t < 1700 ? 16 : headline.indexOf("brief"),
            select: t >= 2200 && t < 4150 ? [headline.indexOf("brief"), headline.length] : false,
            typing: t >= 4150,
            doing: t < 2150 ? "Reading the brief" : t < 4150 ? "Finding a sharper title" : "Renaming",
          },
  };
}

type Decisions = Record<string, "accepted" | "rejected">;
function Playback({ tab, changeTab, compact }: { tab: string; changeTab: (id: string) => void; compact: boolean }) {
  const table = tab === "table";
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref);
  const [t, setTime] = useState(0);
  const elapsedTime = useRef(0);
  const [decisions, decide] = useState<Decisions>({});
  const [replies, reply] = useState<Record<string, string>>({});
  const [resolved, resolve] = useState<string[]>([]);
  useEffect(() => {
    if (!visible) return;
    const node = ref.current!;
    let time = elapsedTime.current;
    const timer = setInterval(() => {
      if (document.hidden || node.querySelector(".kac-popup,.kac-pin:focus-within,.kac-pin:hover")) return;
      time += 50;
      if (time >= (table ? 16500 : 14500)) {
        time = 0;
        decide({});
        resolve([]);
        reply({});
      }
      elapsedTime.current = time;
      setTime(time);
    }, 50);
    return () => clearInterval(timer);
  }, [visible, table]);
  const edits = table ? tableEdits : docEdits;
  let blocks = table ? tableBlocks(t) : docBlocks(t);
  const suggestions: DocSuggestion[] = [];
  for (const edit of edits) {
    if (t < edit.start) continue;
    const action = decisions[edit.id] ?? (edit === edits[0] && t > (table ? 9500 : 7650) ? "accepted" : null);
    if (action === "accepted") {
      blocks = acceptSuggestion(blocks, [edit], edit.id).blocks;
      const status = blocks[1]?.rows?.[2]?.[3];
      if (edit.id === "status" && status) status.tone = "blue";
    } else if (!action) suggestions.push({ ...edit, insert: edit.insert.slice(0, Math.floor((t - edit.start) / 95)) });
  }
  const start = table ? 4000 : 5500;
  const note = table ? "Draft is in – ready for review today." : "Q3 survey of 1,240 teams: 38%, not 40%.";
  const comments: DocComment[] = table
    ? []
    : [
        {
          id: "format",
          agent: "Coder",
          block: "section",
          x: 0.026,
          y: 13,
          text: 'Should waitlist and everyone share one date format? I\'d use "Nov 3" everywhere.',
        },
      ];
  if (t >= start)
    comments.push({
      id: "source",
      agent: table ? "Reviewer" : "Researcher",
      block: table ? "tasks" : "intro",
      x: table ? 0.132 : 0.026,
      y: table ? 28 : -16,
      text: note.slice(0, Math.floor((t - start) / 38)),
      open: t < start + 2400,
    });
  const pins = comments
    .filter((c) => !resolved.includes(c.id))
    .map((c) => (replies[c.id] ? { ...c, text: c.text + "\n" + replies[c.id] } : c));
  const cursors = timeline(table, t, blocks, pins);
  const ends = table ? [12300, 9050, 7100, 7950] : [9800, 5600, 8800, 5350];
  const agents = Object.keys(cursors).map((name, i) => {
    const elapsed = Math.max(0, Math.min(t, ends[i]) - [0, 550, 850, 1250][i]);
    return {
      id: name,
      name,
      avatar: brands[table ? [1, 0, 2, 3][i] : i],
      cost: elapsed
        ? Math.round(4 + (elapsed * (table ? [0.036, 0.033, 0.022, 0.018] : [0.039, 0.042, 0.027, 0.024])[i]) / 10) /
          100
        : undefined,
    };
  });
  return (
    <div ref={ref} style={{ width: "100%", maxWidth: 700 }}>
      <KalosAgentCursor
        agents={agents}
        blocks={blocks}
        cursors={cursors}
        comments={pins}
        suggestions={suggestions}
        title="Product / Launches"
        height={compact ? 408 : 620}
        tabs={tabs}
        tab={tab}
        onTabChange={changeTab}
        onAccept={(s) => decide((d) => ({ ...d, [s.id]: "accepted" }))}
        onReject={(s) => decide((d) => ({ ...d, [s.id]: "rejected" }))}
        onAcceptAll={() => decide((d) => ({ ...d, ...Object.fromEntries(suggestions.map((s) => [s.id, "accepted"])) }))}
        onResolveComment={(c) => resolve((ids) => [...ids, c.id])}
        onReply={(c, text) => reply((r) => ({ ...r, [c.id]: [r[c.id], "You: " + text].filter(Boolean).join("\n") }))}
      />
    </div>
  );
}

export function AgentCursorDemo({ compact = false }: { compact?: boolean }) {
  const [tab, setTab] = useState("doc");
  return <Playback key={tab} tab={tab} changeTab={setTab} compact={compact} />;
}

export default function Demo() {
  return (
    <div className="kalos-demo-surface" data-component="kalos-agent-cursor">
      <AgentCursorDemo />
    </div>
  );
}
