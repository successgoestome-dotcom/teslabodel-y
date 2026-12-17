import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/Button";
import { HeroCarousel } from "@/components/HeroCarousel";
import { Media } from "@/components/Media";
import { MeetCarousel } from "@/components/MeetCarousel";
import { ModelExplorer } from "@/components/ModelExplorer";
import { SectionView } from "@/components/Sections";
import { TextLink } from "@/components/TextLink";
import { MotionLab, MotionPlayground } from "@/components/styleguide/MotionLab";
import { Shell, type NavItem } from "@/components/styleguide/Shell";
import { Specimen } from "@/components/styleguide/Specimen";
import { bigTitle, heroTitle, lead, subTitle } from "@/components/ui";
import { getModel, DEFAULT_SLUG, models } from "@/data/models";
import type { Section } from "@/data/types";
import { cx } from "@/lib/cx";
import { readTokens } from "@/lib/server/tokens";

export const metadata: Metadata = {
  title: "Styleguide — Model Y",
  robots: { index: false },
};

const NAV: NavItem[] = [
  { id: "principles", n: "01", label: "Зарчим" },
  { id: "brand", n: "02", label: "Брэнд" },
  { id: "color", n: "03", label: "Өнгө" },
  { id: "type", n: "04", label: "Үсэг" },
  { id: "space", n: "05", label: "Зай" },
  { id: "shape", n: "06", label: "Хэлбэр" },
  { id: "lines", n: "07", label: "Шугам" },
  { id: "shadow", n: "08", label: "Сүүдэр, бүрхүүл" },
  { id: "icons", n: "09", label: "Дүрс" },
  { id: "components", n: "10", label: "Компонент" },
  { id: "sections", n: "11", label: "Хэсгүүд" },
  { id: "motion", n: "12", label: "Хөдөлгөөн" },
];

/* ---------- жижиг туслахууд ---------- */

function Head({ id, children }: { id: string; children: ReactNode }) {
  const n = NAV.find((x) => x.id === id)!.n;
  return (
    <h2 className="mt-[clamp(80px,9vw,140px)] mb-8 flex items-baseline gap-4 border-b border-line pb-6 text-[32px] leading-[1.2] font-medium tracking-[-0.3px] max-[900px]:text-[26px]">
      <span className="font-mono text-[12px] font-normal text-muted">{n}</span>
      {children}
    </h2>
  );
}

function H3({ children }: { children: ReactNode }) {
  return <h3 className="mt-12 mb-5 text-[20px] font-medium first:mt-0">{children}</h3>;
}

function Code({ children }: { children: ReactNode }) {
  return <code className="font-mono text-[0.86em] text-ink">{children}</code>;
}

function P({ children }: { children: ReactNode }) {
  return <p className="max-w-[680px] text-[15px] text-muted">{children}</p>;
}

/** Нэр · утга · тайлбар гэсэн мөр (зай, хэлбэр гэх мэт). */
function Row({ name, value, note, children }: { name: ReactNode; value?: ReactNode; note?: ReactNode; children?: ReactNode }) {
  return (
    <li className="grid grid-cols-[220px_160px_minmax(0,1fr)] items-center gap-6 border-t border-line py-4 text-[14px] max-[900px]:grid-cols-1 max-[900px]:gap-2">
      <span className="font-mono text-[12px]">{name}</span>
      <span className="font-mono text-[12px] text-muted">{value}</span>
      <span className="flex flex-wrap items-center gap-4">
        {children}
        {note && <span className="text-muted">{note}</span>}
      </span>
    </li>
  );
}

/** Бодит хуудасны хэсгийг хүрээн дотор харуулна. */
function Frame({ file, desc, children }: { file: string; desc: string; children: ReactNode }) {
  return (
    <figure className="mt-10 first:mt-0">
      <figcaption className="mb-3 flex flex-wrap items-baseline gap-x-3 text-[14px]">
        <Code>{file}</Code>
        <span className="text-muted">{desc}</span>
      </figcaption>
      <div className="overflow-hidden rounded-xl border border-line">{children}</div>
    </figure>
  );
}

/* ---------- өгөгдөл ---------- */

const PRINCIPLES = [
  {
    t: "Монохром, нэг цэнхэр",
    d: (
      <>
        Ink, цагаан, цайвар саарал. Брэндийн цэнхэр <Code>--color-brand</Code> зөвхөн гол үйлдэлд (“Одоо захиалах”).
      </>
    ),
  },
  { t: "Нэг sans гэр бүл", d: "Gotham SSm → Helvetica Neue. Зөвхөн 400 ба 500 жин; тод (700) хэрэглэхгүй." },
  { t: "Зураг давамгайлна", d: "Hero бүтэн өргөнөөр, бусад зураг, видео 8px булантай хүрээнд. Бичвэр богино, төвд." },
  { t: "Үсэрдэггүй холбоос", d: "Button, TextLink хаашаа ч шилждэггүй (prototype). Зөвхөн таб, карусель, видео ажиллана." },
];

