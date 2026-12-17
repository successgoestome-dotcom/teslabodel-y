"use client";

import type { HTMLAttributes, PointerEvent } from "react";
import { cx } from "@/lib/cx";

/** Хамгийн их хазайлт (градус). Tesla-гийн minimal хэв маягт тааруулж үл ялиг байлгана. */
const MAX_DEG = 4;

/**
 * Хулганы байрлалаар үл ялиг 3D хазайдаг карт.
 * Мэдрэгчтэй дэлгэц болон "prefers-reduced-motion" үед хөдлөхгүй.
 */
export function TiltCard({ className, style, ...props }: HTMLAttributes<HTMLDivElement>) {
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    // -0.5 … 0.5: картын төвөөс хэр хол байгаа
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transition = "transform 120ms ease-out";
    el.style.transform = `perspective(800px) rotateX(${(-py * 2 * MAX_DEG).toFixed(2)}deg) rotateY(${(px * 2 * MAX_DEG).toFixed(2)}deg)`;
  };

  const reset = (e: PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    el.style.transition = "transform 500ms ease-out";
    el.style.transform = "";
  };

  return (
    <div
      onPointerMove={move}
      onPointerLeave={reset}
      className={cx("will-change-transform", className)}
      style={style}
      {...props}
    />
  );
}
