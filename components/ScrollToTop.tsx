"use client";

import { useEffect } from "react";

/**
 * Хуудас ачаалагдах (эсвэл Reload хийх) бүрт хамгийн дээрээс нь харуулна.
 * Хөтөч өмнөх гүйлгэлтийн байрлалыг сэргээдгийг унтраана. URL-д #холбоос байвал
 * тэр хэсэг рүү очихыг нь хэвээр үлдээнэ.
 */
export function ScrollToTop() {
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    // html нь scroll-smooth тул гүйлгэлт харагдахгүйн тулд шууд (instant) шилжүүлнэ
    if (!window.location.hash) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);
  return null;
}
