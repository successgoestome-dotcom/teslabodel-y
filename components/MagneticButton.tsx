"use client";

import type { ComponentProps, PointerEvent } from "react";
import { Button } from "./Button";

/**
 * Хулгана ойртоход курсор руу бага зэрэг "татагддаг" товч.
 * Гадна талын span (хөдлөхгүй) хулганыг хэмжиж, дотор талын товчийг л хөдөлгөнө:
 * ингэснээр товч хөдлөх тусам хэмжилт өөрчлөгдөж чичрэхгүй.
 * Мэдрэгчтэй дэлгэц болон "prefers-reduced-motion" үед ажиллахгүй.
 */
const MAX = 4;

export function MagneticButton({
  strength = 0.1,
  style,
  ...props
}: ComponentProps<typeof Button> & { strength?: number }) {
  const move = (e: PointerEvent<HTMLSpanElement>) => {
    if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const btn = e.currentTarget.firstElementChild as HTMLElement | null;
    if (!btn) return;
    const r = e.currentTarget.getBoundingClientRect();
    // Tesla-гийн minimal хэв маягт тааруулж хамгийн ихдээ MAX px л хөдөлнө
    const clamp = (v: number) => Math.max(-MAX, Math.min(MAX, v));
    const x = clamp((e.clientX - (r.left + r.width / 2)) * strength);
    const y = clamp((e.clientY - (r.top + r.height / 2)) * strength);
    btn.style.transform = `translate(${x}px, ${y}px)`;
  };

  const reset = (e: PointerEvent<HTMLSpanElement>) => {
    const btn = e.currentTarget.firstElementChild as HTMLElement | null;
    if (btn) btn.style.transform = "";
  };

  return (
    <span className="inline-flex"onPointerMove={move} onPointerLeave={reset}>
      <Button
        {...props}
        style={{
          // Button-ий background/box-shadow transition-ийг хадгалаад transform нэмнэ
          transition:
            "background 250ms ease, box-shadow 250ms ease, transform 400ms ease-out",
          willChange: "transform",
          ...style,
        }}
      />
    </span>
  );
}
