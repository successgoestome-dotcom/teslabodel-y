"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BAR_H } from "@/data/interior";
import { cx } from "@/lib/cx";

const TABS = [
  { href: "/interior", label: "2D" },
  { href: "/interior/3d", label: "3D" },
];

/** /interior хуудсуудын дээд цагаан мөр: зүүнд "‹ Model Y", голд 2D | 3D таб. Гүйлгэхэд дээрээ тогтоно. */
export function InteriorTabs() {
  const path = usePathname();
  return (
    <div className="sticky top-0 z-50 border-b border-black/5 bg-white text-ink" style={{ height: BAR_H }}>
      <div className="wrap relative flex h-full items-center">
        <Link href="/" className="text-[14px] text-muted transition-colors hover:text-ink">
          ‹ Model Y
        </Link>
        <nav aria-label="Харагдах хэлбэр" className="absolute left-1/2 inline-flex -translate-x-1/2 gap-1 rounded-md bg-soft p-1">
          {TABS.map((t) => {
            const on = path === t.href;
            return (
              <Link
                key={t.href}
                href={t.href}
                aria-current={on ? "page" : undefined}
                className={cx(
                  "rounded-[5px] px-4 py-1 text-[13px] font-medium transition-colors duration-200",
                  on ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink",
                )}
              >
                {t.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
