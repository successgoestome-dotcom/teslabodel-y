"use client";

import { useEffect, useRef, useState } from "react";
import { IMG, VID } from "@/lib/cx";

type Size = "Desktop" | "Tablet" | "Mobile";

/** "q_auto/Model-Y-X-Desktop-NA.mp4" → тухайн хэмжээний хувилбар. */
const variant = (path: string, size: Size) => path.replace("-Desktop", `-${size}`);
/** Видео бүр CDN дээр "<нэр>-Poster.jpg" гэсэн эхний кадрын зурагтай. */
const posterOf = (path: string, size: Size) =>
  variant(path, size).split("/").pop()!.replace(/\.mp4$/, "-Poster.jpg");

const MOBILE = "(max-width: 599px)";
const TABLET = "(max-width: 1024px) and (orientation: portrait)";

/**
 * Дэлгэц дээр харагдах үед л дуугүй, давтагдан тоглодог видео + зогсоох/тоглуулах товч.
 * Server дээр Desktop хувилбараар рендерлэгдэж, browser дээр дэлгэцэнд тохирох хувилбар руу шилжинэ.
 */
export function Video({ src, tablet }: { src: string; tablet?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const visible = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [size, setSize] = useState<Size>("Desktop");

  // Дэлгэцийн хэмжээнд тохирох хувилбарыг сонгох
  useEffect(() => {
    const mqMobile = window.matchMedia(MOBILE);
    const mqTablet = window.matchMedia(TABLET);
    const pick = () => setSize(mqMobile.matches ? "Mobile" : tablet && mqTablet.matches ? "Tablet" : "Desktop");
    pick();
    mqMobile.addEventListener("change", pick);
    mqTablet.addEventListener("change", pick);
    return () => {
      mqMobile.removeEventListener("change", pick);
      mqTablet.removeEventListener("change", pick);
    };
  }, [tablet]);

  // Харагдах үед тоглуулах, харагдахгүй болоход зогсоох
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(
      ([e]) => {
        visible.current = e.isIntersecting;
        if (e.isIntersecting && !userPaused.current) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  // Хувилбар солигдоход (src өөрчлөгдөхөд) харагдаж байгаа бол дахин тоглуулах
  useEffect(() => {
    const v = ref.current;
    if (v && visible.current && !userPaused.current) v.play().catch(() => {});
  }, [size]);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      userPaused.current = false;
      v.play().catch(() => {});
    } else {
      userPaused.current = true;
      v.pause();
    }
  };

  return (
    <>
      <video
        ref={ref}
        className="h-full w-full object-cover"
        src={VID(variant(src, size))}
        poster={IMG(posterOf(src, size))}
        muted
        loop
        playsInline
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        aria-label="Видеог зогсоох/тоглуулах"
        onClick={toggle}
        className="absolute right-[14px] bottom-[14px] flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-[13px] text-white opacity-80 backdrop-blur-[4px] transition-opacity duration-200 ease-[ease] hover:opacity-100"
      >
        {playing ? "❚❚" : "▶"}
      </button>
    </>
  );
}
