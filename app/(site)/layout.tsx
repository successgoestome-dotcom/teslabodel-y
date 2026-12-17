import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ScrollProgress } from "@/components/ScrollProgress";
import { ScrollToTop } from "@/components/ScrollToTop";

/** Сайтын хуудсуудын (нүүр, бүтээгдэхүүн) баннер, footer. /styleguide үүнд хамаарахгүй. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <ScrollToTop />
      <ScrollProgress />
      <Navbar />
      {children}
      <Footer />
    </>
  );
}
