import type { Metadata } from "next";
import { InteriorFrame } from "@/components/InteriorFrame";
import { InteriorStory } from "@/components/InteriorStory";

export const metadata: Metadata = {
  title: "Салоны инноваци – Model Y",
};

/** Model Y дээрх "Дэлгэрэнгүй танилцах" (салоны section) товчноос нээгдэх танилцуулга — 2D SVG. */
export default function InteriorPage() {
  return (
    <InteriorFrame>
      <InteriorStory />
    </InteriorFrame>
  );
}
