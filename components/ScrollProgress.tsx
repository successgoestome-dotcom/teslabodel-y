"use client";

import { useEffect, useRef } from "react";

/**
 * Хуудасны дээд талд байрлах нимгэн scroll progress зураас (0% → 100%).
 * Re-render хийхгүй: scroll бүрт requestAnimationFrame-ээр transform-ийг шууд өөрчилнө.
 * Хуудас бараг scroll хийгдэхгүй (богино) бол харагдахгүй.
 */
export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = bar.current;
      if (!el) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      el.style.transform = `scaleX(${p})`;
      el.style.opacity = max > 0 ? "1" : "0";
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    // Табаар контент солигдох, зураг ачаалагдахад хуудасны өндөр өөрчлөгдөнө
    const ro = new ResizeObserver(onScroll);
    ro.observe(document.body);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      ro.disconnect();
    };
  }, []);

  return (
    <div
      ref={bar}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[2147482000] h-[3px] origin-left bg-brand"
      // Tailwind-ийн scale-x-0 нь `scale` property ашигладаг тул transform-той үржигдэж үргэлж 0 болно
      style={{ transform: "scaleX(0)" }}
    />
  );
}
