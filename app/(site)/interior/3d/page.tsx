import type { Metadata } from "next";
import { Interior3D } from "@/components/Interior3D";
import { InteriorFrame } from "@/components/InteriorFrame";

export const metadata: Metadata = {
  title: "Салоны инноваци (3D) – Model Y",
};

/** 2D SVG танилцуулгын 3D хувилбар (three.js + GSAP ScrollTrigger). */
export default function Interior3DPage() {
  return (
    <InteriorFrame>
      <Interior3D />
    </InteriorFrame>
  );
}
