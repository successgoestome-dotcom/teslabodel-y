import type { ReactNode } from "react";

export type HeroSlide = { img: string; title: string; caption: ReactNode; captionIsLink?: boolean };

export const heroSlides: HeroSlide[] = [
  { img: "Model-Y-L-Hero-Desktop-NA.jpg", title: "Model Y L Premium", caption: <>Үнэ $63,990-с эхэлнэ<sup>1</sup></> },
  { img: "Model-Y-Premium-Hero-Desktop-NA.jpg", title: "Model Y Premium", caption: "Жилийн 2.99% хүүтэй санхүүжилт боломжтой", captionIsLink: true },
  { img: "Model-Y-Performance-Hero-Desktop-NA.jpg", title: "Model Y Performance", caption: "Жилийн 3.99% хүүтэй санхүүжилт боломжтой", captionIsLink: true },
  { img: "Model-Y-Hero-Desktop-US.jpg", title: "Model Y", caption: "Жилийн 2.99% хүүтэй санхүүжилт боломжтой", captionIsLink: true },
];

export const meetCards = [
  { img: "Model-Y-Meet-Carousel-Safety-All-Devices-Dark.jpg", label: "Аюулгүй байдал" },
  { img: "Model-Y-Meet-Carousel-Slide-2-Desktop.png", label: "Тав тух" },
  { img: "Landing-Carousel-FSD-All-Devices-Global.jpg", label: "Бүрэн бие даан жолоодлого (хяналттай)" },
  { img: "Model-Y-Meet-Carousel-Slide-Warranty-All-Devices.jpg", label: "Баталгаа" },
  { img: "Model-Y-Meet-Carousel-Utility-All-Devices-Dark.jpg", label: "Ашиглалт" },
  { img: "Model-Y-Meet-Carousel-Slide-3-Desktop.png", label: "Энтертайнмент" },
];

export const footerItems = [
  "Tesla © 2026",
  "Нууцлал ба эрх зүй",
  "Машин эргүүлэн татах",
  "Холбоо барих",
  "Мэдээ",
  "Шинэчлэл авах",
  "Байршил",
  "Суралцах",
];
