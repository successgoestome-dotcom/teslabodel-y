"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";

/**
 * Нэгдсэн нүүр хуудас (tesla-home) руу шилжих цэс — баруун доод буланд байнга харагдана.
 * Дарахад "Нүүр хуудас" болон таван загварын сайт руу шилжих холбоосууд нээгдэнэ.
 *
 * Нүүр хуудасны хаягийг хэрхэн мэддэг вэ:
 *  - "?from=home" — нүүр хуудаснаас орж ирсэн: document.referrer-ийн origin-ийг хадгална.
 *  - "?home=<url>" — өөр загварын сайтаас энэ цэсээр орж ирсэн: тэр хаягийг хадгална.
 * Хадгалсны дараа параметрийг URL-аас арилгана. Шууд орж ирсэн үед NEXT_PUBLIC_HOME_URL,
 * тэр байхгүй бол интернэт дээр tesla-home-flame.vercel.app, компьютер дээр localhost:3000 руу заана.
 *
 * Энэ файл таван сайтад ижилхэн байгаа. Өөрчлөх бол бүгдэд нь өөрчилнө үү.
 */
const KEY = "tesla-home-url";

// `npm run dev` үед (компьютер дээр) Vercel биш, компьютер дээрх сайтууд руу (local порт) шилжинэ.
const DEV = process.env.NODE_ENV === "development";
const FALLBACK = process.env.NEXT_PUBLIC_HOME_URL || (DEV ? "http://localhost:3000/" : "https://tesla-home-flame.vercel.app/");
const SITES = [
  { name: "Model Y", url: "https://teslabodel-y.vercel.app/", local: "http://localhost:3001/" },
  { name: "Model 3", url: "https://teslamodel-3.vercel.app/", local: "http://localhost:3002/" },
  { name: "Cybertruck", url: "https://tesla-cybertruck-ten.vercel.app/", local: "http://localhost:3004/" },
  { name: "Roadster", url: "https://tesla-roadster-a2rz.vercel.app/", local: "http://localhost:3003/" },
  { name: "Robotaxi", url: "https://tesla-robataxi.vercel.app/", local: "http://localhost:3005/" },
].map((s) => ({ name: s.name, url: DEV ? s.local : s.url }));

const FONT = '"Gotham SSm","Helvetica Neue",Helvetica,Arial,system-ui,sans-serif';

/** Зөвхөн http(s) хаягийг хүлээн авна (javascript: гэх мэтийг хориглоно). */
function safeUrl(raw: string | null): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw);
    return u.protocol === "http:" || u.protocol === "https:" ? u.origin + "/" : null;
  } catch {
    return null;
  }
}

