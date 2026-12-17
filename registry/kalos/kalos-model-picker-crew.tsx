"use client";

import { Switch } from "@base-ui/react/switch";
import { Check, ChevronDown, Globe, Lightbulb } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  modelPickerCss,
  pickerDefaults,
  pickerStyleHref,
} from "@/components/ui/kalos-model-picker-crew-styles";

export type PickerModel = {
  id: string;
  name: string;
  description?: string;
  icon?: ReactNode;
  speed?: number;
  quality?: number;
  cost?: number;
  latencyMs?: number;
  pricePerM?: number;
};
const levels = ["low", "medium", "high"] as const;
export type PickerEffort = (typeof levels)[number];
const multiplier = { low: 1.6, medium: 2.5, high: 4 };
export type KalosModelPickerCrewProps = {
  models: readonly PickerModel[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  thinking?: boolean;
  defaultThinking?: boolean;
  onThinkingChange?: (on: boolean) => void;
  webSearch?: boolean;
  defaultWebSearch?: boolean;
  onWebSearchChange?: (on: boolean) => void;
  effort?: PickerEffort;
  defaultEffort?: PickerEffort;
  onEffortChange?: (level: PickerEffort) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (on: boolean) => void;
  previewId?: string | null;
  side?: "top" | "bottom";
  align?: "start" | "end";
  className?: string;
};

function useSetting<T>(
  value: T | undefined,
  initial: T,
  notify?: (value: T) => void,
) {
  const [local, set] = useState(initial);
  return [
    value ?? local,
    useCallback(
      (next: T) => {
        if (value === undefined) set(next);
        notify?.(next);
      },
      [value, notify],
    ),
  ] as const;
}

function Badge({ model }: { model: PickerModel }) {
  return (
    <span aria-hidden className="kmp-badge">
      {model.icon ?? Array.from(model.name)[0]?.toUpperCase()}
    </span>
  );
}

function ModelName({ name }: { name: string }) {
  const [names, setNames] = useState({ current: name, previous: "" });
  if (names.current !== name)
    setNames({ current: name, previous: names.current });
  return (
    <span className="kmp-swap" key={name}>
      {names.previous && (
        <span
          aria-hidden
          className="kmp-old"
          onAnimationEnd={() => setNames({ current: name, previous: "" })}
        >
          {names.previous}
        </span>
      )}
      <span className="kmp-name">{name}</span>
    </span>
  );
}

function Ratings({ model }: { model: PickerModel }) {
  const scores = [model.speed, model.quality, model.cost];
  if (scores.every((n) => n == null))
    return <span className="kmp-varies">动态分配</span>;
  return (
    <span className="kmp-columns">
      {scores.map((n, c) => (
        <span
          key={c}
          role="img"
          aria-label={["速度", "质量", "成本"][c] + (n ?? "未知")}
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <i
              key={i}
              data-filled={i < (n ?? 0)}
              style={{
                animationDelay:
                  c * pickerDefaults.columnDelay +
                  i * pickerDefaults.stagger +
                  "ms",
              }}
            />
          ))}
        </span>
      ))}
    </span>
  );
}

