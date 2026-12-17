"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { Stat } from "@/data/types";
import { IMG, cx } from "@/lib/cx";
import { RevealText } from "./RevealText";
import { bigTitle, section } from "./ui";

export type ExplorerModel = {
  slug: string;
  name: string;
  sub?: string;
  tabLabel: string;
  tabSub?: string;
  exploreImg: string;
  stats: Stat[];
  panel: ReactNode;
};

/**
 * "Model Y-г судлах" табууд. Таб солиход доорх бүх контент тухайн загварынх болно.
 * URL өөрчлөгдөхгүй — хуудаснаас үсрэхгүй.
 */
export function ModelExplorer({ models, initial }: { models: ExplorerModel[]; initial: string }) {
  const [active, setActive] = useState(initial);
  const [shownImg, setShownImg] = useState(() => models.find((m) => m.slug === initial)!.exploreImg);
  const [fading, setFading] = useState(false);
  const fadeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const m = models.find((x) => x.slug === active)!;

  useEffect(() => () => clearTimeout(fadeTimer.current), []);

  // Идэвхтэй табын байрлал/хэмжээг хэмжинэ. Табууд мөр шилжих (flex-wrap) эсвэл дэлгэцийн
  // хэмжээ өөрчлөгдөх үед ResizeObserver дахин хэмжинэ. Анх удаа анимацгүй байрлана.
  const listRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ x: number; y: number; w: number; h: number; animate: boolean } | null>(null);
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const update = () => {
      const b = list.querySelector<HTMLElement>('button[aria-pressed="true"]');
      if (!b) return;
      setPill((p) => ({ x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight, animate: p !== null }));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(list);
    return () => ro.disconnect();
  }, [active]);

  const select = (slug: string) => {
    if (slug === active) return;
    setActive(slug);
    setFading(true);
    clearTimeout(fadeTimer.current);
    fadeTimer.current = setTimeout(() => {
      setShownImg(models.find((x) => x.slug === slug)!.exploreImg);
      setFading(false);
    }, 150);
  };

  return (
    <>
      <section className={cx(section, "bg-soft")}>
        <div className="wrap text-center">
          <h2 className={bigTitle}>
            <RevealText text="Model Y-г судлах" />
          </h2>
          <div ref={listRef} className="relative mt-7 inline-flex flex-wrap justify-center gap-1 rounded-lg bg-white p-1">
            {/* Morphing tab: идэвхтэй табын хар дэвсгэр нэг элемент бөгөөд шинэ таб руу
                гулсаж, өргөн/өндрөө тааруулан хувирна. Хэмжээ авахаас өмнө (SSR) товч өөрөө харлана. */}
            {pill && (
              <span
                aria-hidden="true"
                className={cx(
                  "absolute top-0 left-0 rounded-[6px] bg-ink motion-reduce:transition-none",
                  pill.animate &&
                    "transition-[transform,width,height] duration-[400ms] ease-[cubic-bezier(0.4,0,0.2,1)]",
                )}
                style={{ transform: `translate(${pill.x}px, ${pill.y}px)`, width: pill.w, height: pill.h }}
              />
            )}
            {models.map((t) => (
              <button
                key={t.slug}
                type="button"
                aria-pressed={t.slug === active}
                onClick={() => select(t.slug)}
                className={cx(
                  "relative rounded-[6px] px-5 py-[10px] text-[14px] leading-[1.2] font-medium transition-colors duration-[400ms]",
                  t.slug === active ? "text-white" : "text-muted hover:text-ink",
                  t.slug === active && !pill && "bg-ink",
                )}
              >
                {t.tabLabel}
                {t.tabSub && <small className="block text-[11px] font-normal">{t.tabSub}</small>}
              </button>
            ))}
          </div>
          <div className="mx-auto mt-10 aspect-[16/7] w-full overflow-hidden rounded-lg bg-placeholder">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className={cx("h-full w-full object-cover transition-opacity duration-[400ms] ease-[ease]", fading && "opacity-0")}
              src={IMG(shownImg)}
              alt="Model Y"
            />
          </div>
          <h3 className="mt-8 text-[24px] font-medium">
            {m.name}
            {m.sub && <small className="block text-[14px] font-normal text-muted">{m.sub}</small>}
          </h3>
          <div className="mt-7 flex flex-wrap justify-center gap-[clamp(24px,6vw,96px)]">
            {m.stats.map((s, i) => (
              <div key={i}>
                <b className="text-[40px] font-medium">{s.value}</b>
                <i className="ml-1 text-[18px] not-italic">{s.unit}</i>
                <p className="text-[14px] text-muted">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {models.map((x) => (
        <div key={x.slug} className={x.slug === active ? "block" : "hidden"}>
          {x.panel}
        </div>
      ))}
    </>
  );
}