const SIZES: [string, string][] = [
  ["11px", "Табын 2-р мөр, цэсний label"],
  ["12px", "Footer, тайлбар, зүүлт"],
  ["13px", "Үзүүлэлтийн label (dt)"],
  ["14px", "Товч, таб, туслах бичвэр"],
  ["15px", "Lead, hero-ийн caption"],
  ["16px", "Split хэсгийн жагсаалтын гарчиг"],
  ["17px", "Баганын гарчиг (h4), үзүүлэлтийн бүлэг (h5)"],
  ["18px", "Stat-ийн нэгж, карусель сум"],
  ["20px", "Карусель картын нэр, figure-ийн нэгж"],
  ["24px", "Explorer-ийн загварын нэр (h3)"],
  ["40px", "Explorer-ийн stat тоо"],
  ["48px", "Feature хэсгийн figure тоо"],
];

const FLUID: [string, string, string, string][] = [
  ["heroTitle", "clamp(32px, 4vw, 48px)", "Hero, төгсгөлийн зураг дээрх h1", heroTitle],
  ["bigTitle", "clamp(28px, 3.2vw, 40px)", "Хэсгийн төвлөрсөн h2", bigTitle],
  ["subTitle", "clamp(26px, 2.8vw, 36px)", "Split, Specs хэсгийн h2", cx(subTitle, "font-medium")],
];

const SPACE: [number, string, string][] = [
  [4, "gap-1", "Сегмент таб хоорондын зай, дотор padding"],
  [8, "gap-2, mb-2", "Гарчиг → бичвэр"],
  [14, "mt-[14px]", "Гарчиг → lead"],
  [16, "gap-4", "Карусель карт, hero-ийн товчнууд"],
  [18, "mb-[18px], py-[18px]", "Зураг → гарчиг, жагсаалтын мөр"],
  [24, "gap-6, py-6", "Figure, үзүүлэлтийн бүлэг"],
  [28, "mt-7", "Гарчиг → таб, товчнууд"],
  [32, "gap-8, mt-8", "Багана хоорондын зай"],
  [40, "mt-10", "Таб → зураг, гарчиг → үзүүлэлт"],
  [48, "mt-12", "Гарчиг → баганууд, бүтэн зураг"],
  [56, "gap-14", "Split хэсгийн зураг ↔ бичвэр"],
  [64, "py-16", "Хэсгийн босоо зай (≤900px)"],
  [96, "py-24", "Хэсгийн босоо зай"],
];

const LAYOUT: [string, string, string][] = [
  [".wrap", "min(1300px, 92%)", "Агуулгын өргөн, төвд"],
  ["section", "py-24 → py-16", "Хэсгийн дээд, доод зай (ui.ts)"],
  ["breakpoint", "900px", "Багана нэг болох, зай багасах цэг (max-[900px])"],
  ["hero", "calc(100vh − 40px), min 560px", "Баннерын 40px-ийг хасаж дэлгэц дүүргэнэ"],
  ["meet card", "min(420px, 78vw) · 3/4", "Карусель картын өргөн, харьцаа"],
  ["carousel gutter", "4vw", "Карусель-ийн хажуугийн зай"],
];

const RADII: [string, string, string][] = [
  ["0", "rounded-none", "Hero, баннер — бүтэн өргөнтэй"],
  ["4px", "rounded-[4px]", "Товч (Button)"],
  ["6px", "rounded-[6px]", "Сегмент табын идэвхтэй хэсэг"],
  ["8px", "rounded-lg", "Зураг, видео, карт, табын хүрээ"],
  ["12px", "rounded-[12px]", "Сайтын цэсний самбар (HomeButton)"],
  ["9999px", "rounded-full", "Цэс товч, сум, цэг, видео товч"],
];

/** ProductPage-ийн хэсгийн төрөл бүрийн эхний жишээ. */
function firstOfEachKind() {
  const seen = new Map<Section["kind"], { s: Section; slug: string }>();
  const order = [getModel(DEFAULT_SLUG)!, ...models];
  for (const m of order) for (const s of m.sections) if (!seen.has(s.kind)) seen.set(s.kind, { s, slug: m.slug });
  return [...seen.values()];
}

const KIND_DESC: Record<Section["kind"], string> = {
  feature: "Төвлөрсөн гарчиг + lead, бүтэн зураг/видео, багана эсвэл figure. dark: true бол ink дэвсгэр.",
  split: "Зураг ба бичвэр хоёр багана; reverse-ээр байраа солино, items-ээр hairline-тай жагсаалт.",
  fsd: "Бие даан жолоодлогын бараан хэсэг: видео + гурван багана.",
  power: "Хоёр видео карт (V2L, V2H).",
  interior: "Салоны инновацийн бараан хэсэг: гурван багана + /interior руу орох \"Дэлгэрэнгүй танилцах\" CTA.",
  specs: "Үзүүлэлтийн хүснэгт, хувилбар сонгох таб, sticky зураг.",
};

/* ---------- хуудас ---------- */

