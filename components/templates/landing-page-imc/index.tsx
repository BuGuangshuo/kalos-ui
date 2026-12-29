"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, Globe, Play, X } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { cooperationFilm, demoFilm } from "./film";
import "./media.css";
import "./screen.css";

const navigation = [
  ["home", "首页", "Home"],
  ["mission", "关于我们", "About Us"],
  ["news", "工作概览", "Our Work"],
  ["gallery", "资源中心", "Resources"],
];
const stories = [
  [
    "IMC参与APEC EGILAT第29次会议 探讨红树林与非法采伐治理",
    "IMC at the 29th APEC EGILAT meeting",
    "国际红树林中心参与亚太经合组织非法采伐及相关贸易专家组第29次会议，与各方交流红树林保护与非法采伐治理经验。",
    "The centre joined the APEC experts group to discuss mangrove protection and the prevention of illegal logging.",
  ],
  [
    "国际红树林中心携手各方共庆2026年世界湿地日",
    "Celebrating World Wetlands Day 2026",
    "世界湿地日，国际红树林中心携手合作伙伴，关注沿海湿地的生态价值与当地社区的保护实践。",
    "For World Wetlands Day, IMC and its partners highlight the role of local communities in protecting coastal habitats.",
  ],
  [
    "国际红树林中心与北京外国语大学国际组织学院",
    "IMC and Beijing Foreign Studies University",
    "IMC临时秘书处秘书长戴述明对来访代表表示欢迎，并介绍了中心的设立背景、组织架构及运行情况。他指出，作为致力于全球红树林保护的国际平台，中心广泛的国际协作网络与多边合作实践，能够为国际化人才提供多元的交流机会与合作空间。他期待与北京外国语大学国际组织学院在人才培养、专业研究和能力建设等方面开展实质性合作。",
    "The interim secretariat welcomed the delegation and introduced the centre’s international network. The two sides explored cooperation in training, research and capacity building.",
  ],
  [
    "国际红树林中心携手各方共庆2026年世界湿地日",
    "Partners mark World Wetlands Day",
    "从红树林到潮间带，湿地为迁徙水鸟提供食物和栖息地。合作伙伴分享了保护与修复湿地的经验。",
    "From mangroves to tidal flats, wetlands offer food and shelter to migrating birds. Partners shared their experience restoring these habitats.",
  ],
  [
    "IMC参与APEC EGILAT第29次会议",
    "IMC joins APEC EGILAT 29",
    "与会代表围绕木材合法贸易、森林可持续管理和区域协作展开交流。",
    "Delegates exchanged ideas on legal timber trade, sustainable forest management and regional cooperation.",
  ],
];
const photos = ["road", "forest", "hill"];
const gallery = [
  ["coast", "成员国红树林湿地", "Mangrove wetlands"],
  ["lagoon", "红树林海岸", "Mangrove coastline"],
  ["canopy", "红树林冠层", "Mangrove canopy"],
];

function Mark() {
  return (
    <svg viewBox="0 0 246 86" fill="currentColor" role="img" aria-label="IMC">
      <path d="M1 1H18V85H1ZM38 1H63L95 59L127 1H151V85H133V23L99 85H90L56 23V85H38ZM245 9V29C217 8 185 18 185 43S217 78 245 57V77C211 98 166 82 166 43S211-12 245 9Z" />
    </svg>
  );
}

function Action({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button className="imc-action" onClick={onClick}>
      <span>{children}</span>
      <i>
        <ArrowUpRight />
      </i>
    </button>
  );
}

function Arrows({ change, en }: { change: (step: number) => void; en: boolean }) {
  return (
    <div className="imc-arrows">
      <button aria-label={en ? "Previous" : "上一张"} onClick={() => change(-1)}>
        <ArrowLeft />
      </button>
      <button aria-label={en ? "Next" : "下一张"} onClick={() => change(1)}>
        <ArrowRight />
      </button>
    </div>
  );
}

type Panel = { title: string; body: ReactNode } | "gallery" | "film";

