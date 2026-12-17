import { INTERIOR_STEPS, INTERIOR_TITLE } from "@/data/interior";
import { cx } from "@/lib/cx";

/** Гарчиг + дугаарласан босоо алхмууд. Идэвхтэй алхам тодорч, тайлбар нь нээгдэнэ. */
export function InteriorStepper({ active }: { active: number }) {
  return (
    <div>
      <h2 className="text-[clamp(24px,2.4vw,32px)] leading-tight font-medium">{INTERIOR_TITLE}</h2>
      <ol className="mt-8">
        {INTERIOR_STEPS.map((s, i) => {
          const on = i === active;
          const done = i < active;
          return (
            <li key={s.title} aria-current={on ? "step" : undefined} className="relative flex gap-4 pb-6 last:pb-0">
              {i < INTERIOR_STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cx(
                    "absolute top-7 bottom-1 left-[11px] w-px transition-colors duration-500",
                    done ? "bg-brand" : "bg-white/20",
                  )}
                />
              )}
              <span
                className={cx(
                  "flex size-6 shrink-0 items-center justify-center rounded-full text-[12px] font-medium transition-colors duration-300",
                  on ? "bg-brand text-white" : done ? "bg-brand/30 text-white" : "border border-white/30 text-white/60",
                )}
              >
                {i + 1}
              </span>
              <div className="min-w-0">
                <p className={cx("text-[15px] font-medium transition-colors duration-300", on ? "text-white" : "text-white/60")}>
                  {s.title}
                </p>
                <div
                  className={cx(
                    "grid transition-[grid-template-rows,opacity] duration-500 ease-out motion-reduce:transition-none",
                    on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                  )}
                >
                  <p className="overflow-hidden text-[14px] text-white/70">
                    <span className="block pt-1.5">{s.text}</span>
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
