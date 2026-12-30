"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Loading, Skel } from "./app-shell";
import { FolderGlyph } from "./brand";
import { COMPOSER_APPS, COMPOSER_FOLDERS, Composer, DEFAULT_COMPOSER_SETTINGS, type ComposerSettings } from "./composer";
import { Icon, type IconName } from "./icons";
import { ShellMenu } from "./menu";
import "./chat-start.css";

export type StartMessage = {
  text: string;
  files: File[];
  settings: ComposerSettings;
  composerTop: number;
};

const noSubscribe = () => () => {};
const CHIPS: { label: string; icon: IconName }[][] = [
  [
    { label: "公司知识库", icon: "database" },
    { label: "创建文档", icon: "note" },
    { label: "创建演示文稿", icon: "presentation" },
    { label: "创建表格", icon: "sheet" },
  ],
  [
    { label: "生成图片", icon: "image" },
    { label: "深度研究", icon: "telescope" },
    { label: "可视化数据", icon: "chartColumn" },
  ],
];
const CHIP_SKELETONS = [[104, 92, 114, 70], [88, 80, 82]];

const greeting = () => {
  const hour = new Date().getHours();
  return hour < 11 ? "早上好！" : hour < 18 ? "下午好！" : "晚上好！";
};

/** The tray under the composer: a folder to work in and the connected apps. */
function Tray({ loading, settings, onChange }: {
  loading: boolean;
  settings: ComposerSettings;
  onChange: (settings: ComposerSettings) => void;
}) {
  const { folder, linked } = settings;
  return (
    <div className="ac-tray">
      <ShellMenu
        className="ac-menu-tray"
        title="在文件夹中工作"
        items={COMPOSER_FOLDERS.map((name) => ({ label: name, icon: "folderOpen", checked: folder === name, onSelect: () => onChange({ ...settings, folder: folder === name ? null : name }) }))}
        trigger={
          <button type="button" className="ac-tray-link">
            <FolderGlyph className="ac-tray-folder" />
            <span title={folder ?? undefined}>{folder ?? "在文件夹中工作"}</span>
          </button>
        }
      />
      {loading ? (
        <span className="ac-tray-link ac-tray-apps ac-tray-skel" data-skel="" role="status" aria-busy="true" aria-label="正在加载应用">
          连接应用
          <span className="ac-apps">
            {[0, 1, 2].map((index) => <Skel key={index} width={13} height={13} radius="50%" />)}
          </span>
        </span>
      ) : (
        <ShellMenu
          align="end"
          className="ac-menu-tray"
          title="应用"
          items={COMPOSER_APPS.map((app) => ({
            label: app.name,
            logo: <app.Logo />,
            checked: linked.includes(app.id),
            onSelect: () => onChange({ ...settings, linked: linked.includes(app.id) ? linked.filter((id) => id !== app.id) : [...linked, app.id] }),
          }))}
          trigger={
            <button type="button" className="ac-tray-link ac-tray-apps">
              连接应用
              <span className="ac-apps" aria-hidden="true">
                {COMPOSER_APPS.map((app) => <app.Logo key={app.id} />)}
              </span>
            </button>
          }
        />
      )}
    </div>
  );
}

export function ChatStart({ loading = false, onSend, heading, children, settings: controlled, onSettingsChange }: {
  heading?: ReactNode;
  children?: ReactNode;
  settings?: ComposerSettings;
  onSettingsChange?: (settings: ComposerSettings) => void;
  loading?: boolean;
  onSend: (message: StartMessage) => void;
}) {
  const [leaving, setLeaving] = useState(false);
  const [local, setLocal] = useState(DEFAULT_COMPOSER_SETTINGS);
  const settings = controlled ?? local;
  const setSettings = (next: ComposerSettings) => {
    if (!controlled) setLocal(next);
    onSettingsChange?.(next);
  };
  const [files, setFiles] = useState<File[]>([]);
  const chooser = useRef<HTMLInputElement>(null);
  const composer = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const hello = useSyncExternalStore(noSubscribe, greeting, () => null);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function send(text: string) {
    if (loading || timer.current !== undefined || !composer.current) return;
    const composerTop = composer.current.getBoundingClientRect().top;
    setLeaving(true);
    timer.current = window.setTimeout(() => onSend({ text, files, settings, composerTop }), 180);
  }

  let index = 0;
  return (
    <section className="ac-start" data-phase={leaving ? "leaving" : "start"}>
      <h1 className="ac-start-title">{heading ?? (hello && `${hello}接下来要做什么？`)}</h1>
      <div className="ac-start-composer">
        {files.length > 0 && (
          <ul className="ac-start-files" aria-label="附件">
            {files.map((file, at) => (
              <li key={at}>
                <Icon name="file" size={14} />
                <span title={file.name}>{file.name}</span>
                <button type="button" aria-label={`移除 ${file.name}`} onClick={() => setFiles((list) => list.filter((_, i) => i !== at))}>
                  <Icon name="close" size={12} />
                </button>
              </li>
            ))}
          </ul>
        )}
        <div ref={composer}>
          <Composer
            placeholder="帮我想想关于……的点子"
            settings={settings}
            onSettingsChange={setSettings}
            foot={<Tray loading={loading} settings={settings} onChange={setSettings} />}
            onAttach={(id) => { if (id === "files") chooser.current?.click(); }}
            hasAttachment={files.length > 0}
            sendDisabled={loading || leaving}
            onSend={send}
          />
        </div>
        <input
          ref={chooser}
          type="file"
          multiple
          hidden
          onChange={(event) => {
            const selected = Array.from(event.target.files ?? []);
            setFiles((list) => [...list, ...selected]);
            event.target.value = "";
          }}
        />
      </div>
      {children ?? (loading ? (
        <Loading label="正在加载推荐" className="ac-chips">
          {CHIP_SKELETONS.map((row, rowIndex) => (
            <div key={rowIndex} className="ac-chips-row">
              {row.map((width, column) => (
                <span key={column} className="ac-chip" data-skel="" data-n={index++}>
                  <Skel width={15} height={15} radius={4} />
                  <Skel width={width} height={8} />
                </span>
              ))}
            </div>
          ))}
        </Loading>
      ) : (
        <div className="ac-chips">
          {CHIPS.map((row, rowIndex) => (
            <div key={rowIndex} className="ac-chips-row">
              {row.map((chip) => (
                <button key={chip.label} type="button" className="ac-chip" data-n={index++} title={chip.label} onClick={() => send(chip.label)}>
                  <Icon name={chip.icon} size={15} />
                  <span>{chip.label}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      ))}
    </section>
  );
}