export function KalosLandingPageIMC({
  videoSrc = demoFilm,
  secondVideoSrc = cooperationFilm,
}: {
  videoSrc?: string;
  secondVideoSrc?: string;
}) {
  const [en, setEn] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(2);
  const [photo, setPhoto] = useState(0);
  const [active, setActive] = useState(0);
  const [slide, setSlide] = useState(0);
  const [panel, setPanel] = useState<Panel | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const t = (zh: string, english: string) => (en ? english : zh);
  const more = t("了解更多", "Learn more");
  const mission = t("推动全球合作与共行动", "Global cooperation and action");
  const statement = t(
    "IMC的使命是推动红树林保护、修复、合理与可持续利用方面的全球合作与共同行动。加强《公约》以及当前和未来其他相关环境承诺的履行，包括落实《昆明—蒙特利尔全球生物多样性框架》《巴黎协定》《2030年可持续发展议程》及其可持续发展目标。",
    "IMC advances global cooperation on mangrove conservation, restoration and sustainable use. Its work supports the Convention on Wetlands, the Kunming–Montreal Global Biodiversity Framework, the Paris Agreement and the 2030 Agenda for Sustainable Development.",
  );
  const title = t("国际红树林中心", "International Mangrove Center");
  const intro = t("走进国际红树林中心", "Discover IMC");
  const news = t("新闻与洞察", "News & Insights");
  const archive = t("官方图库", "Photo library");
  const open = (next: Panel) => {
    setPanel(next);
    dialog.current?.showModal();
  };
  const jump = (id: string) => root.current?.querySelector("#imc-" + id)?.scrollIntoView({ behavior: "smooth" });
  const browse = (step: number) => setActive((index) => (index + step + gallery.length) % gallery.length);
  const story = (i: number) => open({ title: stories[i][Number(en)], body: stories[i][2 + Number(en)] });
  const address = t(
    "中国广东省深圳市福田区福保街道红花路1号河套创新中心A栋23层2303室",
    "Room 2303, Tower A, Hetao Innovation Center, 1 Honghua Road, Futian, Shenzhen, China",
  );
  const films = [
    ["An Introduction to the", "International Mangrove Center"],
    ["Global Cooperation", "for Mangrove Conservation"],
  ];

  return (
    <div ref={root} className="imc" lang={en ? "en" : "zh-CN"}>
      <header id="imc-home">
        <button onClick={() => jump("home")}>
          <Mark />
        </button>
        <nav>
          {navigation.map(([id, zh, english]) => (
            <button key={id} onClick={() => jump(id)}>
              {t(zh, english)}
              <span>{t(english, zh)}</span>
            </button>
          ))}
        </nav>
        <button
          className="imc-language"
          title={t("English", "中文")}
          aria-label={t("Switch to English", "切换至中文")}
          onClick={() => setEn(!en)}
        >
          <Globe />
        </button>
      </header>
      <section className="imc-hero">
        <h1>
          {t("红树为纽", "United by mangroves,")}
          <br />
          {t("共拓生态未来", "a shared future")}
        </h1>
        <p>
          During COP15, the signing ceremony for Zimbabwe’s accession to the International Mangrove Centre was held
          in Victoria Falls City
        </p>
        <Action onClick={() => jump("mission")}>{t("探索我们的使命", "Our mission")}</Action>
        <Mark />
      </section>
      <section id="imc-mission">
        <strong aria-hidden>MISSION</strong>
        <h2>{mission}</h2>
        <div className="imc-field" role="img" aria-label="Our Mission" />
        <p>{statement}</p>
        <Action
          onClick={() =>
            open({
              title: mission,
              body: (
                <>
                  <p>{statement}</p>
                  <br />
                  {title}
                  <br />
                  <a href="mailto:secretariat@imc.int">secretariat@imc.int</a>
                </>
              ),
            })
          }
        >
          {more}
        </Action>
      </section>
      <div className="imc-stats">
        <button
          onClick={() =>
            open({
              title: t("柬埔寨", "Cambodia"),
              body: t(
                "红树林面积 158,000 · 国际重要湿地面积 285,487",
                "Mangroves 158,000 · Wetlands of international importance 285,487",
              ),
            })
          }
        >
          {t("柬埔寨", "Cambodia")} <ArrowUpRight />
        </button>
        <button onClick={() => jump("video")}>
          International
          <br />
          Mangrove
          <br />
          Center
          <ArrowRight />
        </button>
        <div>
          <b>158,000</b>
          {t("红树林面积", "Mangrove area")}
        </div>
        <div>
          <b>285,487</b>
          {t("国际重要湿地面积", "Wetland area")}
        </div>
      </div>
      <section id="imc-news">
        <small>News</small>
        <h2>{news}</h2>
        <button
          className="imc-all"
          aria-label={news}
          onClick={() =>
            open({
              title: news,
              body: stories.map((item, i) => (
                <button key={i} onClick={() => story(i)}>
                  {item[Number(en)]}
                </button>
              )),
            })
          }
        >
          <ArrowUpRight />
        </button>
        {stories.map((item, i) => (
          <article key={i} data-open={expanded === i}>
            <button
              aria-expanded={expanded === i}
              onClick={() => {
                setExpanded(expanded === i ? null : i);
                setPhoto(0);
              }}
            >
              <b>0{i + 1}</b>
              <span>
                <time dateTime="2026-02-04">04 FEB, 2026</time>
                {item[Number(en)]}
              </span>
            </button>
            <div inert={expanded !== i}>
              <div>
                <div className="imc-picture" style={{ backgroundImage: "var(--imc-" + photos[photo] + ")" }}>
                  <Arrows en={en} change={(step) => setPhoto((photo + step + photos.length) % photos.length)} />
                </div>
                <p>{item[2 + Number(en)]}</p>
                <Action onClick={() => story(i)}>{more}</Action>
              </div>
            </div>
          </article>
        ))}
      </section>
      <section id="imc-gallery">
        <small>Gallery</small>
        <h2>{archive}</h2>
        <p>
          {t(
            "国际红树林中心（IMC）图库页面是其官方网站的视觉资源库，集中展示与红树林保护相关的图片与视频。",
            "The IMC gallery brings together images and videos documenting mangrove conservation.",
          )}
        </p>
        <Action onClick={() => open("gallery")}>{t("查看更多", "View more")}</Action>
        <strong aria-hidden>Gallery</strong>
        <div className="imc-cards">
          {gallery.map(([image, zh, english], i) => (
            <button
              key={image}
              data-active={active === i}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => {
                setActive(i);
                open("gallery");
              }}
            >
              <span style={{ backgroundImage: "var(--imc-" + image + ")" }} />
              {t(zh, english)}
            </button>
          ))}
        </div>
      </section>
      <section id="imc-video">
        <small>Video</small>
        <h2>{intro}</h2>
        <div className="imc-stage">
          <b>
            International
            <br />
            Mangrove
            <br />
            Center
          </b>
          <Arrows en={en} change={(step) => setSlide((slide + step + films.length) % films.length)} />
          <button
            data-slide={slide}
            key={slide}
            aria-label={t("播放", "Play") + " " + films[slide].join(" ")}
            onClick={() => open("film")}
          >
            <i>
              <Play fill="currentColor" />
            </i>
            <span>
              {films[slide][0]}
              <br />
              {films[slide][1]}
            </span>
          </button>
        </div>
      </section>
      <footer>
        <div>
          <button onClick={() => jump("home")}>
            <Mark />
          </button>
          <p>{address}</p>
          <div className="imc-social">
            {["WeChat", "Facebook", "X", "LinkedIn"].map((name, i) => (
              <button
                key={name}
                aria-label={name}
                onClick={async () => {
                  const url = window.location.href;
                  if (!i) {
                    try {
                      await navigator.clipboard.writeText(url);
                      open({ title: name, body: t("链接已复制", "Link copied") });
                    } catch {
                      open({ title: name, body: url });
                    }
                  } else
                    window.open(
                      [
                        "",
                        "https://www.facebook.com/sharer/sharer.php?u=",
                        "https://twitter.com/intent/tweet?url=",
                        "https://www.linkedin.com/sharing/share-offsite/?url=",
                      ][i] + encodeURIComponent(url),
                      "_blank",
                      "noopener,noreferrer",
                    );
                }}
              >
                {
                  [
                    <svg key="chat" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M4 14C-4 5 12-2 16 8Q8 8 8 15L4 17ZM12 20C3 11 23 5 23 15Q23 18 20 19L21 22L17 20Z" />
                    </svg>,
                    "f",
                    "𝕏",
                    "in",
                  ][i]
                }
              </button>
            ))}
          </div>
        </div>
        <div>
          <h3>{t("关于", "About")}</h3>
          {[
            ["理事会", "Council"],
            ["秘书处", "Secretariat"],
            ["成员国", "Members"],
            ["观察员", "Observers"],
          ].map(([zh, english]) => (
            <button
              key={zh}
              onClick={() =>
                open({
                  title: t(zh, english),
                  body: (
                    <>
                      {title}
                      <br />
                      {address}
                      <br />
                      <a href="mailto:secretariat@imc.int">secretariat@imc.int</a>
                    </>
                  ),
                })
              }
            >
              {t(zh, english)}
            </button>
          ))}
        </div>
        <div>
          <h3>{t("信息", "Resources")}</h3>
          <button
            onClick={() =>
              open({
                title: t("国际研讨班", "Seminars"),
                body: <a href="mailto:secretariat@imc.int?subject=Seminars">secretariat@imc.int</a>,
              })
            }
          >
            {t("国际研讨班", "Seminars")}
          </button>
          <button onClick={() => jump("news")}>{t("新闻", "News")}</button>
          <button onClick={() => jump("gallery")}>{t("图库", "Gallery")}</button>
        </div>
        <div>
          <h3>{t("联系我们", "Contact")}</h3>
          <a href="mailto:secretariat@imc.int">{t("邮箱", "Email")}：secretariat@imc.int</a>
          <span>{t("传真", "Fax")}：0086–755–88379865</span>
        </div>
        <aside>
          ©2026 {title} {t("保留所有权利", "All rights reserved")}
        </aside>
      </footer>
      <dialog
        ref={dialog}
        aria-labelledby="imc-dialog-title"
        onClose={() => setPanel(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        onKeyDown={(event) => {
          if (panel === "gallery" && ["ArrowLeft", "ArrowRight"].includes(event.key))
            browse(event.key === "ArrowRight" ? 1 : -1);
        }}
      >
        <div>
          <button aria-label={t("关闭", "Close")} onClick={() => dialog.current?.close()}>
            <X />
          </button>
          <h3 id="imc-dialog-title">
            {panel === "gallery"
              ? gallery[active][1 + Number(en)]
              : panel === "film"
                ? films[slide].join(" ")
                : panel?.title}
          </h3>
          {panel === "gallery" ? (
            <div className="imc-lightbox" style={{ backgroundImage: "var(--imc-" + gallery[active][0] + ")" }}>
              <Arrows en={en} change={browse} />
            </div>
          ) : panel === "film" ? (
            <video controls autoPlay playsInline src={slide ? secondVideoSrc : videoSrc} />
          ) : (
            panel?.body
          )}
        </div>
      </dialog>
    </div>
  );
}
