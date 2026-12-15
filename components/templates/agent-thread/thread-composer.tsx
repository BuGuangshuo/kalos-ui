"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ThreadPreviewMode } from "@/lib/template-preview-modes";
import { Composer, type ComposerSettings } from "../ai-chat-shell/composer";
import { Icon } from "../ai-chat-shell/icons";
import { FileGlyph } from "../ai-chat-shell/workspace";

type Upload = { id: string; name: string; size: number; progress: number; failed?: boolean };
const MB = 1024 ** 2;
const demoUploads: Upload[] = [
  { id: "video", name: "standup-nov-7.mov", size: 48 * MB, progress: 0.22 },
  { id: "csv", name: "q4-metrics.csv", size: 18_420, progress: 0, failed: true },
];
const transcript = "把压测结果发给 Dana，并在预发布部署完成后告诉我。";
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
const fileSize = (bytes: number) =>
  bytes >= MB ? `${(bytes / MB).toFixed(bytes % MB ? 1 : 0)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

function VoiceBar({ onFinish, onDiscard }: { onFinish: (seconds: number) => void; onDiscard: () => void }) {
  const [seconds, setSeconds] = useState(0);
  const [wave, setWave] = useState(() => Array<number>(56).fill(5));
  useEffect(() => {
    const started = Date.now();
    const timer = window.setInterval(() => {
      setSeconds(Math.floor((Date.now() - started) / 1000));
      setWave((w) => [...w.slice(1), Math.round(4 + Math.random() * 14)]);
    }, 90);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <div className="ac-th-voice at-voice" role="group" aria-label="正在听写">
      <button type="button" className="ac-icon-btn" onClick={onDiscard} aria-label="放弃录音" title="放弃录音">
        <Icon name="close" size={16} />
      </button>
      <i className="at-record-dot" aria-hidden="true" />
      <span className="at-wave" aria-hidden="true">
        {wave.map((height, i) => (
          <i key={i} style={{ height }} />
        ))}
      </span>
      <time role="timer" className="ac-num" aria-label={`已录制 ${seconds} 秒`}>
        {clock(seconds)}
      </time>
      <button type="button" className="ac-icon-btn at-voice-done" aria-label="使用录音" title="使用录音" onClick={() => onFinish(seconds)}>
        <Icon name="tick" size={16} />
      </button>
    </div>
  );
}

export function ThreadComposer({
  mode,
  online,
  streaming,
  onSend,
  onStop,
  defaultSettings,
  startTop,
  children,
}: {
  mode: ThreadPreviewMode;
  online: boolean;
  streaming: boolean;
  onStop: () => void;
  defaultSettings?: ComposerSettings;
  startTop?: number;
  onSend: (text: string, attachments: string[]) => void;
  children: ReactNode;
}) {
  const [text, setText] = useState("");
  const [uploads, setUploads] = useState<Upload[]>(mode === "uploading" ? demoUploads : []);
  const [recording, setRecording] = useState(mode === "dictating");
  const [voice, setVoice] = useState<number | null>(mode === "offline" ? 12 : null);
  const input = useRef<HTMLInputElement>(null);
  const working = uploads.some((u) => !u.failed && u.progress < 1);
  useEffect(() => {
    if (!working || !online) return;
    const timer = window.setInterval(
      () =>
        setUploads((list) =>
          list.map((u) =>
            u.failed || u.progress === 1 ? u : { ...u, progress: Math.min(1, u.progress + (0.2 * 3 * MB) / Math.max(1, u.size)) },
          ),
        ),
      200,
    );
    return () => window.clearInterval(timer);
  }, [working, online]);
  useEffect(() => {
    if (voice === null || !online) return;
    const timer = window.setTimeout(() => {
      setText((draft) => (draft ? draft + "\n" + transcript : transcript));
      setVoice(null);
    }, 720);
    return () => window.clearTimeout(timer);
  }, [online, voice]);
  return (
    <div
      className="ac-th-foot"
      data-loading={mode === "loading" || undefined}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || e.defaultPrevented) return;
        if (recording) {
          e.preventDefault();
          setRecording(false);
        } else if (streaming && (e.target as HTMLElement).matches("textarea")) {
          e.preventDefault();
          onStop();
        }
      }}
    >
      <div className="ac-th-foot__col">
        {children}
        {(recording || voice !== null || uploads.length > 0 || streaming) && (
          <div className="ac-th-above">
            {recording && (
              <VoiceBar
                onDiscard={() => setRecording(false)}
                onFinish={(time) => {
                  setRecording(false);
                  setVoice(time);
                }}
              />
            )}
            {(uploads.length > 0 || voice !== null) && (
              <ul className="ac-th-uploads" aria-label="附件">
                {voice !== null && (
                  <li className="ac-th-file ac-th-file--up" data-state="waiting">
                    <span className="ac-th-file__mark" data-kind="voice">
                      <Icon name="mic" size={15} />
                    </span>
                    <span className="ac-th-file__text">
                      <strong className="ac-th-file__name">语音备忘 · {clock(voice)}</strong>
                      <span className="ac-th-file__meta">{online ? "正在转写…" : "已保存，恢复连接后转写"}</span>
                    </span>
                    <button className="ac-th-file__x" onClick={() => setVoice(null)} aria-label="移除语音备忘">
                      <Icon name="close" size={12} />
                    </button>
                  </li>
                )}
                {uploads.map((u) => (
                  <li
                    key={u.id}
                    className="ac-th-file ac-th-file--up"
                    data-state={u.failed ? "failed" : u.progress < 1 ? "uploading" : "done"}
                  >
                    <span className="ac-th-file__mark" data-kind={u.name.endsWith(".mov") ? "video" : undefined}>
                      {u.name.endsWith(".mov") ? <Icon name="play" size={15} /> : <FileGlyph name={u.name} />}
                    </span>
                    <span className="ac-th-file__text">
                      <span className="ac-th-file__name">{u.name}</span>
                      <span className="ac-th-file__meta ac-num">
                        {u.failed ? (
                          <>
                            <Icon name="alert" size={12} />
                            上传失败 ·{" "}
                            <button
                              className="at-text-action"
                              onClick={() => setUploads((list) => list.map((f) => (f.id === u.id ? { ...f, failed: false } : f)))}
                            >
                              重试
                            </button>
                          </>
                        ) : (
                          <>
                            {u.progress < 1 && `${Math.round(u.progress * 100)}% · `}
                            {fileSize(u.size)}
                          </>
                        )}
                      </span>
                    </span>
                    <button
                      className="ac-th-file__x"
                      aria-label={`移除 ${u.name}`}
                      onClick={() => setUploads((list) => list.filter((f) => f.id !== u.id))}
                    >
                      <Icon name="close" size={12} />
                    </button>
                    {!u.failed && u.progress < 1 && (
                      <span className="ac-th-file__bar" aria-hidden="true">
                        <span style={{ transform: `scaleX(${u.progress})` }} />
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {streaming && (
              <button className="ac-th-stop-pill" aria-keyshortcuts="Escape" onClick={onStop}>
                <span className="ac-th-stop__square" />
                停止
              </button>
            )}
          </div>
        )}
        <Composer
          defaultSettings={defaultSettings}
          startTop={startTop}
          placeholder="可以问任何问题…"
          value={text}
          onValueChange={setText}
          maxLines={10}
          tray={false}
          hasAttachment={uploads.some((u) => u.progress === 1)}
          sendDisabled={mode === "loading" || working || recording}
          onAttach={(id) => {
            if (id === "files") input.current?.click();
          }}
          onVoiceInput={() => setRecording(true)}
          onSend={(draft) => {
            onSend(
              draft,
              uploads.filter((u) => u.progress === 1).map((u) => u.name),
            );
            setUploads((list) => list.filter((u) => u.progress !== 1));
          }}
        />
        <input
          type="file"
          ref={input}
          multiple
          hidden
          onChange={(e) => {
            const selected = Array.from(e.target.files ?? [], (file) => ({
              id: crypto.randomUUID(),
              name: file.name,
              size: file.size,
              progress: 0,
            }));
            setUploads((list) => [...list, ...selected]);
            e.target.value = "";
          }}
        />
      </div>
    </div>
  );
}
