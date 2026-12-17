import type { ReactNode } from "react";
import { InteriorTabs } from "@/components/InteriorTabs";

/** /interior (2D) ба /interior/3d — дээд талд нь 2D | 3D таб. */
export default function InteriorLayout({ children }: { children: ReactNode }) {
  return (
    <main className="bg-ink text-white">
      <InteriorTabs />
      {children}
    </main>
  );
}
