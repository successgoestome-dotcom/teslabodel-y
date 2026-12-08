"use client";

import { useRef } from "react";
import { meetCards } from "@/data/site";
import { IMG } from "@/lib/cx";

export function MeetCarousel() {
  const track = useRef<HTMLDivElement>(null);

  const scroll = (dir: number) => {
    const el = track.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (el && card) el.scrollBy({ left: dir * (card.offsetWidth + 16), behavior: "smooth" });
  };

  return (
    <>
      <div
        ref={track}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-[4vw] pt-10 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {meetCards.map((c) => (
          <div
            key={c.label}
            className="relative aspect-[3/4] flex-[0_0_min(420px,78vw)] snap-start overflow-hidden rounded-lg bg-media"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="h-full w-full object-cover" src={IMG(c.img)} alt="" />
            <span className="absolute bottom-6 left-6 text-[20px] font-medium text-white [text-shadow:0_1px_12px_rgba(0,0,0,.4)]">
              {c.label}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-5 flex justify-center gap-3">
        {[
          { dir: -1, label: "Өмнөх", icon: "‹" },
          { dir: 1, label: "Дараах", icon: "›" },
        ].map((b) => (
          <button
            key={b.dir}
            type="button"
            aria-label={b.label}
            onClick={() => scroll(b.dir)}
            className="h-10 w-10 rounded-full bg-soft text-[18px] hover:bg-soft-hover"
          >
            {b.icon}
          </button>
        ))}
      </div>
    </>
  );
}
