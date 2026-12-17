"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, useState } from "react";
import { BAR_H, HOTSPOTS } from "@/data/interior";
import { InteriorStepper } from "./InteriorStepper";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Model Y-ийн салон — scroll-driven SVG танилцуулга (GSAP ScrollTrigger), 2D хувилбар.
 *
 * Хэсэг дээд цагаан мөрний доор pin хийгдэж, scroll нь нэг timeline-ийг гүйлгэнэ (scrub):
 *   1. Нэг дэлгэц: "Хурд, Зам, Агаар, Хөгжим" тасархай дугуйнууд төв дэлгэц рүү нийлж, дэлгэц асна
 *   2. Нуугдмал салхивч: самбарын ангархай зурагдаж, агаарын урсгал гарна
 *   3. Шилэн дээвэр: тэнгэр, нар, UV хамгаалалт
 * Зураг бүхэлдээ гараар бичсэн SVG вектор.
 */

const LINE = "rgba(255,255,255,0.75)";
const SOFT = "rgba(255,255,255,0.32)";
const INK = "#171a20";
const AIR = "#9ec5ff";

// SVG координатаар: төв дэлгэцийн төв, самбарын ангархайн муруй
const SCREEN = { x: 670, y: 410 };
const W = 1200;
const H = 700;
/** Самбарын ангархай (M80 418 Q600 357 1120 418) дээрх x цэгийн y */
const ventY = (x: number) => {
  const t = (x - 80) / 1040;
  return 418 - 122 * t * (1 - t);
};
const AIR_X = [200, 500, 850, 1010];

// Алхам солигдох timeline-ийн цэгүүд
const STEP_AT = [0, 4.6, 8.0];

