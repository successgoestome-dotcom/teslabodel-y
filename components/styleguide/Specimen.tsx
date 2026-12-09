"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Хүүхэд элементийн бодит (computed) үсгийн тохиргоог хөтчөөс уншиж харуулна:
 * "Helvetica Neue 500 · 40px/60px · -0.3px". Дэлгэцийн өргөн өөрчлөгдөхөд (clamp) шинэчлэгдэнэ.
 */
export function Specimen({ children, label }: { children: ReactNode; label: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [info, setInfo] = useState("");

  useEffect(() => {
    const el = ref.current?.firstElementChild as HTMLElement | null;
    if (!el) return;
    const read = () => {
      const s = getComputedStyle(el);
      const family = s.fontFamily.split(",")[0].replace(/["']/g, "");
      const ls = s.letterSpacing === "normal" ? "0" : s.letterSpacing;
      setInfo(`${family} ${s.fontWeight} · ${s.fontSize}/${s.lineHeight} · ${ls}`);
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_260px] items-end gap-6 border-t border-line py-6 max-[900px]:grid-cols-1 max-[900px]:gap-2">
      <div ref={ref}>{children}</div>
      <div className="text-[12px] text-muted">
        <div className="font-mono text-ink">{label}</div>
        <div className="mt-1 font-mono">— {info || "…"}</div>
      </div>
    </div>
  );
}