function RollingNumber({
  value,
  price = false,
}: {
  value: number;
  price?: boolean;
}) {
  const [shown, set] = useState(value);
  const current = useRef(value);
  useEffect(() => {
    const from = current.current;
    if (from === value) return;
    const start = performance.now();
    let frame: number;
    function tick(now: number) {
      const t = Math.min(1, Math.max(0, (now - start) / 360));
      current.current =
        t === 1 ? value : from + (value - from) * (1 - (1 - t) ** 3);
      set(current.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return (
    <b>
      {price
        ? "$" + Number(shown.toFixed(Number.isInteger(value) ? 0 : 2))
        : shown.toFixed(1) + "s"}
    </b>
  );
}

function Estimate({ model, factor }: { model: PickerModel; factor: number }) {
  const seconds =
    model.latencyMs == null ? null : (model.latencyMs * factor) / 1000;
  const price = model.pricePerM;
  const fallback = model.description || model.name;
  const summary =
    [
      seconds != null && "首个 token 约 " + seconds.toFixed(1) + " 秒",
      price != null && "每百万 token " + price + " 美元",
    ]
      .filter(Boolean)
      .join("，") || fallback;
  return (
    <div className="kmp-footer">
      <span
        aria-hidden
        key={seconds == null && price == null ? "dynamic" : "estimate"}
        className="kmp-estimate"
      >
        {seconds != null && (
          <>
            约 <RollingNumber value={seconds} /> 首个 token
          </>
        )}
        {seconds != null && price != null && <span> · </span>}
        {price != null && (
          <>
            <RollingNumber price value={price} /> / 百万 token
          </>
        )}
        {seconds == null && price == null && fallback}
      </span>
      <span className="kmp-live" aria-live="polite" aria-atomic="true">
        {model.name}，{summary}
      </span>
      <kbd aria-hidden>↑↓</kbd>
      <kbd aria-hidden>↵</kbd>
    </div>
  );
}

function Effort({
  value,
  change,
}: {
  value: PickerEffort;
  change: (level: PickerEffort) => void;
}) {
  const group = useRef<HTMLDivElement>(null);
  return (
    <div className="kmp-level">
      思考强度
      <div role="radiogroup" aria-label="思考强度" ref={group}>
        <span
          aria-hidden
          style={{
            transform:
              "translateX(calc(" + levels.indexOf(value) + " * (100% + 4px)))",
          }}
        />
        {levels.map((level, i) => (
          <button
            key={level}
            type="button"
            role="radio"
            aria-checked={value === level}
            tabIndex={value === level ? 0 : -1}
            onClick={() => change(level)}
            onKeyDown={(e) => {
              const delta = (
                {
                  ArrowLeft: -1,
                  ArrowUp: -1,
                  ArrowRight: 1,
                  ArrowDown: 1,
                } as Record<string, number>
              )[e.key];
              if (!delta) return;
              e.preventDefault();
              const next = (i + delta + levels.length) % levels.length;
              group.current?.querySelectorAll("button")[next].focus();
              change(levels[next]);
            }}
          >
            {["低", "中", "高"][i]}
          </button>
        ))}
      </div>
    </div>
  );
}

export function KalosModelPickerCrew(props: KalosModelPickerCrewProps) {
  const { models, side = "bottom", align = "start", previewId } = props;
  const [value, choose] = useSetting(
    props.value,
    props.defaultValue ?? models[0]?.id,
    props.onChange,
  );
  const [thinking, setThinking] = useSetting(
    props.thinking,
    props.defaultThinking ?? false,
    props.onThinkingChange,
  );
  const [web, setWeb] = useSetting(
    props.webSearch,
    props.defaultWebSearch ?? false,
    props.onWebSearchChange,
  );
  const [effort, setEffort] = useSetting<PickerEffort>(
    props.effort,
    props.defaultEffort ?? "medium",
    props.onEffortChange,
  );
  const [open, setOpen] = useSetting(
    props.open,
    props.defaultOpen ?? false,
    props.onOpenChange,
  );
  const [highlight, point] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    list = useRef<HTMLDivElement>(null);
  const id = useId();
  const selected = models.find((m) => m.id === value) ?? models[0];
  const active =
    models.find((m) => m.id === (highlight ?? previewId)) ?? selected;
  const index = models.indexOf(active);
  const focusList = useRef(false);
  useEffect(() => {
    if (open && focusList.current) {
      list.current?.focus({ preventScroll: true });
      focusList.current = false;
    }
  }, [open]);
  const close = useCallback(
    (restore = false) => {
      point(null);
      setOpen(false);
      if (restore) trigger.current?.focus({ preventScroll: true });
    },
    [setOpen],
  );
  useEffect(() => {
    if (!open || !root.current) return;
    let dismissed = false;
    function outside(e: Event) {
      if (!dismissed && !root.current?.contains(e.target as Node)) {
        dismissed = true;
        close();
      }
    }
    function escape(e: KeyboardEvent) {
      if (
        e.key === "Escape" &&
        !e.defaultPrevented &&
        (root.current?.contains(e.target as Node) ||
          document.activeElement === document.body)
      ) {
        e.preventDefault();
        close(true);
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open, close, selected]);
  if (!selected) return null;
  function show() {
    if (open) list.current?.focus();
    else {
      focusList.current = true;
      setOpen(true);
    }
  }
  function pick(model: PickerModel) {
    choose(model.id);
    close(true);
  }
  const lit = highlight ?? previewId;
  return (
    <div
      className={["kalos-model-picker-crew", props.className]
        .filter(Boolean)
        .join(" ")}
      ref={root}
      data-side={side}
      data-align={align}
    >
      <style href={pickerStyleHref} precedence="kalos">
        {modelPickerCss}
      </style>
      <button
        type="button"
        className="kmp-trigger"
        ref={trigger}
        aria-label={
          selected.name + (thinking ? "，已开启深度思考" : "，深度思考已关闭")
        }
        aria-haspopup="dialog"
        aria-controls={id}
        aria-expanded={open}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            show();
          }
        }}
      >
        <Badge model={selected} />
        <ModelName name={selected.name} />
        <span className="kmp-bulb" data-on={thinking}>
          <span>
            <Lightbulb size={16} />
          </span>
        </span>
        <ChevronDown size={14} />
      </button>
      <div
        className="kmp-menu"
        id={id}
        role="dialog"
        aria-label="模型设置"
        inert={!open}
        data-open={open}
      >
        <div className="kmp-models">
          <div className="kmp-heading" aria-hidden>
            模型
            <span className="kmp-columns">
              <span>速度</span>
              <span>质量</span>
              <span>成本</span>
            </span>
          </div>
          <div
            role="listbox"
            aria-label="模型"
            ref={list}
            tabIndex={0}
            aria-activedescendant={id + "-" + index}
            onPointerLeave={() => point(null)}
            onBlur={() => point(null)}
            onKeyDown={(e) => {
              const n = models.length;
              const next = (
                {
                  ArrowUp: (index + n - 1) % n,
                  ArrowDown: (index + 1) % n,
                  Home: 0,
                  End: n - 1,
                } as Record<string, number>
              )[e.key];
              if (next !== undefined) {
                e.preventDefault();
                point(models[next].id);
              } else if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                pick(active);
              }
            }}
          >
            {models.map((m, i) => (
              <div
                key={m.id}
                id={id + "-" + i}
                role="option"
                aria-selected={m === selected}
                data-lit={open && m === active}
                data-highlight={lit != null && m === active}
                data-dim={lit != null && m !== active}
                onPointerMove={() => point(m.id)}
                onClick={() => pick(m)}
              >
                <Badge model={m} />
                <span className="kmp-label">
                  <span>
                    <span>{m.name}</span>
                    {m === selected && <Check size={16} />}
                  </span>
                  {m.description && <small>{m.description}</small>}
                </span>
                <Ratings model={m} />
              </div>
            ))}
          </div>
        </div>
        <div className="kmp-settings">
          <Switch.Root
            nativeButton
            render={<button type="button" />}
            checked={thinking}
            onCheckedChange={setThinking}
          >
            <Lightbulb size={16} />
            深度思考
            <Switch.Thumb />
          </Switch.Root>
          <div className="kmp-fold" inert={!thinking}>
            <div>
              <Effort value={effort} change={setEffort} />
            </div>
          </div>
          <Switch.Root
            nativeButton
            render={<button type="button" />}
            checked={web}
            onCheckedChange={setWeb}
          >
            <Globe size={16} />
            联网搜索
            <Switch.Thumb />
          </Switch.Root>
        </div>
        <Estimate model={active} factor={thinking ? multiplier[effort] : 1} />
      </div>
    </div>
  );
}
