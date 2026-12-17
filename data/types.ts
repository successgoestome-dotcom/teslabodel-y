import type { ReactNode } from "react";

/**
 * Зураг (img) эсвэл видео. Нэрс нь Tesla CDN дээрх файлын нэр.
 * `video` нь Desktop хувилбарын зам ("q_auto/…-Desktop….mp4"). Mobile хувилбар болон
 * poster зургийг (…-Poster.jpg) нэрнээс нь автоматаар гаргана. `tablet: true` бол
 * босоо байрлалтай таблетад тусдаа Tablet хувилбар ашиглана.
 */
export type MediaSpec = { img?: string; video?: string; tablet?: boolean; alt?: string };

export type Item = { title: string; text: ReactNode; media?: MediaSpec };
export type Figure = { value: string; unit: string; label: ReactNode };

export type Section =
  | {
      kind: "feature";
      dark?: boolean;
      title: string;
      lead?: ReactNode;
      media?: MediaSpec;
      cols?: Item[];
      figures?: Figure[];
    }
  | {
      kind: "split";
      reverse?: boolean;
      title: string;
      paragraphs: ReactNode[];
      media: MediaSpec;
      items?: Item[];
      /** true бол items-ийг жагсаалт биш, 3D tilt-тэй bento карт (2×2) болгож харуулна */
      bento?: boolean;
    }
  | { kind: "fsd"; note: string; title?: string; text?: string; cam?: string }
  | { kind: "power"; note: string }
  /** Салоны инновацийн хэсэг; "Дэлгэрэнгүй танилцах" нь /interior хуудас руу орно */
  | { kind: "interior" }
  | { kind: "specs" };

export type SpecRow = { label: ReactNode; value: ReactNode };
export type SpecGroup = { title: string; rows: SpecRow[]; more?: string };
export type SpecVariant = { name: string; img: string; groups: SpecGroup[] };
export type Specs = { variants: SpecVariant[]; shown?: string; notes: string[] };

export type Stat = { value: string; unit: string; label: ReactNode };

export type Model = {
  slug: string;
  name: string;
  /** Табын товч дээрх эхний мөр */
  tabLabel: string;
  /** Табын товч дээрх хоёр дахь мөр */
  tabSub?: string;
  /** "Explore" хэсгийн нэрийн доорх мөр */
  sub?: string;
  exploreImg: string;
  stats: Stat[];
  sections: Section[];
  specs: Specs;
  end: { img: string; sub?: string };
};
