import Link from "next/link";
import type { ReactNode } from "react";
import { buttonClass } from "./Button";
import { RevealText } from "./RevealText";
import { bigTitle, lead } from "./ui";
import { cx } from "@/lib/cx";

/** /interior (2D) болон /interior/3d: дээд цагаан мөрний доор шууд scroll танилцуулга, дараа нь төгсгөл. */
export function InteriorFrame({ children }: { children: ReactNode }) {
  return (
    <>
      {children}

      <section className="py-24 text-center">
        <div className="wrap">
          <h2 className={bigTitle}>
            <RevealText text="Өөрийн Model Y-г бүтээгээрэй" />
          </h2>
          <p className={cx(lead, "text-muted-dark")}>Салоны өнгө, суудал, тохиргоогоо сонгоод захиалгаа эхлүүлээрэй.</p>
          <div className="mt-10">
            <Link href="/" className={buttonClass("light")}>
              ← Model Y руу буцах
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