export default function StyleguidePage() {
  const { colors, fonts } = readTokens();
  const base = colors.filter((c) => !c.name.includes("dark") && !c.name.includes("hover"));
  const states = colors.filter((c) => c.name.includes("dark") || c.name.includes("hover"));
  const fontSans = fonts.find((f) => f.name === "--font-sans");
  const unused = new Set<string>();
  const current = getModel(DEFAULT_SLUG)!;
  const stat = current.stats[0];
  const specRows = current.specs.variants[0].groups[0].rows.slice(1, 3);
  const variantNames = (models.find((m) => m.specs.variants.length > 1) ?? current).specs.variants.map((v) => v.name);

  return (
    <Shell nav={NAV}>
      <div className="pt-[clamp(48px,6vw,96px)]">
        <h1 className="text-[clamp(40px,5vw,64px)] leading-[1.05] font-medium tracking-[-1px]">Model Y дизайн систем</h1>
        <p className="mt-6 max-w-[680px] text-[16px] text-muted">
          Сайтын бодит код дээрээс зурагдсан токен, компонент, хөдөлгөөний сан. Өнгөний утгуудыг build үед{" "}
          <Code>app/globals.css</Code>-ийн <Code>@theme</Code>-ээс, үсгийн хэмжээг хөтөч дотроос уншдаг тул тэдгээр
          өөрчлөгдөхөд энэ хуудас автоматаар шинэчлэгдэнэ. Дээд талын товчоор компонентуудыг цайвар эсвэл бараан дэвсгэр
          дээр харна.
        </p>
      </div>

      {/* 01 */}
      <section id="principles" className="scroll-mt-24">
        <Head id="principles">Зарчим</Head>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
          {PRINCIPLES.map((p) => (
            <div key={p.t} className="rounded-lg bg-soft p-6">
              <h3 className="text-[17px] leading-[1.3] font-medium">{p.t}</h3>
              <p className="mt-3 text-[14px] text-muted">{p.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 02 */}
      <section id="brand" className="scroll-mt-24">
        <Head id="brand">Брэнд</Head>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
          {[
            { bg: "bg-soft text-ink", label: "Цайвар дээр", tok: "--color-ink" },
            { bg: "bg-ink text-white", label: "Бараан дээр", tok: "white" },
            { bg: "bg-brand text-white", label: "Цэнхэр дээр", tok: "--color-brand" },
          ].map((b) => (
            <div key={b.label} className={cx("flex aspect-[5/4] flex-col items-center justify-center rounded-lg", b.bg)}>
              <span className="text-[44px] leading-none font-medium tracking-[-1px]">Model Y</span>
              <span className="mt-2 text-[12px] tracking-[2px] uppercase opacity-70">Цахилгаан SUV</span>
              <span className="mt-8 text-[12px] opacity-80">
                {b.label} · <span className="font-mono">{b.tok}</span>
              </span>
            </div>
          ))}
        </div>
        <p className="mt-5 max-w-[680px] text-[14px] text-muted">
          Төсөлд лого файл байхгүй: wordmark нь <Code>--font-sans</Code> 500 жинтэй бичвэр, өнгийг эцэг элементээс
          авна. Баннер (<Code>Navbar.tsx</Code>) ink дэвсгэр дээр цагаан 14px.
        </p>
      </section>

      {/* 03 */}
      <section id="color" className="scroll-mt-24">
        <Head id="color">Өнгө</Head>
        <H3>
          Үндсэн токен · <Code>@theme</Code>
        </H3>
        <SwatchGrid tokens={base} unused={unused} />
        <H3>Төлөв ба бараан дэвсгэрийн хувилбар</H3>
        <SwatchGrid tokens={states} unused={unused} tint />

        <H3>Хэрэглээ дэвсгэр бүрээр</H3>
        <P>Ижил үүрэгтэй элемент цайвар, бараан хэсэгт өөр токен авна (Sections.tsx-ийн mutedOn).</P>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-[14px]">
            <thead>
              <tr className="border-b border-line text-left">
                <th className="p-3 font-medium">Үүрэг</th>
                <th className="p-3 font-medium">Цайвар хэсэг</th>
                <th className="bg-ink p-3 font-medium text-white">Бараан хэсэг</th>
              </tr>
            </thead>
            <tbody>
              {(
                [
                  ["Дэвсгэр", "#ffffff", "white", "--color-ink", "ink"],
                  ["Гарчиг, бичвэр", "--color-ink", "ink", "#ffffff", "white"],
                  ["Туслах бичвэр", "--color-muted", "muted", "--color-muted-dark", "muted-dark"],
                  ["Hairline", "--color-line", "line", "--color-line-dark", "line-dark"],
                  ["Гол товч", "--color-brand", "brand", "--color-brand", "brand"],
                ] as const
              ).map(([role, l, lk, d, dk]) => (
                <tr key={role} className="border-b border-line">
                  <td className="p-3">{role}</td>
                  <td className="p-3">
                    <Dot k={lk} /> <span className="font-mono text-[12px] text-muted">{l}</span>
                  </td>
                  <td className="bg-ink p-3 text-white">
                    <Dot k={dk} /> <span className="font-mono text-[12px] text-muted-dark">{d}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 04 */}
      <section id="type" className="scroll-mt-24">
        <Head id="type">Үсэг</Head>
        <H3>Үсгийн гэр бүл</H3>
        <ul>
          {[
            { w: "font-normal", name: "Sans 400", use: "Бичвэр, lead, туслах бичвэр, табын 2-р мөр" },
            { w: "font-medium", name: "Sans 500", use: "Бүх гарчиг, товч, таб, stat тоо (<b> ч 500)" },
            { w: "font-mono", name: "Mono", use: "Зөвхөн энэ styleguide-д: токен, утга" },
          ].map((f) => (
            <li key={f.name} className="grid grid-cols-[320px_minmax(0,1fr)] items-center gap-6 border-t border-line py-5 max-[900px]:grid-cols-1 max-[900px]:gap-2">
              <span className={cx("text-[36px] leading-none whitespace-nowrap", f.w)}>Аа Өө Үү 0123</span>
              <span className="text-[14px]">
                <b className="font-medium">{f.name}</b> <span className="text-muted">— {f.use}</span>
              </span>
            </li>
          ))}
        </ul>
        {fontSans && (
          <p className="mt-4 text-[13px] text-muted">
            <Code>{fontSans.name}</Code>: <span className="font-mono text-[12px]">{fontSans.value}</span>. Gotham SSm
            вэб фонтоор ачаалагддаггүй тул ихэнх төхөөрөмж дээр Helvetica Neue / Arial харагдана.
          </p>
        )}

        <H3>Хэмжээний шатлал</H3>
        <ul>
          {SIZES.map(([px, use]) => (
            <li key={px} className="grid grid-cols-[70px_minmax(0,1fr)] items-baseline gap-6 border-t border-line py-3 max-[900px]:grid-cols-1 max-[900px]:gap-1">
              <span className="font-mono text-[12px] text-muted">{px}</span>
              <span>
                <span className="block truncate leading-[1.2]" style={{ fontSize: px }}>
                  Цахилгаан дунд оврын SUV
                </span>
                <span className="text-[12px] text-muted">{use}</span>
              </span>
            </li>
          ))}
        </ul>

        <H3>
          Уян хатан гарчиг · <Code>components/ui.ts</Code>
        </H3>
        <ul>
          {FLUID.map(([name, value, use, cls]) => (
            <li key={name} className="border-t border-line py-5">
              <div className="flex flex-wrap gap-x-4 text-[13px]">
                <Code>{name}</Code>
                <span className="font-mono text-[12px] text-muted">{value}</span>
                <span className="text-muted">{use}</span>
              </div>
              <div className={cx("mt-3 leading-[1.2]", cls)}>Model Y Premium</div>
            </li>
          ))}
        </ul>

        <H3>Мөрийн өндөр ба үсэг хоорондын зай</H3>
        <ul>
          <Row name="leading-[1.5]" value="1.5" note="Үндсэн (body) — бүх бичвэр" />
          <Row name="leading-[1.2]" value="1.2" note="Табын товч, гарчиг" />
          <Row name="leading-none" value="1" note="Сайтын цэс товч (HomeButton)" />
          <Row name="tracking-[-0.5px]" value="-0.5px" note="heroTitle" />
          <Row name="tracking-[-0.3px]" value="-0.3px" note="bigTitle" />
          <Row name="tracking: 1px + uppercase" value="1px" note="Цэсний “ЗАГВАРУУД” label, 11px" />
        </ul>

        <H3>Бичвэрийн хэв маяг</H3>
        <P>Утгыг хөтөч бодитоор тооцоолсноор нь харуулна; цонхны өргөнийг өөрчлөхөд clamp-ийн утга шинэчлэгдэнэ.</P>
        <div className="mt-6">
          <Specimen label="heroTitle · h1">
            <h1 className={heroTitle}>Model Y Premium</h1>
          </Specimen>
          <Specimen label="bigTitle · h2">
            <h2 className={bigTitle}>Model Y-тэй танилцаарай</h2>
          </Specimen>
          <Specimen label="subTitle · h2">
            <h2 className={cx(subTitle, "font-medium")}>Илүү зай, илүү тав тух</h2>
          </Specimen>
          <Specimen label="h4 · баганын гарчиг">
            <h4 className="text-[17px] font-medium">Харалган бүсийн хяналт</h4>
          </Specimen>
          <Specimen label="lead · text-muted">
            <p className={cx(lead, "mx-0 text-muted")}>Бүх Model Y-д байдаг онцлогуудтай танилцаарай.</p>
          </Specimen>
          <Specimen label="p · 14px muted">
            <p className="text-[14px] text-muted">Гэрэлтэх сэрэмжлүүлгийн дохио эргэн тойрноо аюулгүй шалгахад тусална.</p>
          </Specimen>
          <Specimen label="зүүлт · 12px">
            <p className="text-[12px] text-muted">Зурагт үзүүлсэн машин нь зөвхөн жишээ зориулалттай.</p>
          </Specimen>
        </div>
      </section>

      {/* 05 */}
      <section id="space" className="scroll-mt-24">
        <Head id="space">Зай</Head>
        <P>Тогтсон шатлал байхгүй: Tailwind-ийн 4px алхам дээр хэдэн arbitrary утга (14, 18px) нэмэгдсэн.</P>
        <H3>Ашиглагдаж буй алхмууд</H3>
        <ul>
          {SPACE.map(([px, cls, use]) => (
            <Row key={px} name={cls} value={`${px}px`} note={use}>
              <span className="block h-3 rounded-[2px] bg-brand" style={{ width: px }} />
            </Row>
          ))}
        </ul>
        <H3>Байршил</H3>
        <ul>
          {LAYOUT.map(([n, v, d]) => (
            <Row key={n} name={n} value={v} note={d} />
          ))}
        </ul>
      </section>

      {/* 06 */}
      <section id="shape" className="scroll-mt-24">
        <Head id="shape">Хэлбэр</Head>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-6">
          {RADII.map(([v, cls, use]) => (
            <div key={v}>
              <div className="aspect-square w-full border border-line bg-soft" style={{ borderRadius: v === "9999px" ? 9999 : v }} />
              <div className="mt-3 font-mono text-[12px]">{cls}</div>
              <div className="font-mono text-[12px] text-muted">{v}</div>
              <div className="mt-1 text-[13px] text-muted">{use}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 07 */}
      <section id="lines" className="scroll-mt-24">
        <Head id="lines">Шугам</Head>
        <ul>
          <Row name="Hairline" value="1px --color-line" note="Үзүүлэлтийн бүлэг, split жагсаалтын мөр">
            <span className="block w-24 border-t border-line" />
          </Row>
          <Row name="Outline" value="inset 3px ink" note="Button outline">
            <Button variant="outline" className="min-w-0 px-4">
              Товч
            </Button>
          </Row>
          <Row name="Underline" value="offset 2px" note="TextLink — үргэлж зураастай">
            <TextLink className="text-[14px]">Дэлгэрэнгүй</TextLink>
          </Row>
          <Row name="Dark hairline" value="1px --color-line-dark" note="Бараан дэвсгэр дээрх хүрээ (styleguide-ийн сайт руу орох холбоос)">
            <span className="flex h-8 w-24 items-center rounded-[4px] bg-ink px-2">
              <span className="block w-full border-t border-line-dark" />
            </span>
          </Row>
          <Row name="Focus ring" value="хөтчийн default" note="Тусгай focus-visible загвар тодорхойлогдоогүй" />
        </ul>
      </section>

      {/* 08 */}
      <section id="shadow" className="scroll-mt-24">
        <Head id="shadow">Сүүдэр, бүрхүүл</Head>
        <H3>Сүүдэр</H3>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-6">
          {[
            ["Segment", "0 1px 4px rgba(0,0,0,.08)", "Specs-ийн идэвхтэй таб", "shadow-[0_1px_4px_rgba(0,0,0,.08)]"],
            ["Menu button", "0 4px 16px rgba(0,0,0,.2)", "Сайтын “Цэс” товч", "shadow-[0_4px_16px_rgba(0,0,0,.2)]"],
            ["Menu panel", "0 8px 32px rgba(0,0,0,.35)", "Сайтын цэсний самбар", "shadow-[0_8px_32px_rgba(0,0,0,.35)]"],
          ].map(([n, v, use, cls]) => (
            <div key={n} className="rounded-lg bg-soft p-8">
              <div className={cx("h-20 rounded-lg bg-white", cls)} />
              <div className="mt-5 text-[14px] font-medium">{n}</div>
              <div className="font-mono text-[12px] text-muted">{v}</div>
              <div className="mt-1 text-[13px] text-muted">{use}</div>
            </div>
          ))}
        </div>
        <H3>Бүрхүүл ба scrim</H3>
        <ul>
          <Row name="Video toggle" value="black 45% · blur 4px" note="Видео дээрх ▶ / ❚❚ товч">
            <span className="flex h-12 w-20 items-center justify-center rounded-[4px] bg-media">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-[13px] text-white opacity-80 backdrop-blur-[4px]">
                ▶
              </span>
            </span>
          </Row>
          <Row name="Glass ink" value="ink 80–96% · blur 8px" note="Сайтын цэс товч, самбар">
            <span className="flex h-12 w-20 items-center justify-center rounded-[4px] bg-brand">
              <span className="rounded-full bg-[rgba(23,26,32,.8)] px-3 py-1 text-[12px] text-white backdrop-blur-[8px]">☰ Цэс</span>
            </span>
          </Row>
          <Row name="Light button" value="soft 85%" note="Зураг дээрх хоёрдогч товч (Button light)">
            <span className="flex h-12 w-20 items-center justify-center rounded-[4px] bg-media">
              <span className="rounded-[4px] bg-soft/85 px-2 py-1 text-[12px]">Товч</span>
            </span>
          </Row>
          <Row name="Text shadow" value="0 1px 12px black 40%" note="Карусель картын нэр зураг дээр">
            <span className="flex h-12 w-20 items-end rounded-[4px] bg-placeholder p-2 text-[13px] font-medium text-white [text-shadow:0_1px_12px_rgba(0,0,0,.4)]">
              Тав тух
            </span>
          </Row>
          <Row name="Media fill" value="--color-media" note="Зураг, видео ачаалагдах хүртэлх дэвсгэр" />
        </ul>
      </section>

      {/* 09 */}
      <section id="icons" className="scroll-mt-24">
        <Head id="icons">Дүрс</Head>
        <P>
          Дүрсний сан, SVG байхгүй: Unicode тэмдэгт <Code>currentColor</Code>-оор будагдана. Товч бүр{" "}
          <Code>aria-label</Code>-тай.
        </P>
        <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-4">
          {[
            ["‹ ›", "18px", "Карусель сум", "MeetCarousel"],
            ["▶ ❚❚", "13px", "Видео тоглуулах/зогсоох", "Video"],
            ["☰ ✕", "16px", "Сайтын цэс нээх/хаах", "HomeButton"],
            ["←", "14px", "Нүүр хуудас руу", "HomeButton"],
            ["●", "8px", "Hero слайдын цэг", "HeroCarousel"],
          ].map(([g, size, use, file]) => (
            <div key={use} className="rounded-lg border border-line p-5">
              <div className="flex h-12 items-center text-[28px]">{g}</div>
              <div className="mt-3 font-mono text-[12px]">
                {file} · {size}
              </div>
              <div className="text-[13px] text-muted">{use}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 10 */}
      <section id="components" className="scroll-mt-24">
        <Head id="components">Компонент</Head>
        <div className="grid gap-4 rounded-xl bg-soft p-8 text-ink transition-colors [[data-surface=dark]_&]:bg-ink [[data-surface=dark]_&]:text-white">
          <div className="flex flex-wrap items-center gap-4">
            <Button>Одоо захиалах</Button>
            <Button variant="light">Загваруудыг харьцуулах</Button>
            <Button variant="outline" className="[[data-surface=dark]_&]:bg-white">
              Загваруудыг харьцуулах
            </Button>
          </div>
          <p className="text-[14px]">
            Бичвэр доторх <TextLink>Дэлгэрэнгүй</TextLink> холбоос.
          </p>
        </div>
        <ul className="mt-6">
          <Row name={'variant="primary"'} note="Гол үйлдэл. Цэнхэр, цагаан бичвэр. min-w 200px (≤900px: 160px), h 40px." />
          <Row name={'variant="light"'} note="Зураг, бараан дээрх хоёрдогч. soft 85% → hover цагаан." />
          <Row name={'variant="outline"'} note="Цагаан дээрх хоёрдогч. Inset 3px ink → hover дүүрнэ. Бараан дээр хэрэглэхгүй." />
          <Row name="<TextLink>" note="Холбоос шиг харагддаг <span>, шилжихгүй; өнгийг эцгээс авна." />
        </ul>

        <H3>Сегмент таб</H3>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-6">
          <div className="rounded-lg bg-soft p-6">
            <div className="inline-flex gap-1 rounded-lg bg-white p-1">
              {models.slice(0, 2).map((m, i) => (
                <span
                  key={m.slug}
                  className={cx("rounded-[6px] px-5 py-[10px] text-[14px] leading-[1.2] font-medium", i === 0 ? "bg-ink text-white" : "text-muted")}
                >
                  {m.tabLabel}
                  {m.tabSub && <small className="block text-[11px] font-normal">{m.tabSub}</small>}
                </span>
              ))}
            </div>
            <div className="mt-4 font-mono text-[12px] text-muted">ModelExplorer.tsx · идэвхтэй = ink</div>
          </div>
          <div className="rounded-lg border border-line p-6">
            <div className="inline-flex gap-1 rounded-lg bg-soft p-1">
              {["Хувилбар 1", "Хувилбар 2"].map((v, i) => (
                <span
                  key={v}
                  className={cx("rounded-[6px] px-[18px] py-2 text-[14px]", i === 0 ? "bg-white text-ink shadow-[0_1px_4px_rgba(0,0,0,.08)]" : "text-muted")}
                >
                  {variantNames[i] ?? v}
                </span>
              ))}
            </div>
            <div className="mt-4 font-mono text-[12px] text-muted">SpecsSection.tsx · идэвхтэй = цагаан + сүүдэр</div>
          </div>
        </div>

        <H3>Карт, тоо, зураг</H3>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-8">
          <div>
            <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="h-full w-full object-cover" src="https://digitalassets.tesla.com/tesla-contents/image/upload/f_auto,q_auto/Model-Y-Meet-Carousel-Slide-2-Desktop.png" alt="" />
              <span className="absolute bottom-6 left-6 text-[20px] font-medium text-white [text-shadow:0_1px_12px_rgba(0,0,0,.4)]">Тав тух</span>
            </div>
            <div className="mt-3 font-mono text-[12px] text-muted">MeetCarousel · карт</div>
          </div>
          <div>
            <Media media={{ img: "Model-Y-Meet-Carousel-Safety-All-Devices-Dark.jpg" }} className="mb-[18px] aspect-[4/3]" />
            <h4 className="mb-2 text-[17px] font-medium">Аюулгүй байдал</h4>
            <p className="text-[14px] text-muted">Media + гарчиг + бичвэр (Sections.tsx · Cols).</p>
          </div>
          <div className="flex flex-col gap-6 self-start rounded-lg bg-soft p-6">
            <div>
              <b className="text-[40px] font-medium">{stat.value}</b>
              <i className="ml-1 text-[18px] not-italic">{stat.unit}</i>
              <p className="text-[14px] text-muted">{stat.label}</p>
            </div>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-[18px]">
              {specRows.map((r, i) => (
                <div key={i}>
                  <dt className="text-[13px] text-muted">{r.label}</dt>
                  <dd className="mt-[2px] text-[15px]">{r.value}</dd>
                </div>
              ))}
            </dl>
            <div className="font-mono text-[12px] text-muted">Stat · SpecRow</div>
          </div>
        </div>

        <H3>Удирдлага</H3>
        <div className="flex flex-wrap items-center gap-8 rounded-lg bg-ink p-8">
          <div className="flex">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="group flex h-11 w-[18px] items-center justify-center">
                <span className={cx("h-2 w-2 rounded-full transition-colors", i === 0 ? "bg-white" : "bg-white/45 group-hover:bg-white/80")} />
              </span>
            ))}
          </div>
          <div className="flex gap-3">
            {["‹", "›"].map((c) => (
              <span key={c} className="flex h-10 w-10 items-center justify-center rounded-full bg-soft text-[18px] hover:bg-soft-hover">
                {c}
              </span>
            ))}
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-[13px] text-white opacity-80 backdrop-blur-[4px] transition-opacity duration-200 ease-[ease] hover:opacity-100">
            ❚❚
          </span>
          <span className="inline-flex h-10 items-center gap-2 rounded-full bg-[rgba(23,26,32,0.8)] px-4 text-[14px] font-medium text-white shadow-[0_4px_16px_rgba(0,0,0,0.2)] ring-1 ring-white/20">
            ☰ Цэс
          </span>
          <span className="inline-flex h-10 items-center gap-2 rounded-full bg-[rgba(23,26,32,0.8)] px-4 text-[14px] font-medium text-white shadow-[0_4px_16px_rgba(0,0,0,0.2)] ring-1 ring-white/20">
            <span
              aria-hidden="true"
              className="inline-block size-[14px] animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:[animation-duration:2.4s]"
            />
            Ачаалж байна…
          </span>
        </div>
        <ul className="mt-6">
          <Row name="Navbar.tsx" note="Дээд баннер: ink дэвсгэр, 14px, урамшууллын бичвэр + TextLink." />
          <Row name="HomeButton.tsx" note="Баруун доод буланд тогтмол. Нүүр хуудас ба таван загварын сайт руу шилжих цэс. Таван репод ижилхэн." />
          <Row
            name="Ачаалж буй төлөв"
            note="Цэсээр өөр сайт руу шилжихэд дарсан мөр болон “Цэс” товч “◠ Ачаалж байна…” болно (aria-busy, role=status). Буцах товчоор эргэж ирэхэд арилна; Ctrl/⌘/дунд товч үед үүсэхгүй."
          />
          <Row name="Footer.tsx" note="Төвд 12px muted холбоосын мөр + 900px өргөнтэй хуулийн тайлбар." />
        </ul>
      </section>

      {/* 11 */}
      <section id="sections" className="scroll-mt-24">
        <Head id="sections">Хэсгүүд (sections)</Head>
        <P>
          Нүүр хуудасны хэсгүүд бодит компонентоос шууд рендерлэгдэнэ. Загварын хэсгүүд <Code>data/models.tsx</Code>-ийн{" "}
          <Code>kind</Code> төрөл бүрийн эхний жишээ.
        </P>
        <div className="mt-10">
          <Frame file="HeroCarousel.tsx" desc="Бүтэн дэлгэцийн слайд, 6 секунд тутамд crossfade.">
            <div className="[&>header]:h-[min(calc(100vh-40px),760px)]">
              <HeroCarousel />
            </div>
          </Frame>
          <Frame file="MeetCarousel.tsx" desc="Scroll-snap картын мөр, ‹ › сумтай.">
            <div className="pb-10">
              <MeetCarousel />
            </div>
          </Frame>
          <Frame file="ModelExplorer.tsx" desc="Загвар сонгох таб; доорх бүх контент солигдоно.">
            <ModelExplorer
              initial={DEFAULT_SLUG}
              models={models.map((m) => ({
                slug: m.slug,
                name: m.name,
                sub: m.sub,
                tabLabel: m.tabLabel,
                tabSub: m.tabSub,
                exploreImg: m.exploreImg,
                stats: m.stats,
                panel: null,
              }))}
            />
          </Frame>
          {firstOfEachKind().map(({ s, slug }) => (
            <Frame key={s.kind} file={`Sections.tsx · kind: "${s.kind}"`} desc={KIND_DESC[s.kind]}>
              <SectionView s={s} model={getModel(slug)!} />
            </Frame>
          ))}
        </div>
      </section>

      {/* 12 */}
      <section id="motion" className="scroll-mt-24">
        <Head id="motion">Хөдөлгөөн</Head>
        <P>
          Сайт дээр ажиллаж буй хөдөлгөөн бүрийг хэв маягийн нэрээр бүртгэв. Chip дээр очиход тайлбар гарна; нэг мөрөөс
          хэд хэдийг сонговол аль нэгд нь, өөр мөрүүдээс сонговол бүгдэд нь таарсныг харуулна. Анхаар:{" "}
          <Code>prefers-reduced-motion</Code> төсөлд одоогоор шалгагддаггүй.
        </P>
        <div className="mt-8">
          <MotionLab />
        </div>

        <H3>Easing</H3>
        <ul>
          <Row name="ease" value="cubic-bezier(.25, .1, .25, 1)" note="Button, Hero Crossfade, Explorer Fade, Video Toggle" />
          <Row name="Tailwind default" value="cubic-bezier(.4, 0, .2, 1)" note="transition-colors (hero цэг)" />
          <Row name="smooth scroll" value="хөтчийн" note="Anchor scroll, карусель scrollBy" />
        </ul>

        <H3>Duration</H3>
        <ul>
          {[
            ["150ms", "Hero цэгийн өнгө; Explorer-ийн зураг солих хугацаа"],
            ["200ms", "Video Toggle Hover"],
            ["250ms", "Button Hover"],
            ["400ms", "Explorer Image Fade"],
            ["900ms", "Hero Crossfade"],
            ["6000ms", "Hero слайдын интервал"],
          ].map(([d, use]) => (
            <Row key={d} name={d} note={use}>
              <span className="block h-2 rounded-full bg-ink" style={{ width: Math.min(parseInt(d) / 10, 240) }} />
            </Row>
          ))}
        </ul>

        <H3>Тоглуулж үзэх</H3>
        <MotionPlayground />
      </section>

      {/* Сайт руу орох гарц */}
      <section aria-label="Сайт руу орох" className="mt-[clamp(80px,9vw,140px)] rounded-xl bg-ink p-[clamp(24px,4vw,48px)] text-white">
        <p className="text-[12px] tracking-[1px] text-muted-dark uppercase">Сайт руу орох</p>
        <Link
          href="/"
          className="group mt-3 inline-flex items-baseline gap-3 text-[clamp(28px,3.2vw,40px)] font-medium tracking-[-0.3px]"
        >
          Model Y — нүүр
          <span aria-hidden="true" className="transition-transform duration-[250ms] ease-[ease] group-hover:translate-x-1">
            →
          </span>
        </Link>
        <ul className="mt-8 grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3">
          {models.map((m) => (
            <li key={m.slug}>
              <Link
                href={`/products/${m.slug}`}
                className="flex items-center justify-between rounded-lg border border-line-dark px-4 py-3 text-[14px] transition-colors hover:bg-white/10"
              >
                <span>
                  {m.name}
                  <small className="block font-mono text-[11px] text-muted-dark">/products/{m.slug}</small>
                </span>
                <span aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </Shell>
  );
}

/* ---------- өнгөний хэсгүүд ---------- */

const DOT: Record<string, string> = {
  white: "bg-white",
  ink: "bg-ink",
  muted: "bg-muted",
  "muted-dark": "bg-muted-dark",
  line: "bg-line",
  "line-dark": "bg-line-dark",
  brand: "bg-brand",
};

function Dot({ k }: { k: string }) {
  return <span className={cx("mr-2 inline-block h-5 w-5 rounded-full align-middle ring-1 ring-black/10", DOT[k])} />;
}

function SwatchGrid({ tokens, unused, tint }: { tokens: ReturnType<typeof readTokens>["colors"]; unused: Set<string>; tint?: boolean }) {
  return (
    <div className={cx("grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-x-4 gap-y-6 rounded-xl border border-line p-6", tint && "bg-soft")}>
      {tokens.map((c) => (
        <div key={c.name}>
          <div className="h-16 rounded-[6px] ring-1 ring-black/10 ring-inset" style={{ background: c.value }} />
          <div className="mt-3 font-mono text-[11px] break-all">{c.name}</div>
          <div className="font-mono text-[12px] text-muted">
            {c.value}
            {c.contrast !== null && ` · ${c.contrast}:1`}
          </div>
          <div className="mt-1 text-[12px] text-muted">
            {c.note}
            {unused.has(c.name) && <span className="block text-[11px]">Одоогоор ашиглагдаагүй</span>}
          </div>
        </div>
      ))}
    </div>
  );
}