export function HomeButton() {
  const [home, setHome] = useState(FALLBACK);
  const [here, setHere] = useState("");
  const [open, setOpen] = useState(false);
  /** Дарсан холбоосын href — өөр сайт ачаалагдаж байх хооронд "Ачаалж байна…" харуулна. */
  const [loading, setLoading] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);

  // Хөтчийн "Буцах" товчоор (bfcache-ээс) эргэж ирэхэд ачааллын төлөвийг арилгана
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) setLoading(null);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  /** Энгийн дарах үед л ачааллын төлөв; Ctrl/⌘/Shift/дунд товч (шинэ таб) бол хуудас хэвээр үлдэнэ. */
  const onNavigate = (href: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    setLoading(href);
  };

  useEffect(() => {
    const url = new URL(window.location.href);
    const params = url.searchParams;
    let found: string | null = null;
    if (params.get("from") === "home") {
      const ref = safeUrl(document.referrer);
      if (ref && new URL(ref).origin !== window.location.origin) found = ref;
    }
    found = safeUrl(params.get("home")) ?? found;
    if (found) sessionStorage.setItem(KEY, found);
    if (params.has("from") || params.has("home")) {
      params.delete("from");
      params.delete("home");
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
    const saved = safeUrl(sessionStorage.getItem(KEY));
    if (saved) setHome(saved);
    setHere(window.location.origin);
  }, []);

  // Гадна дарах эсвэл Esc дарахад хаана
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const siteHref = (u: string) => {
    const x = new URL(u);
    x.searchParams.set("home", home);
    return x.toString();
  };

  return (
    <div ref={root} style={{ position: "fixed", right: 16, bottom: 16, zIndex: 2147483000, font: `500 14px/1 ${FONT}` }}>
      {open && (
        <nav
          id="tesla-home-menu"
          aria-label="Сайтын цэс"
          style={{
            position: "absolute",
            right: 0,
            bottom: 52,
            width: 220,
            padding: 8,
            borderRadius: 12,
            background: "rgba(23,26,32,0.96)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            boxShadow: "0 8px 32px rgba(0,0,0,0.35)",
            color: "#fff",
          }}
        >
          <a href={home} onClick={onNavigate(home)} aria-busy={loading === home} style={item(true)} className="tesla-home-item">
            <span aria-hidden="true">←</span> Нүүр хуудас
            {loading === home && <Loading />}
          </a>
          <div style={{ height: 1, margin: "6px 8px", background: "rgba(255,255,255,0.15)" }} />
          <div style={{ padding: "6px 12px 4px", fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: "rgba(255,255,255,0.5)" }}>
            Загварууд
          </div>
          {SITES.map((s) => {
            const current = here !== "" && new URL(s.url).origin === here;
            const href = current ? "/" : siteHref(s.url);
            return (
              <a
                key={s.url}
                href={href}
                onClick={current ? undefined : onNavigate(href)}
                aria-current={current ? "page" : undefined}
                aria-busy={loading === href}
                style={item(current)}
                className="tesla-home-item"
              >
                {s.name}
                {current && <span style={{ marginLeft: "auto", fontSize: 12, fontWeight: 400, color: "rgba(255,255,255,0.55)" }}>энд байна</span>}
                {loading === href && <Loading />}
              </a>
            );
          })}
        </nav>
      )}

      <button
        type="button"
        aria-expanded={open}
        aria-controls="tesla-home-menu"
        onClick={() => setOpen((v) => !v)}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          height: 40,
          padding: "0 16px",
          border: 0,
          borderRadius: 999,
          background: open ? "rgba(23,26,32,0.95)" : "rgba(23,26,32,0.8)",
          color: "#fff",
          font: "inherit",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
          boxShadow: "0 4px 16px rgba(0,0,0,0.2)",
          cursor: "pointer",
        }}
      >
        {loading ? (
          <>
            <Spinner />
            Ачаалж байна…
          </>
        ) : (
          <>
            <span aria-hidden="true" style={{ fontSize: 16 }}>{open ? "✕" : "☰"}</span>
            Цэс
          </>
        )}
      </button>

      <style>{`.tesla-home-item:hover,.tesla-home-item:focus-visible{background:rgba(255,255,255,0.1)!important}
@keyframes tesla-home-spin{to{transform:rotate(360deg)}}
.tesla-home-spinner{animation:tesla-home-spin .8s linear infinite}
@media (prefers-reduced-motion:reduce){.tesla-home-spinner{animation-duration:2.4s}}`}</style>
    </div>
  );
}

/** 14px эргэлддэг цагираг (өнгийг эцгээс авна). */
function Spinner() {
  return (
    <span
      aria-hidden="true"
      className="tesla-home-spinner"
      style={{
        display: "inline-block",
        width: 14,
        height: 14,
        flex: "none",
        borderRadius: 999,
        border: "2px solid currentColor",
        borderRightColor: "transparent",
      }}
    />
  );
}

/** Цэсний мөрийн баруун талд: эргэлддэг цагираг + "Ачаалж байна…". */
function Loading() {
  return (
    <span role="status" style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 400, color: "rgba(255,255,255,0.7)" }}>
      <Spinner />
      Ачаалж байна…
    </span>
  );
}

function item(strong: boolean): CSSProperties {
  return {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "10px 12px",
    borderRadius: 8,
    color: "#fff",
    textDecoration: "none",
    fontWeight: strong ? 600 : 400,
  };
}
