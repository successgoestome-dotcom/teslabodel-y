import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

/** Линк шиг харагддаг ч хаашаа ч үсэрдэггүй текст. */
export function TextLink({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cx("cursor-default underline underline-offset-2", className)}>{children}</span>;
}
