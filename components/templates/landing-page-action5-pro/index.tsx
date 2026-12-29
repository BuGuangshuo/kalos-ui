"use client";

import {
  ArrowUp,
  ArrowUpRight,
  BatteryFull,
  Bluetooth,
  Camera,
  CircleUserRound,
  Globe,
  Grid2X2,
  Lock,
  Mic,
  MonitorSmartphone,
  Settings,
  Sun,
  Volume2,
  Wifi,
} from "lucide-react";
import { useRef, useState, useCallback, type CSSProperties, type ReactNode } from "react";
import "./media.css";
import "./screen.css";

const store = "https://store.dji.com/cn/product/osmo-action-5-pro";
const official = "https://www.dji.com/cn/osmo-action-5-pro";
const shots = [
  ["side", "Side View", "侧面"],
  ["front", "Front View", "正面"],
  ["screen", "Rear Touchscreen", "背面触屏"],
  ["burst", "Burst Mode", "连拍"],
  ["slow", "Slow Motion", "慢动作"],
  ["time", "Time-Lapse", "延时摄影"],
  ["night", "SuperNight", "超级夜景"],
  ["track", "Subject Tracking", "人物跟随"],
  ["mount", "Helmet Mount", "头盔固定"],
  ["wrist", "Wrist Strap", "腕带固定"],
  ["ride", "Handlebar Mount", "车把固定"],
];
const resolution = [
  ["4K", "3840 × 2160"],
  ["2.7K", "2688 × 1512"],
  ["1080P", "1920 × 1080"],
];
const highlights = [
  ["Dual OLED Touchscreens", "Front 1.46″ · Rear 2.5″", "双 OLED 触屏", "前屏 1.46 英寸，后屏 2.5 英寸"],
  ["4K at 120 fps", "Slow down fast runs with 4× playback.", "4K 高帧率", "120fps 记录，支持 4 倍慢放。"],
  ["SuperNight", "Bring out detail on night rides.", "超级夜景", "保留夜间骑行中的暗部细节。"],
  ["Wi-Fi 6", "Transfer clips to DJI Mimo.", "Wi-Fi 6", "将素材快速传至 DJI Mimo。"],
  ["HorizonSteady", "Keep the skyline level through a full roll.", "地平线增稳", "相机旋转时保持画面水平。"],
  ["10-bit D-Log M", "More latitude for color grading.", "10-bit D-Log M", "为后期调色保留更多空间。"],
  ["Extended Battery Life", "Up to 240 minutes at 1080p/24.", "长续航", "1080p/24fps 下最长 240 分钟。"],
  ["Subject Tracking", "Follow a moving person in the frame.", "人物跟随", "跟踪移动人物，自动调整构图。"],
  ["Waterproofing", "20 m without a case, 60 m with the diving case.", "防水性能", "裸机 20 米，配防水壳 60 米。"],
  ["Pre-Rec", "Save up to five minutes before pressing record.", "预录制", "保留按下快门前最长 5 分钟的画面。"],
  ["Built-in Storage", "47 GB available without a microSD card.", "内置存储", "不插卡也有 47 GB 可用空间。"],
  ["OsmoAudio", "Connect a DJI Mic 2 transmitter directly.", "OsmoAudio", "可直连 DJI Mic 2 发射器。"],
];
const specs = [
  ["Sensor", "传感器", "1/1.3″ CMOS"],
  ["Lens", "镜头", "155° · f/2.8"],
  ["Focus range", "对焦范围", "0.35 m – ∞"],
  ["Photo resolution", "照片分辨率", "7296 × 5472"],
  ["Video", "视频", "4K / 120fps"],
  ["Slow motion", "慢动作", "1080p / 240fps"],
  ["Photo formats", "照片格式", "JPEG / RAW"],
  ["Video format", "视频格式", "MP4 (HEVC)"],
  ["Max bitrate", "最大码率", "120 Mbps"],
  ["Audio", "音频", "48 kHz · 16-bit AAC"],
  ["Dimensions", "尺寸", "70.5 × 44.2 × 32.8 mm"],
  ["Weight", "重量", "146 g"],
  ["Front screen", "前屏", "1.46″ · 342 × 342"],
  ["Rear screen", "后屏", "2.5″ · 400 × 712"],
  ["Internal storage", "内置存储", "64 GB"],
  ["microSD", "存储卡", "≤ 1 TB"],
  ["Battery", "电池", "1950 mAh · 7.5 Wh"],
  ["Operating temperature", "工作温度", "−20°C – 45°C"],
  ["Charging temperature", "充电温度", "5°C – 40°C"],
  ["Water resistance", "防护等级", "IP68"],
];
const modes = [
  [Wifi, "Wireless Connectivity", "无线连接", "Wi-Fi 6 · DJI Mimo"],
  [Sun, "Dual OLED", "双屏显示", "1.46″ + 2.5″ OLED"],
  [BatteryFull, "Extended Battery", "长效电池", "1950 mAh · 7.5 Wh"],
  [Grid2X2, "Dedicated App", "配套应用", "DJI Mimo · LightCut"],
  [MonitorSmartphone, "Accessory System", "配件系统", "Osmo Action · DJI Mic 2"],
] as const;
const art = (key: string) => ({ backgroundImage: "var(--a5-" + key + ")" }) as CSSProperties;

