"use client";

import { useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/Button";
import { cx } from "@/lib/cx";

type Purpose = "Шилжилт" | "Reveal" | "Hover" | "Дарах хариу" | "Төлөв" | "Gallery";
type Trigger = "Ачаалах" | "Scroll" | "Hover" | "Дарах" | "Swipe" | "Хугацаа";

type Motion = {
  name: string;
  slug: string;
  scale: "macro" | "micro";
  purpose: Purpose;
  triggers: Trigger[];
  desc: string;
  where: string[];
  config: string;
  reduced: string;
  note?: string;
};

const PURPOSES: Record<Purpose, string> = {
  Шилжилт: "Слайд, таб, байрлал хооронд шилжихийг зөөлрүүлнэ",
  Reveal: "Агуулга, видео дэлгэцэнд гарч ирэхийг харуулна",
  Hover: "Заагч очиход “дарж болно” гэж хариу өгнө",
  "Дарах хариу": "Товч дарагдсаныг мэдрүүлнэ",
  Төлөв: "Элементийн төлөв (идэвхтэй, нээлттэй) солигдохыг харуулна",
  Gallery: "Зураг, картыг дараалуулан гүйлгэж үзүүлнэ",
};
const TRIGGERS: Record<Trigger, string> = {
  Ачаалах: "Хуудас эсвэл видео ачаалагдахад өөрөө эхэлнэ",
  Scroll: "Хэсэг дэлгэцэнд орж ирэх, эсвэл хуудас гүйлгэхэд эхэлнэ",
  Hover: "Mouse-ийн заагч очиход эхэлнэ",
  Дарах: "Товч, таб дарахад эхэлнэ",
  Swipe: "Утсан дээр хуруугаар шударч гүйлгэхэд эхэлнэ",
  Хугацаа: "Тогтмол интервалаар өөрөө давтагдана",
};

const NO_REDUCED = "Шалгадаггүй — reduced motion үед ч хөдөлнө";

export const MOTIONS: Motion[] = [
  {
    name: "Hero Crossfade",
    slug: "hero-crossfade",
    scale: "macro",
    purpose: "Gallery",
    triggers: ["Хугацаа", "Дарах"],
    desc: "Hero-ийн зургууд бие биедээ уусаж солигдоно; цэг дарахад тэр слайд руу шилжиж таймер шинээр эхэлнэ",
    where: ["components/HeroCarousel.tsx"],
    config: "opacity 0 ↔ 1 · 900ms ease; 6000ms тутамд дараагийн слайд",
    reduced: NO_REDUCED,
  },
  {
    name: "Explorer Image Fade",
    slug: "explorer-fade",
    scale: "macro",
    purpose: "Шилжилт",
    triggers: ["Дарах"],
    desc: "“Model Y-г судлах” таб солиход машины зураг бүдгэрч, шинэ зургаар солигдоод буцаж тодорно",
    where: ["components/ModelExplorer.tsx"],
    config: "opacity 1 → 0 · 400ms ease; 150ms дараа зураг солигдож opacity → 1",
    reduced: NO_REDUCED,
    note: "Зураг 150ms-д солигддог ч fade 400ms тул хуучин зураг бүрэн алга болоогүй байхад солигдоно",
  },
  {
    name: "Scroll-snap Carousel",
    slug: "snap-carousel",
    scale: "macro",
    purpose: "Gallery",
    triggers: ["Дарах", "Swipe"],
    desc: "“Model Y-тэй танилцаарай” картын мөр: сумаар нэг карт урагшилна, swipe хийхэд карт байрандаа тогтоно",
    where: ["components/MeetCarousel.tsx"],
    config: "scrollBy({ behavior: smooth }) · картын өргөн + 16px; scroll-snap-type: x mandatory",
    reduced: NO_REDUCED,
  },
  {
    name: "In-view Video Autoplay",
    slug: "video-autoplay",
    scale: "macro",
    purpose: "Reveal",
    triggers: ["Scroll", "Ачаалах"],
    desc: "Видео дэлгэцийн 25% нь харагдахад дуугүй тоглож, гарахад зогсоно. Хэрэглэгч зогсоосон бол дахин тоглохгүй",
    where: ["components/Video.tsx"],
    config: "IntersectionObserver threshold .25; preload none; poster зураг",
    reduced: NO_REDUCED,
  },
  {
    name: "Smooth Anchor Scroll",
    slug: "smooth-anchor-scroll",
    scale: "macro",
    purpose: "Шилжилт",
    triggers: ["Дарах"],
    desc: "Хуудас доторх #холбоос дарахад тэр хэсэг рүү зөөлөн гүйлгэнэ",
    where: ["app/layout.tsx"],
    config: "<html class=\"scroll-smooth\"> · scroll-behavior: smooth",
    reduced: NO_REDUCED,
  },
  {
    name: "Button Hover",
    slug: "button-hover",
    scale: "micro",
    purpose: "Hover",
    triggers: ["Hover"],
    desc: "Primary бараан цэнхэр, light цагаан болно; outline товч ink-ээр дүүрч бичвэр нь цагаан болно",
    where: ["components/Button.tsx"],
    config: "background, box-shadow · 250ms ease",
    reduced: NO_REDUCED,
  },
  {
    name: "Hero Dot Hover",
    slug: "dot-hover",
    scale: "micro",
    purpose: "Hover",
    triggers: ["Hover"],
    desc: "Идэвхгүй цэг дээр очиход тодорно; дарагдах талбай 18×44px",
    where: ["components/HeroCarousel.tsx"],
    config: "white 45% → 80% · transition-colors 150ms cubic-bezier(.4, 0, .2, 1)",
    reduced: NO_REDUCED,
  },
  {
    name: "Video Toggle Hover",
    slug: "video-toggle-hover",
    scale: "micro",
    purpose: "Hover",
    triggers: ["Hover"],
    desc: "Видеоны булан дахь ▶ / ❚❚ товч hover үед бүрэн тодорно",
    where: ["components/Video.tsx"],
    config: "opacity .8 → 1 · 200ms ease",
    reduced: NO_REDUCED,
  },
  {
    name: "Arrow Hover",
    slug: "arrow-hover",
    scale: "micro",
    purpose: "Hover",
    triggers: ["Hover"],
    desc: "Карусель-ийн ‹ › дугуй товч hover үед арай бараан саарал болно",
    where: ["components/MeetCarousel.tsx"],
    config: "bg-soft → bg-soft-hover",
    reduced: "—",
    note: "Transition байхгүй: шууд солигдоно",
  },
  {
    name: "Segmented Tab Switch",
    slug: "tab-switch",
    scale: "micro",
    purpose: "Төлөв",
    triggers: ["Дарах"],
    desc: "Загвар, хувилбар сонгох табын идэвхтэй сегмент солигдоно",
    where: ["components/ModelExplorer.tsx", "components/SpecsSection.tsx"],
    config: "Explorer: bg-ink + цагаан бичвэр; Specs: цагаан + сүүдэр 0 1px 4px 8%",
    reduced: "—",
    note: "Transition байхгүй: шууд солигдоно",
  },
  {
    name: "Site Menu Toggle",
    slug: "home-menu",
    scale: "micro",
    purpose: "Төлөв",
    triggers: ["Дарах"],
    desc: "Баруун доод булангийн “Цэс” товч ☰ ↔ ✕ болж, сайтуудын жагсаалт нээгдэнэ; гадна дарах, Esc-ээр хаагдана",
    where: ["components/HomeButton.tsx"],
    config: "Нээгдэх: шууд; товчны дэвсгэр ink 80% → 95%; мөр hover: white 10%",
    reduced: "—",
    note: "Transition байхгүй: шууд солигдоно",
  },
  {
    name: "Loading Spinner",
    slug: "loading-spinner",
    scale: "micro",
    purpose: "Дарах хариу",
    triggers: ["Дарах"],
    desc: "Цэсээр өөр сайт руу шилжихэд дарсан мөр болон “Цэс” товч “◠ Ачаалж байна…” болж, дараагийн сайт нээгдэх хүртэл эргэлдэнэ. Буцах товчоор эргэж ирэхэд арилна",
    where: ["components/HomeButton.tsx"],
    config: "14px цагираг, 2px хүрээ, баруун тал ил · rotate 360° 800ms linear infinite",
    reduced: "Зогсохгүй, 3 дахин удаан эргэлдэнэ (2.4s)",
    note: "Ctrl/⌘/дунд товчоор шинэ таб нээхэд төлөв үүсэхгүй",
  },
];

export function MotionLab() {
  const [purposes, setPurposes] = useState<Purpose[]>([]);
  const [triggers, setTriggers] = useState<Trigger[]>([]);

  const toggle = <T,>(list: T[], set: (v: T[]) => void, v: T) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  // Нэг мөр доторх сонголтууд: аль нэг нь таарвал; өөр мөрүүд: бүгд таарах ёстой
  const shown = MOTIONS.filter(
    (m) =>
      (purposes.length === 0 || purposes.includes(m.purpose)) &&
      (triggers.length === 0 || m.triggers.some((t) => triggers.includes(t))),
  );

  const chip = (on: boolean) =>
    cx(
      "rounded-full border px-3 py-1 text-[13px] transition-colors",
      on ? "border-ink bg-ink text-white" : "border-line text-ink hover:border-ink",
    );

  return (
    <div>
      <div className="grid gap-3 rounded-lg bg-soft p-5">
        <ChipRow label="Зориулалт">
          {(Object.keys(PURPOSES) as Purpose[]).map((p) => (
            <button key={p} type="button" title={PURPOSES[p]} aria-pressed={purposes.includes(p)} onClick={() => toggle(purposes, setPurposes, p)} className={chip(purposes.includes(p))}>
              {p}
            </button>
          ))}
        </ChipRow>
        <ChipRow label="Үүсгэгч">
          {(Object.keys(TRIGGERS) as Trigger[]).map((t) => (
            <button key={t} type="button" title={TRIGGERS[t]} aria-pressed={triggers.includes(t)} onClick={() => toggle(triggers, setTriggers, t)} className={chip(triggers.includes(t))}>
              {t}
            </button>
          ))}
        </ChipRow>
        <div className="flex items-center justify-between text-[13px] text-muted">
          <span>
            {shown.length} / {MOTIONS.length} хөдөлгөөн
          </span>
          {(purposes.length > 0 || triggers.length > 0) && (
            <button type="button" className="underline underline-offset-2" onClick={() => (setPurposes([]), setTriggers([]))}>
              Цэвэрлэх
            </button>
          )}
        </div>
      </div>

      {shown.length === 0 && <p className="mt-6 text-[14px] text-muted">Сонгосон tag-уудад тохирох хөдөлгөөн алга.</p>}

      {(["macro", "micro"] as const).map((scale) => {
        const list = shown.filter((m) => m.scale === scale);
        if (list.length === 0) return null;
        return (
          <div key={scale} className="mt-10">
            <h4 className="text-[15px] font-medium">
              {scale === "macro" ? "Macro · хэсгийн түвшин: шилжилт, reveal, гүйлгэх" : "Micro · нэг элементийн хариу: hover, дарах, төлөв"}
            </h4>
            <ul className="mt-3">
              {list.map((m) => (
                <li key={m.slug} id={m.slug} className="grid grid-cols-[260px_minmax(0,1fr)] gap-6 border-t border-line py-5 max-[900px]:grid-cols-1 max-[900px]:gap-2">
                  <div>
                    <b className="font-medium">{m.name}</b>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <code className="font-mono text-[12px] text-muted">{m.slug}</code>
                      <span className="rounded-full bg-soft px-2 py-[2px] text-[11px]">{m.purpose}</span>
                    </div>
                  </div>
                  <div className="text-[14px]">
                    <p>{m.desc}</p>
                    <dl className="mt-3 grid grid-cols-[110px_minmax(0,1fr)] gap-x-4 gap-y-1 text-[13px] max-[600px]:grid-cols-1">
                      <dt className="text-muted">Үүсгэгч</dt>
                      <dd>{m.triggers.join(", ")}</dd>
                      <dt className="text-muted">Хаана</dt>
                      <dd className="flex flex-wrap gap-x-3 font-mono text-[12px]">
                        {m.where.map((w) => (
                          <span key={w}>{w}</span>
                        ))}
                      </dd>
                      <dt className="text-muted">Тохиргоо</dt>
                      <dd className="font-mono text-[12px]">{m.config}</dd>
                      <dt className="text-muted">Reduced</dt>
                      <dd>{m.reduced}</dd>
                      {m.note && (
                        <>
                          <dt className="text-muted">Анхаар</dt>
                          <dd>{m.note}</dd>
                        </>
                      )}
                    </dl>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

function ChipRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-[90px] text-[12px] tracking-[1px] text-muted uppercase">{label}</span>
      {children}
    </div>
  );
}

/* ---------- Тоглуулж үзэх ---------- */

export function MotionPlayground() {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4">
      <CrossfadeDemo />
      <ExplorerFadeDemo />
      <Demo title="Button Hover" slug="button-hover" spec="background, box-shadow · 250ms ease">
        <div className="flex flex-col items-center gap-3">
          <Button className="min-w-[180px]">Primary</Button>
          <Button variant="outline" className="min-w-[180px]">
            Outline
          </Button>
        </div>
      </Demo>
      <Demo title="Hero Dot Hover" slug="dot-hover" spec="white 45% → 80% · 150ms" dark>
        <div className="flex">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="group flex h-11 w-[18px] items-center justify-center">
              <span className={cx("h-2 w-2 rounded-full transition-colors", i === 0 ? "bg-white" : "bg-white/45 group-hover:bg-white/80")} />
            </span>
          ))}
        </div>
      </Demo>
      <Demo title="Video Toggle Hover" slug="video-toggle-hover" spec="opacity .8 → 1 · 200ms ease" dark>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-[13px] text-white opacity-80 backdrop-blur-[4px] transition-opacity duration-200 ease-[ease] hover:opacity-100">
          ❚❚
        </span>
      </Demo>
      <SnapDemo />
    </div>
  );
}

function Demo({
  title,
  slug,
  spec,
  dark,
  children,
  onPlay,
}: {
  title: string;
  slug: string;
  spec: string;
  dark?: boolean;
  children: ReactNode;
  onPlay?: () => void;
}) {
  return (
    <figure className="overflow-hidden rounded-lg border border-line">
      <div
        className={cx("flex h-[180px] items-center justify-center", dark ? "bg-ink" : "bg-soft", onPlay && "cursor-pointer")}
        onClick={onPlay}
      >
        {children}
      </div>
      <figcaption className="p-4 text-[13px]">
        <a href={`#${slug}`} className="font-medium underline-offset-2 hover:underline">
          {title}
        </a>
        <div className="mt-1 font-mono text-[12px] text-muted">
          {spec}
          {onPlay && " (дарна уу)"}
        </div>
      </figcaption>
    </figure>
  );
}

function CrossfadeDemo() {
  const [cur, setCur] = useState(0);
  const slides = ["bg-ink", "bg-brand", "bg-muted"];
  return (
    <Demo title="Hero Crossfade" slug="hero-crossfade" spec="opacity · 900ms ease" onPlay={() => setCur((c) => (c + 1) % slides.length)}>
      <div className="relative h-full w-full">
        {slides.map((bg, i) => (
          <div
            key={bg}
            className={cx("absolute inset-0 flex items-center justify-center text-white transition-opacity duration-[900ms] ease-[ease]", bg, i === cur ? "z-[1] opacity-100" : "opacity-0")}
          >
            <span className="text-[20px] font-medium">Слайд {i + 1}</span>
          </div>
        ))}
      </div>
    </Demo>
  );
}

function ExplorerFadeDemo() {
  const colors = ["bg-placeholder", "bg-line", "bg-muted-dark"];
  const [shown, setShown] = useState(0);
  const [fading, setFading] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  const play = () => {
    setFading(true);
    clearTimeout(t.current);
    t.current = setTimeout(() => {
      setShown((s) => (s + 1) % colors.length);
      setFading(false);
    }, 150);
  };
  return (
    <Demo title="Explorer Image Fade" slug="explorer-fade" spec="opacity · 400ms ease, 150ms-д солигдоно" onPlay={play}>
      <div className={cx("flex h-[110px] w-[200px] items-center justify-center rounded-lg transition-opacity duration-[400ms] ease-[ease]", colors[shown], fading && "opacity-0")}>
        <span className="text-[14px] font-medium">Зураг {shown + 1}</span>
      </div>
    </Demo>
  );
}

function SnapDemo() {
  const track = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => {
    const el = track.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (el && card) el.scrollBy({ left: dir * (card.offsetWidth + 8), behavior: "smooth" });
  };
  return (
    <Demo title="Scroll-snap Carousel" slug="snap-carousel" spec="smooth scrollBy · snap x mandatory">
      <div className="w-full">
        <div ref={track} className="flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex aspect-[3/4] flex-[0_0_70px] snap-start items-end rounded-lg bg-media p-2 text-[11px] text-white">
              {i}
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-center gap-2">
          {[-1, 1].map((d) => (
            <button key={d} type="button" aria-label={d < 0 ? "Өмнөх" : "Дараах"} onClick={() => scroll(d)} className="h-8 w-8 rounded-full bg-white text-[16px] hover:bg-soft-hover">
              {d < 0 ? "‹" : "›"}
            </button>
          ))}
        </div>
      </div>
    </Demo>
  );
}
