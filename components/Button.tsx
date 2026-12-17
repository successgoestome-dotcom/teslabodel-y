import type { ButtonHTMLAttributes } from "react";
import { cx } from "@/lib/cx";

type Variant = "primary" | "light" | "outline";

const variants: Record<Variant, string> = {
  primary: "bg-brand text-white hover:bg-brand-hover",
  light: "bg-soft/85 text-ink hover:bg-white",
  outline: "text-ink shadow-[inset_0_0_0_3px_var(--color-ink)] hover:bg-ink hover:text-white",
};

/** Товчны хэв маяг. Линк (<Link>) товч шиг харагдах шаардлагатай үед ч ашиглана. */
export function buttonClass(variant: Variant = "primary", className?: string) {
  return cx(
    "relative inline-flex h-10 min-w-[200px] items-center justify-center rounded-[4px] px-6 text-[14px] font-medium",
    "transition-[background,box-shadow] duration-[250ms] ease-[ease] max-[900px]:min-w-[160px]",
    variants[variant],
    className,
  );
}

/**
 * Хуудасны бүх товч. Линк биш — дарахад хаашаа ч шилжихгүй.
 * `loading` үед текст нуугдаж (өргөн нь хэвээр тул layout хөдлөхгүй) голд нь spinner эргэнэ.
 */
export function Button({
  variant = "primary",
  className,
  type = "button",
  loading = false,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean }) {
  return (
    <button
      type={type}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      className={buttonClass(variant, cx(loading && "cursor-wait", className))}
      {...props}
    >
      <span className={cx(loading && "invisible")}>{children}</span>
      {loading && (
        <span className="absolute inset-0 flex items-center justify-center">
          <span
            aria-hidden="true"
            className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:[animation-duration:2.4s]"
          />
          <span role="status" className="sr-only">
            Ачаалж байна…
          </span>
        </span>
      )}
    </button>
  );
}