export function InteriorStory() {
  const root = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.set(q(".draw"), { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set(q(".ui, .sky, .sun, .uv, .air, .hot"), { autoAlpha: 0 });

      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: {
          trigger: root.current,
          start: `top top+=${BAR_H}`,
          end: () => `+=${window.innerHeight * 5}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: () => {
            const t = tl.time();
            setStep(t < STEP_AT[1] ? 0 : t < STEP_AT[2] ? 1 : 2);
          },
        },
      });

      // Салоны шугамууд зурагдана
      tl.to(q(".draw"), { strokeDashoffset: 0, duration: 1.6, stagger: 0.03, ease: "none" }, 0);

      // 1. Тусдаа самбарууд гарч ирээд төв дэлгэц рүү нийлнэ, дэлгэц асна
      // GSAP нь SVG-ийн transform-origin-ийг анхдагчаар зүүн дээд булан гэж үздэг — голоос нь томруулна
      gsap.set(q(".hot"), { transformOrigin: "50% 50%" });
      tl.fromTo(q(".hot"), { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.6, stagger: 0.12, ease: "back.out(1.6)" }, 1.3);
      q(".hot").forEach((el, i) => {
        const h = HOTSPOTS[i];
        tl.to(
          el,
          { x: SCREEN.x - h.x * W, y: SCREEN.y - h.y * H, scale: 0.15, autoAlpha: 0, duration: 1.2 },
          2.6 + i * 0.15,
        );
      });
      tl.to(q(".ui"), { autoAlpha: 1, duration: 0.5, stagger: 0.12 }, 3.5);

      // 2. Нуугдмал салхивч: самбар руу ойртож, ангархай гэрэлтээд агаар урсана
      tl.to(q(".scene"), { scale: 1.6, svgOrigin: "600 440", duration: 1.1 }, 4.8);
      tl.fromTo(q(".vent"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7 }, 5.5);
      tl.to(q(".air"), { autoAlpha: 1, duration: 0.5, stagger: 0.08 }, 6.0);
      tl.fromTo(q(".air"), { strokeDashoffset: 0 }, { strokeDashoffset: -240, duration: 1.8, ease: "none" }, 6.0);

      // 3. Шилэн дээвэр
      tl.to(q(".air"), { autoAlpha: 0, duration: 0.4 }, 7.9);
      tl.to(q(".scene"), { scale: 1.7, svgOrigin: "600 90", duration: 1.2 }, 8.1);
      tl.to(q(".sky"), { autoAlpha: 1, duration: 0.8 }, 8.9);
      tl.fromTo(q(".sun"), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 9.3);
      tl.to(q(".uv"), { autoAlpha: 1, duration: 0.4, stagger: 0.12 }, 9.8);

      // Төгсгөл: бүтэн зураг руу буцна
      tl.to(q(".scene"), { scale: 1, svgOrigin: "600 350", duration: 1.1 }, 10.6);
      tl.to(q(".uv"), { autoAlpha: 0, duration: 0.4 }, 10.6);
      tl.to({}, { duration: 0.5 }, 11.7);
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      className="relative flex items-center overflow-hidden bg-ink text-white"
      style={{ height: `calc(100vh - ${BAR_H}px)` }}
    >
      <div className="wrap grid grid-cols-[minmax(0,0.7fr)_minmax(0,1.5fr)] items-center gap-12 max-[900px]:grid-cols-1 max-[900px]:gap-4">
        <div className="max-[900px]:order-2">
          <InteriorStepper active={step} />
        </div>

        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full max-[900px]:order-1 max-[900px]:max-h-[48vh]"
          role="img"
          aria-label="Хойд суудлаас харсан Model Y-ийн салон: шилэн дээвэр, салхины шил, самбар, жолооны хүрд, 16 инчийн төв дэлгэц, урд суудлууд"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <defs>
            <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5d8df0" />
              <stop offset="1" stopColor="#bcd3ff" />
            </linearGradient>
            <filter id="ventGlow" x="-10%" y="-200%" width="120%" height="500%">
              <feGaussianBlur stdDeviation="4" />
            </filter>
            <clipPath id="roofClip">
              <path d="M170 48 Q600 0 1030 48 L965 150 Q600 122 235 150 Z" />
            </clipPath>
          </defs>

          <g className="scene">
            {/* Шилэн дээвэр — тэнгэр, нар */}
            <g clipPath="url(#roofClip)">
              <rect className="sky" x="160" y="0" width="880" height="160" fill="url(#sky)" />
              <g className="sun">
                <circle cx="820" cy="70" r="26" fill="#fff6d6" />
                <circle cx="820" cy="70" r="44" fill="#fff6d6" opacity="0.25" />
              </g>
            </g>
            <path className="draw" pathLength={1} d="M170 48 Q600 0 1030 48 L965 150 Q600 122 235 150 Z" stroke={LINE} strokeWidth="2.5" />
            <path className="draw" pathLength={1} d="M600 12 V128" stroke={SOFT} strokeWidth="2" />
            {[360, 470, 730].map((x) => (
              <path key={x} className="uv" d={`M${x - 30} 20 L${x} 62 L${x + 30} 20`} stroke="#fff6d6" strokeWidth="3" />
            ))}

            {/* Салхины шил, баганууд, хажуугийн цонх */}
            <path className="draw" pathLength={1} d="M235 150 Q600 122 965 150 L1050 330 Q600 300 150 330 Z" stroke={LINE} strokeWidth="2.5" />
            <path className="draw" pathLength={1} d="M150 330 L235 150 L120 140 L40 380" stroke={SOFT} strokeWidth="2" />
            <path className="draw" pathLength={1} d="M1050 330 L965 150 L1080 140 L1160 380" stroke={SOFT} strokeWidth="2" />

            {/* Самбар + нуугдмал салхивчны ангархай */}
            <path className="draw" pathLength={1} d="M40 400 Q600 335 1160 400" stroke={LINE} strokeWidth="3" />
            <path className="draw" pathLength={1} d="M40 450 Q600 385 1160 450" stroke={SOFT} strokeWidth="2" />
            <path d="M80 418 Q600 357 1120 418" stroke={SOFT} strokeWidth="1.5" />
            <path className="vent" pathLength={1} d="M80 418 Q600 357 1120 418" stroke={AIR} strokeWidth="8" filter="url(#ventGlow)" strokeDasharray="1" strokeDashoffset="1" />
            <path className="draw" pathLength={1} d="M40 450 L20 700" stroke={SOFT} strokeWidth="2" />
            <path className="draw" pathLength={1} d="M1160 450 L1180 700" stroke={SOFT} strokeWidth="2" />

            {/* Агаарын урсгал (ангархайгаас доош, зорчигчид руу) */}
            {AIR_X.map((x) => (
              <path
                key={x}
                className="air"
                d={`M${x} ${ventY(x) + 6} c 18 36 -18 72 0 108 s -18 72 0 108`}
                stroke={AIR}
                strokeWidth="3"
                strokeDasharray="12 16"
                opacity="0.85"
              />
            ))}

            {/* Жолооны хүрд */}
            <circle className="draw" pathLength={1} cx="370" cy="455" r="82" stroke={LINE} strokeWidth="9" />
            <path className="draw" pathLength={1} d="M290 470 H342 M398 470 H450 M370 490 V535" stroke={LINE} strokeWidth="7" />
            <circle className="draw" pathLength={1} cx="370" cy="470" r="28" stroke={LINE} strokeWidth="5" />

            {/* 16" төв дэлгэц */}
            <rect x="540" y="328" width="260" height="164" rx="14" fill={INK} />
            <g className="ui">
              <rect x="552" y="340" width="236" height="140" rx="8" fill="#1f2a44" />
              <path d="M560 460 C610 420 640 450 690 400 S760 380 780 350" stroke="#6f8fd8" strokeWidth="5" />
              <path d="M600 345 V475 M700 345 V475 M555 395 H785" stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
            </g>
            <g className="ui">
              <circle cx="690" cy="400" r="9" fill="#3e6ae1" stroke="#fff" strokeWidth="3" />
            </g>
            <g className="ui">
              <rect x="562" y="350" width="74" height="32" rx="6" fill="rgba(255,255,255,0.12)" />
              <text x="572" y="373" fontSize="18" fill="#fff" fontWeight="600">
                65 км/ц
              </text>
            </g>
            <g className="ui">
              {[0, 1, 2, 3, 4].map((i) => (
                <rect key={i} x={590 + i * 34} y="466" width="22" height="8" rx="4" fill="rgba(255,255,255,0.35)" />
              ))}
            </g>
            <rect className="draw" pathLength={1} x="540" y="328" width="260" height="164" rx="14" stroke={LINE} strokeWidth="3" />
            <path className="draw" pathLength={1} d="M670 492 V520" stroke={SOFT} strokeWidth="6" />

            {/* Урд суудлууд (дэвсгэр өнгөөр дүүргэж ард байгааг далдална) */}
            {[330, 870].map((x) => (
              <g key={x}>
                <path d={`M${x - 120} 700 L${x - 100} 585 Q${x} 545 ${x + 100} 585 L${x + 120} 700 Z`} fill={INK} />
                <rect x={x - 52} y="520" width="104" height="50" rx="22" fill={INK} />
                <path
                  className="draw"
                  pathLength={1}
                  d={`M${x - 120} 700 L${x - 100} 585 Q${x} 545 ${x + 100} 585 L${x + 120} 700`}
                  stroke={LINE}
                  strokeWidth="3"
                />
                <rect className="draw" pathLength={1} x={x - 52} y="520" width="104" height="50" rx="22" stroke={LINE} strokeWidth="3" />
                <path className="draw" pathLength={1} d={`M${x - 20} 570 V582 M${x + 20} 570 V582`} stroke={SOFT} strokeWidth="4" />
              </g>
            ))}

            {/* Тусдаа самбарууд — дэлгэц рүү нийлнэ */}
            {HOTSPOTS.map((h) => (
              <g key={h.label} className="hot">
                <circle cx={h.x * W} cy={h.y * H} r="50" fill="rgba(10,11,14,0.85)" stroke="#fff" strokeWidth="2.5" strokeDasharray="7 6" />
                <text x={h.x * W} y={h.y * H + 7} fontSize="20" fill="#fff" fontWeight="600" textAnchor="middle">
                  {h.label}
                </text>
              </g>
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
}