function Rail({ children, className, offset = 0 }: { children: ReactNode; className?: string; offset?: number }) {
  const drag = useRef({ x: 0, left: 0, moved: false });
  const place = useCallback(
    (element: HTMLDivElement | null) => {
      if (element && offset) element.scrollLeft = (element.scrollWidth - element.clientWidth) * offset;
    },
    [offset],
  );
  return (
    <div
      className={className}
      tabIndex={0}
      ref={place}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        drag.current = { x: event.clientX, left: event.currentTarget.scrollLeft, moved: false };
      }}
      onPointerMove={(event) => {
        if (event.buttons !== 1) return;
        const delta = event.clientX - drag.current.x;
        if (!drag.current.moved && Math.abs(delta) < 5) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current.moved = true;
        event.currentTarget.scrollLeft = drag.current.left - delta;
      }}
      onClickCapture={(event) => {
        if (event.detail && drag.current.moved) event.stopPropagation();
      }}
    >
      {children}
    </div>
  );
}

export function KalosLandingPageAction5Pro() {
  const [zh, setZh] = useState(true);
  const [feature, setFeature] = useState(0);
  const [format, setFormat] = useState(0);
  const [quick, setQuick] = useState<number[]>([5]);
  const [usb, setUsb] = useState(0);
  const t = (english: string, chinese: string) => (zh ? chinese : english);
  const name = "Osmo Action 5 Pro";
  const picture = (i: number) => (
    <figure key={shots[i][0]} className="a5-picture">
      <span style={art(shots[i][0])} />
      <figcaption>{shots[i][zh ? 2 : 1]}</figcaption>
    </figure>
  );
  const jump = (id: string) => document.getElementById("a5-" + id)?.scrollIntoView({ behavior: "smooth" });
  const screens = [
    t("Voice control", "语音控制"),
    t("Lock", "锁定"),
    t("Brightness", "亮度"),
    t("Sound", "声音"),
    t("Grid", "网格"),
    "Wi-Fi",
    "Bluetooth",
    t("Camera", "相机"),
  ];
  return (
    <div className="action5" lang={zh ? "zh-CN" : "en"} id="a5-home">
      <header>
        <button aria-label="DJI" className="a5-logo" onClick={() => jump("home")} />
        <nav>
          {[
            ["home", "Home", "首页"],
            ["camera", "Action Camera", "运动相机"],
            ["gear", "Accessories", "配件"],
            ["about", "About Us", "关于我们"],
          ].map(([id, en, cn]) => (
            <button key={id} onClick={() => jump(id)}>
              {t(en, cn)}
            </button>
          ))}
        </nav>
        <a href="https://account.dji.com/" aria-label={t("DJI Account", "大疆账号")}>
          <CircleUserRound />
        </a>
        <button aria-label={t("切换至中文", "Switch to English")} onClick={() => setZh(!zh)}>
          <Globe />
        </button>
      </header>
      <section className="a5-hero">
        <div>
          <small>{name}</small>
          <h1>{t("Action Camera", "运动相机")}</h1>
          <p>{t("Explore the Edge of Vision", "探索视野的边界")}</p>
          <div className="a5-actions">
            <a href={store}>{t("Buy Now", "立即购买")}</a>
            <button onClick={() => jump("camera")}>{t("More", "了解更多")}</button>
          </div>
        </div>
        <div className="a5-product" role="img" aria-label={name} />
      </section>
      <section id="a5-camera">
        <small>{name}</small>
        <h2>{t("Action Camera", "运动相机")}</h2>
        <p>
          {t(
            "A 1/1.3-inch sensor captures the texture of snow in full sun and the last traces of light on a night ride. Record at 4K/120fps for a fourfold slow-motion replay or take a 40-megapixel still. Front and rear OLED touchscreens keep the framing visible from either side of the camera.",
            "新一代 1/1.3 英寸传感器记录雪面纹理与夜骑中的暗部细节。以 4K/120fps 录制并慢放 4 倍，或拍摄约 4000 万像素照片。前后双 OLED 触屏让自拍和跟拍都能直接查看构图。",
          )}
        </p>
        <p>
          {t(
            "RockSteady 3.0 smooths out rough trails. Switch to HorizonSteady for a level horizon through a full rotation. With 47 GB of usable storage on board, you can keep recording even when the memory card is back at home.",
            "RockSteady 3.0 减轻颠簸带来的晃动。切换至 HorizonSteady，即使机身旋转也能保持地平线平稳。机身提供 47 GB 可用空间，忘带存储卡也可以继续拍摄。",
          )}
        </p>
        <div className="a5-lens" role="img" aria-label={name} />
      </section>
      <section className="a5-views">
        <h2>
          <em>{t("Appearance", "机身")}</em>
          <br />
          {t("Display", "细节")}
        </h2>
        {[0, 1, 2].map(picture)}
      </section>
      <section className="a5-resolution">
        <h2>
          <em>{t("High-Definition", "高清")}</em>
          <br />
          {t("Shooting", "拍摄")}
        </h2>
        <h3>{t("High-Resolution Video and Photo Capture", "高分辨率影像")}</h3>
        <p>
          <b>{t("Video", "视频")}</b>　4K/120 · 4K/60 · 2.7K/120 · 1080P/240
          <br />
          <b>{t("Photo", "照片")}</b>　40 MP · RAW / JPEG
        </p>
        <div className="a5-landscape">
          {resolution.map(([label], i) => (
            <button key={label} aria-pressed={format === i} onClick={() => setFormat(i)}>
              <span>{label}</span>
            </button>
          ))}
        </div>
        <div className="a5-sizes">
          {resolution.map(([label, size], i) => (
            <button key={label} aria-pressed={format === i} onClick={() => setFormat(i)}>
              {label} <span>({size})</span>
            </button>
          ))}
        </div>
      </section>
      <section className="a5-console">
        <h2>
          <em>{t("Professional-Grade", "专业级")}</em> {t("UI System", "操控系统")}
        </h2>
        <p>{t("Try the touchscreen controls.", "体验触屏操作。")}</p>
        <Rail className="a5-strip">
          <div className="a5-quick">
            {[Mic, Lock, Sun, Volume2, Grid2X2, Wifi, Bluetooth, Camera].map((Icon, i) => (
              <button
                key={i}
                title={screens[i]}
                aria-label={screens[i]}
                aria-pressed={quick.includes(i)}
                onClick={() => setQuick(quick.includes(i) ? quick.filter((n) => n !== i) : [...quick, i])}
              >
                <Icon />
              </button>
            ))}
          </div>
          <div className="a5-usb">
            <b>{t("USB mode", "USB 模式")}</b>
            {[MonitorSmartphone, Camera, BatteryFull].map((Icon, i) => (
              <button key={i} aria-pressed={usb === i} onClick={() => setUsb(i)}>
                <Icon />
                {[t("File transfer", "文件传输"), t("Webcam", "摄像头"), t("Charging", "充电")][i]}
              </button>
            ))}
          </div>
          <div className="a5-settings">
            <Settings />
            {resolution.map(([label], i) => (
              <button key={label} aria-pressed={format === i} onClick={() => setFormat(i)}>
                {label}
              </button>
            ))}
          </div>
        </Rail>
      </section>
      <section className="a5-split">
        <h2>
          <em>{t("Image", "画面")}</em> {t("Stabilization", "增稳")}
          <br />
          {t("Technology", "技术")}
        </h2>
        <div>
          <h3>
            RockSteady 3.0 / 3.0+
            <br />
            HorizonBalancing
            <br />
            HorizonSteady
          </h3>
          <p>
            {t(
              "Follow a snowboarder through a turn or ride over loose gravel. Electronic stabilization compensates for camera shake while HorizonSteady keeps the skyline level.",
              "跟拍滑雪转弯或穿过碎石路时，电子增稳可以补偿相机晃动，地平线增稳让画面保持水平。",
            )}
          </p>
          <p>
            {t(
              "HorizonSteady is available in 16:9 at 1080p or 2.7K up to 60fps. Slow motion and timelapse do not support electronic stabilization.",
              "HorizonSteady 支持 16:9 的 1080p 或 2.7K 视频，最高 60fps。慢动作和静止延时不支持电子增稳。",
            )}
          </p>
        </div>
        <div className="a5-frame a5-snow" role="img" aria-label={t("Snowboarding", "单板滑雪")} />
      </section>
      <section className="a5-split a5-dive">
        <h2>
          <em>{t("Deep", "深潜")}</em>
          <br />
          {t("Waterproofing", "防水")}
        </h2>
        <div>
          <h3>{t("Waterproof to 20 m without a case", "裸机防水深度达 20 米")}</h3>
          <p>
            {t(
              "Close the battery and USB-C covers and tighten the lens cover before entering the water.",
              "入水前请闭紧电池仓和 USB-C 接口保护盖，并拧紧镜头保护盖。",
            )}
          </p>
          <h3>{t("Dive down to 60 m with the waterproof case", "搭配防水壳，最深可达 60 米")}</h3>
          <p>
            {t(
              "Use a case for longer dives and high-pressure water sports.",
              "长时间潜水或面对高速水流时建议使用防水壳。",
            )}
          </p>
        </div>
        <div role="img" aria-label={t("Scuba diving", "深潜")} className="a5-frame a5-water" />
      </section>
      <section className="a5-modes">
        <h2>
          <em>{t("Multiple", "多种")}</em> {t("Smart Shooting", "智能拍摄")}
          <br />
          {t("Modes", "模式")}
        </h2>
        <div>{[3, 4, 5, 6, 7].map(picture)}</div>
      </section>
      <section className="a5-features">
        <h2>
          <em>{t("Complete Features", "完整功能")}</em> {t("& Accessory", "与配件")}
          <br />
          {t("Ecosystem", "生态")}
        </h2>
        <div>
          {modes.map(([Icon, en, cn], i) => (
            <button key={en} aria-pressed={feature === i} onClick={() => setFeature(i)}>
              <span>
                <Icon />
              </span>
              {t(en, cn)}
            </button>
          ))}
        </div>
        <p aria-live="polite">{modes[feature][3]}</p>
      </section>
      <section className="a5-highlights">
        <h2>
          <em>{t("Product", "产品")}</em> {t("Highlights", "亮点")}
        </h2>
        {[0, 4, 8].map((start) => (
          <Rail key={start} offset={start === 0 ? 0.53 : start === 4 ? 0.28 : 0.4}>
            {highlights.slice(start, start + 4).map(([en, text, cn, copy]) => (
              <article key={en}>
                <h3>{t(en, cn)}</h3>
                <p>{t(text, copy)}</p>
              </article>
            ))}
          </Rail>
        ))}
      </section>
      <section className="a5-specs">
        <h2>
          <em>{t("Technical", "技术")}</em> {t("Specifications", "参数")}
        </h2>
        <div>
          {[0, 10].map((start) => (
            <dl key={start}>
              {specs.slice(start, start + 10).map(([en, cn, value]) => (
                <div key={en}>
                  <dt>{t(en, cn)}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          ))}
        </div>
      </section>
      <section className="a5-power">
        <h2>
          <em>{t("4-Hour", "4 小时")}</em> {t("Battery Life", "长续航")}
        </h2>
        <ul>
          <li>1950 mAh · 7.5 Wh</li>
          <li>{t("Up to 240 minutes of recording", "最长录制时间 240 分钟")}</li>
          <li>{t("Operating range from −20°C to 45°C", "工作温度 −20°C 至 45°C")}</li>
        </ul>
        <p>
          {t(
            "Measured at 25°C in 1080p/24fps (16:9) with RockSteady on, screens off and Wi-Fi disabled.",
            "在 25°C、1080p/24fps（16:9）、开启超强增稳、熄屏并关闭 Wi-Fi 的条件下测得。",
          )}
        </p>
      </section>
      <section className="a5-audio">
        <h2>{t("Direct wireless audio with DJI Mic 2", "直连 DJI Mic 2 无线收音")}</h2>
        <div>
          <h3>DJI OsmoAudio</h3>
          <p>
            {t(
              "Connect a DJI Mic 2 transmitter directly to the camera. With no separate receiver on the mount, the camera stays compact on a selfie stick or a handlebar.",
              "将 DJI Mic 2 发射器直接连接相机，无需在支架上额外安装接收器，手持自拍或车把固定都能保持轻便。",
            )}
          </p>
          <p>
            {t(
              "Use the camera’s three built-in microphones for ambient sound, or clip a wireless transmitter close to the speaker for clearer narration.",
              "通过机身的三个麦克风记录环境声，或将无线发射器夹在衣领旁，近距离收录人声。",
            )}
          </p>
        </div>
        <div className="a5-frame" role="img" aria-label="DJI Mic 2" />
      </section>
      <section id="a5-gear">
        <h2>{t("One camera, multiple perspectives", "一台相机，多种视角")}</h2>
        <p>{t("Choose a mount for your helmet, wrist or handlebars.", "在头盔、手腕和车把之间切换安装位置。")}</p>
        <div>{[8, 9, 10].map(picture)}</div>
      </section>
      <section className="a5-table">
        <h2>
          <em>{t("Product", "产品")}</em> {t("Specification", "规格")}
        </h2>
        <table>
          <tbody>
            {[
              ["Video", "视频", "4K / 2.7K / 1080p"],
              ["Frame rates", "帧率", "24 / 25 / 30 / 48 / 50 / 60 / 100 / 120 fps"],
              ["Slow motion", "慢动作", "4K ×4 · 2.7K ×4 · 1080p ×8"],
              ["Stabilization", "增稳", "RockSteady 3.0 / 3.0+ · HorizonBalancing · HorizonSteady"],
              ["Connectivity", "连接", "Wi-Fi 6 · USB-C · DJI OsmoAudio"],
              ["File system", "文件系统", "exFAT"],
              ["Pre-Rec", "预录制", "5 / 10 / 15 / 30 s · 1 / 2 / 5 min"],
            ].map(([en, cn, value]) => (
              <tr key={en}>
                <th>{t(en, cn)}</th>
                <td>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section id="a5-about">
        <h2>
          <em>{t("About", "关于")}</em> {t("Us", "大疆")}
        </h2>
        <div>
          <div role="img" aria-label={t("Office towers", "办公建筑")} />
          <p>
            {t(
              "DJI develops imaging tools for creators on the ground, in the air and underwater. The Osmo family combines compact cameras, stabilization and wireless sound. From a helmet-mounted descent to a handheld conversation, Osmo Action 5 Pro brings those tools into a single weatherproof camera.",
              "大疆为创作者提供航拍、地面和水下影像工具。Osmo 系列将便携相机、增稳技术和无线收音融为一体。从头盔视角的滑雪跟拍到手持访谈，Osmo Action 5 Pro 都能在小巧的防水机身中完成拍摄。",
            )}
          </p>
        </div>
      </section>
      <footer>
        <h2>{t("Contact Us", "联系我们")}</h2>
        <div>
          {[
            [store, "DJI Store", "大疆商城"],
            [official + "/specs", "Full Specifications", "完整参数"],
            ["https://www.dji.com/cn/support", "DJI Support", "大疆服务与支持"],
          ].map(([url, en, cn]) => (
            <a key={url} href={url}>
              {t(en, cn)}
              <ArrowUpRight />
            </a>
          ))}
        </div>
      </footer>
      <button className="a5-top" aria-label={t("Back to top", "回到顶部")} onClick={() => jump("home")}>
        <ArrowUp />
      </button>
    </div>
  );
}
