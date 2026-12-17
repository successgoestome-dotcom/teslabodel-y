"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";

/** Мөр хоорондын саатал (ms). */
const LINE_STAGGER = 90;
/** Слайд гарах үед текст алга болохоос өмнө crossfade (900ms) дуусахыг хүлээнэ. */
const HIDE_DELAY = 900;

/**
 * fantasy.co маягийн text reveal: үг бүр нүдэнд үл үзэгдэх маскын доороос дээш гулсаж,
 * мөр мөрөөрөө дараалан гарч ирнэ. Мөрийг үгсийн бодит байрлалаар (offsetTop) тодорхойлох тул
 * дэлгэцийн өргөн ямар ч байсан мөр бүр нэг дор хөдөлнө.
 *
 * - `play` өгөөгүй бол: дэлгэцэд орж ирэхэд нэг удаа тоглоно (scroll reveal).
 * - `play` өгсөн бол (hero слайд г.м.): true болох бүрд дахин тоглоно.
 * - "prefers-reduced-motion" үед шууд харагдана.
 */
export function RevealText({ text, play }: { text: string; play?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [inView, setInView] = useState(false);
  const [shown, setShown] = useState(false);
  const active = play ?? inView;

  // Scroll reveal: дэлгэцэд 20% орж ирэхэд нэг удаа
  useEffect(() => {
    if (play !== undefined) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [play]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!active) {
      const t = setTimeout(() => setShown(false), HIDE_DELAY);
      return () => clearTimeout(t);
    }
    // Тоглохын яг өмнө мөрүүдийг хэмжиж, мөр бүрт саатал онооно
    // (далд табд байсан текст ч харагдах болсон үедээ зөв хэмжигдэнэ)
    const words = el.querySelectorAll<HTMLElement>("[data-w]");
    let line = -1;
    let top = Number.NaN;
    words.forEach((w) => {
      const mask = w.parentElement!;
      if (mask.offsetTop !== top) {
        top = mask.offsetTop;
        line++;
      }
      w.style.transitionDelay = `${line * LINE_STAGGER}ms`;
    });
    // Анхны (нуугдсан) байрлал зурагдсаны дараа ангийг солих — эс бөгөөс transition алгасагдана
    const raf = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(raf);
  }, [active]);

  const words = text.split(" ");
  return (
    <span ref={ref}>
      {/* Screen reader бүтэн өгүүлбэрийг нэг дор уншина; хуваасан үгс нь зөвхөн дүрслэлд */}
      <span className="sr-only">{text}</span>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true">
          {/* pb/-mb: маск "у, g" зэрэг доошоо унжсан үсгийн сүүлийг тайрахгүй байх зай */}
          <span className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
            <span
              data-w=""
              className={cx(
                "inline-block will-change-transform motion-reduce:translate-y-0 motion-reduce:transition-none",
                shown
                  ? "translate-y-0 transition-transform duration-[1000ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
                  : "translate-y-[110%]",
              )}
            >
              {w}
            </span>
          </span>
          {i < words.length - 1 && " "}
        </span>
      ))}
    </span>
  );
}
