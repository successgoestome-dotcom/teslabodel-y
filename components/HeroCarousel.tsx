"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { heroSlides } from "@/data/site";
import { IMG, cx } from "@/lib/cx";
import { MagneticButton } from "./MagneticButton";
import { RevealText } from "./RevealText";
import { TextLink } from "./TextLink";
import { heroCopy, heroCtas, heroTitle } from "./ui";

export function HeroCarousel() {
  const [cur, setCur] = useState(0);
  // Эхний зураг ачаалагдтал слайд солихгүй: удаан интернэттэй үед эхний слайд
  // харагдахаас өмнө дараагийнх руу шилжчихгүй байх
  const [ready, setReady] = useState(false);
  const firstImg = useRef<HTMLImageElement>(null);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);

  const restart = useCallback(() => {
    clearInterval(timer.current);
    timer.current = setInterval(() => setCur((c) => (c + 1) % heroSlides.length), 6000);
  }, []);

  // Hydration-оос өмнө ачаалагдсан (cache) зурагт onLoad дуудагдахгүй тул шууд шалгана
  useEffect(() => {
    if (firstImg.current?.complete) setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    restart();
    return () => clearInterval(timer.current);
  }, [ready, restart]);

  // Товч дарахад 3 сек loading харуулна (одоохондоо линк байхгүй). Энэ хооронд слайд
  // солигдвол товч нь харагдахаа болих тул автомат солилтыг түр зогсооно.
  const [loading, setLoading] = useState<string | null>(null);
  const loadTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(loadTimer.current), []);

  const press = (key: string) => {
    if (loading) return;
    setLoading(key);
    clearInterval(timer.current);
    loadTimer.current = setTimeout(() => {
      setLoading(null);
      restart();
    }, 3000);
  };

  return (
    <header className="relative h-[calc(100vh-40px)] min-h-[560px] overflow-hidden bg-black">
      {heroSlides.map((s, i) => (
        <div
          key={s.title}
          className={cx(
            "absolute inset-0 transition-opacity duration-[900ms] ease-[ease]",
            i === cur ? "z-[1] opacity-100" : "opacity-0",
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={i === 0 ? firstImg : undefined}
            className="h-full w-full object-cover"
            src={IMG(s.img)}
            alt={s.title}
            fetchPriority={i === 0 ? "high" : "low"}
            onLoad={i === 0 ? () => setReady(true) : undefined}
            onError={i === 0 ? () => setReady(true) : undefined}
          />
          <div className={cx(heroCopy, "bottom-[12%]")}>
            <h1 className={heroTitle}>
              <RevealText text={s.title} play={i === cur} />
            </h1>
            <p className="mt-[6px] text-[15px]">{s.captionIsLink ? <TextLink>{s.caption}</TextLink> : s.caption}</p>
            <div className={heroCtas}>
              <MagneticButton variant="primary" loading={loading === `${i}-order`} onClick={() => press(`${i}-order`)}>
                Одоо захиалах
              </MagneticButton>
              <MagneticButton variant="light" loading={loading === `${i}-compare`} onClick={() => press(`${i}-compare`)}>
                Загваруудыг харьцуулах
              </MagneticButton>
            </div>
          </div>
        </div>
      ))}
      {/* Цэг нь 8px харагдах ч дарагдах талбай нь 18×44px (хуруугаар дарахад хангалттай).
          Товчнууд хоорондоо зайгүй, 18px өргөн тул цэгүүдийн хоорондох зай өмнөх шигээ 10px. */}
      <div className="absolute bottom-[calc(4%-18px)] left-1/2 z-[3] flex -translate-x-1/2">
        {heroSlides.map((s, i) => (
          <button
            key={s.title}
            type="button"
            aria-label={`Слайд ${i + 1}`}
            aria-current={i === cur}
            onClick={() => {
              setCur(i);
              restart();
            }}
            className="group flex h-11 w-[18px] items-center justify-center"
          >
            <span
              className={cx(
                "h-2 w-2 rounded-full transition-colors",
                i === cur ? "bg-white" : "bg-white/45 group-hover:bg-white/80",
              )}
            />
          </button>
        ))}
      </div>
    </header>
  );
}
