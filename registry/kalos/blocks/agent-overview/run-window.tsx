"use client";

import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { AgentMark, CardFrame, icons, type AgentCardProps, type AgentRef } from "./parts";
import { clock, finite, span } from "./format";

export type RunWindowProps = AgentCardProps & {
  /** Ruler bounds in minutes from midnight, e.g. [510, 690] for 08:30–11:30. */
  range: [number, number];
  /** Window bounds in minutes. Clamped to the ruler and at least two steps long. */
  start: number;
  end: number;
  /** Current time in minutes, drawn as a thin line. */
  now?: number;
  /** Makes the window draggable and adjustable with the arrow keys. */
  onChange?: (start: number, end: number) => void;
  /** Snap size in minutes. */
  step?: number;
  /** Agent whose mark and name sit in the window. */
  agent?: AgentRef;
  /** Text under the ruler, shown with the duration. */
  label?: string;
};

type Handle = "move" | "start" | "end";
const nudges: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: -1, ArrowUp: 1 };

export function RunWindow({
  range,
  start,
  end,
  now,
  onChange,
  step = 5,
  agent,
  label,
  title = "Run Window",
  icon = icons.calendar,
  actionLabel,
  onAction,
  className,
}: RunWindowProps) {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ handle: Handle; x: number; start: number; end: number } | null>(null);
  const snap = Math.max(1, finite(step) ? step : 5);
  const low = finite(range[0]) ? range[0] : 0;
  const high = finite(range[1]) && range[1] > low ? range[1] : low + 60;
  const length = high - low;
  const shortest = Math.min(snap * 2, length);
  const from = Math.max(low, Math.min(high - shortest, finite(start) ? start : low));
  const to = Math.max(from + shortest, Math.min(high, finite(end) ? end : from + shortest));
  const x = (minutes: number) => ((minutes - low) / length) * 100;
  const inside = finite(now) && now >= from && now < to;
  const state = finite(now) ? (now < from ? "ahead" : now < to ? "running" : "done") : "planned";
  const editable = Boolean(onChange);

  function shift(handle: Handle, startAt: number, endAt: number, minutes: number) {
    const delta = Math.round(minutes / snap) * snap;
    let nextStart = startAt;
    let nextEnd = endAt;
    if (handle === "move") {
      const size = endAt - startAt;
      nextStart = Math.max(low, Math.min(high - size, startAt + delta));
      nextEnd = nextStart + size;
    } else if (handle === "start") {
      nextStart = Math.max(low, Math.min(endAt - shortest, startAt + delta));
    } else {
      nextEnd = Math.min(high, Math.max(startAt + shortest, endAt + delta));
    }
    if (nextStart !== from || nextEnd !== to) onChange?.(nextStart, nextEnd);
  }

  function grab(event: PointerEvent<HTMLElement>, handle: Handle) {
    if (!editable || event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { handle, x: event.clientX, start: from, end: to };
  }

  function onPointerMove(event: PointerEvent) {
    const current = drag.current;
    const width = track.current?.getBoundingClientRect().width || 1;
    if (current) shift(current.handle, current.start, current.end, ((event.clientX - current.x) / width) * length);
  }

  const release = () => {
    drag.current = null;
  };

  function nudge(event: KeyboardEvent, handle: Handle) {
    const direction = nudges[event.key];
    if (direction === undefined || !editable) return;
    event.preventDefault();
    if (handle !== "move") event.stopPropagation();
    shift(handle, from, to, direction * (event.shiftKey ? 30 : snap));
  }

  const near = length * 0.12;
  const tight = to - from < length * 0.16;
  const middle = (from + to) / 2;
  const edge = (minutes: number) => (x(minutes) < 6 ? "start" : x(minutes) > 94 ? "end" : undefined);
  const times = [
    { at: low, text: clock(low), edge: "start", hide: from - low < near },
    ...(tight
      ? [
          {
            at: middle,
            text: `${clock(from)}–${clock(to)}`,
            strong: true,
            edge: x(middle) < 14 ? "start" : x(middle) > 86 ? "end" : undefined,
          },
        ]
      : [
          { at: from, text: clock(from), strong: true, edge: edge(from) },
          { at: to, text: clock(to), strong: true, edge: edge(to) },
        ]),
    { at: high, text: clock(high), edge: "end", hide: high - to < near || (tight && high - middle < length * 0.2) },
  ];
  const every = length <= 360 ? 15 : length <= 1440 ? 60 : 180;
  const marks: number[] = [];
  for (let minutes = Math.ceil(low / every) * every; minutes <= high; minutes += every) marks.push(minutes);
  const status =
    state === "ahead" && finite(now)
      ? `Starts in ${span(from - now)}`
      : state === "running" && finite(now)
        ? `Running · ${span(to - now)} left`
        : state === "done"
          ? "Done"
          : `${clock(from)} – ${clock(to)}`;
  const slider = (min: number, max: number, value: number, text: string) =>
    editable ? { role: "slider", tabIndex: 0, "aria-valuemin": min, "aria-valuemax": max, "aria-valuenow": value, "aria-valuetext": text } : {};

  return (
    <CardFrame
      kind="window"
      heading={title}
      icon={icon}
      actionLabel={actionLabel}
      onAction={onAction}
      className={className}
      data-state={state}
      data-editable={editable ? "" : undefined}
    >
      <div className="kao-panel kao-window-panel">
        <div className="kao-stamps" aria-hidden="true">
          {times.map((time, index) =>
            "hide" in time && time.hide ? null : (
              <span
                key={index}
                className="kao-stamp"
                data-strong={"strong" in time && time.strong ? "" : undefined}
                data-edge={time.edge}
                style={{ "--x": `${x(time.at)}%` } as CSSProperties}
              >
                {time.text}
              </span>
            ),
          )}
        </div>
        <div ref={track} className="kao-ruler" onPointerMove={onPointerMove} onPointerUp={release} onPointerCancel={release}>
          {marks.map((minutes) => (
            <span
              key={minutes}
              className="kao-minor"
              data-hour={minutes % (every === 15 ? 60 : every * 6) === 0 ? "" : undefined}
              style={{ "--x": `${x(minutes)}%` } as CSSProperties}
              aria-hidden="true"
            />
          ))}
          {finite(now) && now >= low && now <= high ? (
            <span className="kao-now-line" style={{ "--x": `${x(now)}%` } as CSSProperties} aria-hidden="true" />
          ) : null}
          <div
            className="kao-slot"
            style={
              {
                "--slot-start": `${x(from)}%`,
                "--slot-end": `${x(to)}%`,
                "--cut": inside ? `${((now - from) / (to - from)) * 100}%` : state === "done" ? "100%" : "0%",
              } as CSSProperties
            }
            aria-label={editable ? `Move the window, ${clock(from)} to ${clock(to)}` : undefined}
            {...slider(low, high - (to - from), from, `${clock(from)} to ${clock(to)}`)}
            onPointerDown={(event) => grab(event, "move")}
            onKeyDown={(event) => nudge(event, "move")}
          >
            <span className="kao-slot-fill" aria-hidden="true" />
            <span className="kao-who">
              <AgentMark id={agent?.id ?? "agent"} busy={inside} />
              {agent?.name ? (
                <span className="kao-who-name" dir="auto">
                  {agent.name}
                </span>
              ) : null}
            </span>
            {editable ? (
              <span
                className="kao-grip"
                data-side="start"
                aria-label="Start"
                {...slider(low, to - shortest, from, clock(from))}
                onPointerDown={(event) => grab(event, "start")}
                onKeyDown={(event) => nudge(event, "start")}
              />
            ) : null}
            <span
              className="kao-grip"
              data-side="end"
              aria-label={editable ? "End" : undefined}
              aria-hidden={editable ? undefined : true}
              {...slider(from + shortest, high, to, clock(to))}
              onPointerDown={(event) => grab(event, "end")}
              onKeyDown={(event) => nudge(event, "end")}
            />
          </div>
        </div>
        <div className="kao-window-foot">
          <span className="kao-window-what" dir="auto">
            {label || "Run"}
            <span className="kao-sep"> · </span>
            <span className="kao-window-length">{span(to - from)}</span>
          </span>
          <span key={state} className="kao-window-status">
            {status}
          </span>
        </div>
      </div>
    </CardFrame>
  );
}
