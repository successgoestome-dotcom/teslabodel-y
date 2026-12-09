import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * app/globals.css доторх `@theme { … }` блокийг уншиж токенуудыг буцаана.
 * Styleguide хуудас build үед үүнийг дууддаг тул globals.css-д өнгө нэмэх, солих,
 * тайлбар (/* … *\/) өөрчлөхөд /styleguide автоматаар шинэчлэгдэнэ.
 */
export type ColorToken = { name: string; value: string; note: string; contrast: number | null };
export type Tokens = { colors: ColorToken[]; fonts: { name: string; value: string }[] };

export function readTokens(): Tokens {
  const css = readFileSync(join(process.cwd(), "app", "globals.css"), "utf8");
  const theme = css.match(/@theme[^{]*\{([\s\S]*?)\n\}/)?.[1] ?? "";

  const colors: ColorToken[] = [];
  const fonts: { name: string; value: string }[] = [];
  let lastNote = "";

  for (const line of theme.split("\n")) {
    const m = line.match(/^\s*(--[\w-]+)\s*:\s*([^;]+);\s*(?:\/\*\s*(.*?)\s*\*\/)?/);
    if (!m) continue;
    const [, name, value, note] = m;
    if (name.startsWith("--color-")) {
      // "--color-soft-hover" шиг тайлбаргүй токен өмнөх токены hover хувилбар гэж үзнэ
      const desc = note ?? (name.endsWith("-hover") ? `${lastNote.split(" (")[0]} — hover` : "");
      colors.push({ name, value: value.trim(), note: desc, contrast: contrastOnWhite(value.trim()) });
      if (note) lastNote = note;
    } else if (name.startsWith("--font-")) {
      fonts.push({ name, value: value.trim() });
    }
  }
  return { colors, fonts };
}

/** WCAG харьцаа цагаан (#fff) дэвсгэр дээр. Hex биш утгад null. */
function contrastOnWhite(hex: string): number | null {
  const h = hex.replace("#", "");
  if (!/^[0-9a-f]{6}$/i.test(h)) return null;
  const ch = [0, 2, 4].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const L = 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  return Math.round((1.05 / (L + 0.05)) * 10) / 10;
}
