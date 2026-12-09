"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { cx } from "@/lib/cx";

export type NavItem = { id: string; n: string; label: string };
type Surface = "light" | "dark";

/**
 * Styleguide-ийн хүрээ: дээд header (Цайвар / Бараан сэлгэгч), зүүн талын дугаартай цэс.
 * Сэлгэгч нь `data-surface`-ийг солих ба 10-р хэсгийн компонентуудын дэвсгэр түүнийг дагана.
 */
export function Shell({ nav, children }: { nav: NavItem[]; children: ReactNode }) {
  const [surface, setSurface] = useState<Surface>("light");
  const [active, setActive] = useState(nav[0]?.id);

  // Scroll-spy: дэлгэцийн дээд хэсэгт орсон хэсгийг цэсэнд идэвхжүүлнэ
  useEffect(() => {
    const els = nav.map((n) => document.getElementById(n.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-80px 0px -65% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [nav]);

  return (
    <div data-surface={surface} className="min-h-screen bg-white">
      <header className="sticky top-0 z-20 border-b border-line bg-white/90 backdrop-blur-[8px]">
        <div className="flex h-[72px] items-center justify-between px-[clamp(16px,5vw,92px)] max-[900px]:h-14">
          <a href="#top" className="flex items-center gap-4">
            <span className="text-[22px] leading-none font-medium tracking-[-0.5px]">Model Y</span>
            <span className="leading-[1.25]">
              <small className="block text-[11px] tracking-[1px] text-muted uppercase">Design system</small>
              <b className="text-[15px] font-medium">Styleguide</b>
            </span>
          </a>
          <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-brand px-4 text-[14px] font-medium text-white transition-colors hover:bg-brand-hover max-[600px]:px-3"
          >
            Сайт руу <span aria-hidden="true">→</span>
          </Link>
          <div role="group" aria-label="Компонентын дэвсгэр" className="inline-flex rounded-full border border-line p-1">
            {(
              [
                ["light", "Цайвар"],
                ["dark", "Бараан"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                aria-pressed={surface === k}
                onClick={() => setSurface(k)}
                className={cx(
                  "rounded-full px-4 py-[6px] text-[14px] transition-colors",
                  surface === k ? "bg-ink text-white" : "text-ink hover:bg-soft",
                )}
              >
                {label}
              </button>
            ))}
          </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-[220px_minmax(0,1fr)] gap-x-[clamp(24px,4vw,64px)] px-[clamp(16px,5vw,92px)] max-[1000px]:grid-cols-1">
        <nav aria-label="Агуулга" className="max-[1000px]:hidden">
          <ol className="sticky top-[120px] grid gap-[10px] pt-[120px]">
            {nav.map((n) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  className={cx(
                    "flex items-baseline gap-3 text-[14px] transition-colors hover:text-ink",
                    active === n.id ? "text-ink" : "text-muted",
                  )}
                >
                  <span className="w-4 font-mono text-[10px]">{n.n}</span>
                  <span className={cx(active === n.id && "font-medium")}>{n.label}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <main id="top" className="min-w-0 pb-40">
          {children}
        </main>
      </div>
    </div>
  );
}
