import { useEffect, useEffectEvent, useState } from "react";
import { stepDelay } from "../ai-chat-shell/workflow-motion";
import { steps, type Status } from "./data";

type Phase = "build" | "first" | "fix" | "retry" | "passed" | "wait" | "later" | "live" | "complete" | "manual" | "tested";
export type RunMode = "live" | "sample";

export function useRun(active: boolean, onRun?: (mode: RunMode) => void) {
  const [phase, setPhase] = useState<Phase>("build");
  const [cursor, setCursor] = useState(0);
  const [entering, setEntering] = useState(false);
  const [pick, setPick] = useState<number | null>(null);
  const [updated, setUpdated] = useState(false);
  const [answer, setAnswer] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const failed = phase === "first" || phase === "fix";
  const live = phase === "live" || phase === "complete";
  const running = phase === "first" || phase === "retry" || phase === "live" || phase === "manual";
  const building = phase === "build";
  const count = !active ? 0 : building ? Math.min(cursor, steps.length) : steps.length;
  const order = [0, 1, 6, 2, 3, failed ? 5 : 4];
  const current = building ? count - 1 : running ? order[cursor] : order[order.length - 1];
  // Follow the incoming wire first. Only add the step to the logs once it lights up.
  const visited = building ? [] : order.slice(0, running ? cursor + (entering ? 0 : 1) : order.length);
  const status = (index: number): Status => {
    if (running && !entering && current === index) return "running";
    if (!visited.includes(index)) return visited.length === order.length ? "skipped" : "idle";
    return failed && index === 3 ? "warning" : "done";
  };
  const selected = pick ?? visited.at(-1) ?? null;
  function select(index: number) {
    setCollapsed(false);
    setPick(index);
  }
  function begin(next: "first" | "retry" | "live" | "manual") {
    setPhase(next);
    setCursor(0);
    setEntering(false);
    setPick(null);
    setCollapsed(false);
    onRun?.(next === "live" ? "live" : "sample");
  }

  // Only the next beat is scheduled. Changing chat or replaying cancels it.
  const advance = useEffectEvent(() => {
    if (building && cursor === steps.length + 1) begin("first");
    else if (phase === "fix") begin("retry");
    else if (phase === "passed") setPhase("wait");
    else if (entering) setEntering(false);
    else if (running && cursor === order.length - 1) {
      if (live) setUpdated(true);
      setPhase(failed ? "fix" : live ? "complete" : updated ? "tested" : "passed");
    } else {
      if (running) setEntering(true);
      setCursor(value => value + 1);
    }
  });
  const delay = building ? (cursor === 0 ? 1450 : cursor === steps.length ? 700 : cursor > steps.length ? 1220 : 470)
    : running ? stepDelay(entering, cursor) : phase === "fix" ? 4100 : phase === "passed" ? 1070 : null;
  useEffect(() => {
    if (!active || delay === null) return;
    const timer = window.setTimeout(() => advance(), delay);
    return () => window.clearTimeout(timer);
  }, [active, phase, cursor, delay]);

  return {
    phase, failed, live, running, entering, count, visited, current, selected, status, select, updated, answer, collapsed, setCollapsed,
    waiting: phase === "wait", built: !building || cursor > steps.length,
    canTest: active && !building && !running && phase !== "fix" && phase !== "passed",
    test() { setAnswer(""); begin("manual"); },
    resolve(yes: boolean) {
      setAnswer(yes ? "运行实测" : "暂不运行");
      if (yes) begin("live");
      else setPhase("later");
    },
  };
}
export type Run = ReturnType<typeof useRun>;
