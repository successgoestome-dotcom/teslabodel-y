import type { ButtonHTMLAttributes } from "react";
import { cx } from "@/lib/cx";

type Variant = "primary" | "light" | "outline";

const variants: Record<Variant, string> = {
  primary: "bg-brand text-white hover:bg-brand-hover",
  light: "bg-soft/85 text-ink hover:bg-white",
  outline: "text-ink shadow-[inset_0_0_0_3px_var(--color-ink)] hover:bg-ink hover:text-white",
};

/** Хуудасны бүх товч. Линк биш — дарахад хаашаа ч шилжихгүй. */
export function Button({
  variant = "primary",
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type={type}
      className={cx(
        "inline-flex h-10 min-w-[200px] items-center justify-center rounded-[4px] px-6 text-[14px] font-medium",
        "transition-[background,box-shadow] duration-[250ms] ease-[ease] max-[900px]:min-w-[160px]",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
