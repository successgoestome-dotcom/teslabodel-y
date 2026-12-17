import { models } from "@/data/models";
import { HeroCarousel } from "./HeroCarousel";
import { MeetCarousel } from "./MeetCarousel";
import { ModelExplorer } from "./ModelExplorer";
import { RevealText } from "./RevealText";
import { ModelPanel } from "./Sections";
import { bigTitle, lead, section } from "./ui";

/** Бүтээгдэхүүний хуудасны загвар. `slug` нь анх идэвхтэй байх загварыг заана. */
export function ProductPage({ slug }: { slug: string }) {
  return (
    <>
      <HeroCarousel />

      <section className={section}>
        <div className="wrap text-center">
          <h2 className={bigTitle}>
            <RevealText text="Model Y-тэй танилцаарай" />
          </h2>
          <p className="mt-1 text-[15px] text-muted">Цахилгаан дунд оврын SUV</p>
          <p className={`${lead} text-muted`}>Бүх Model Y-д байдаг онцлогуудтай танилцаарай.</p>
        </div>
        <MeetCarousel />
      </section>

      <ModelExplorer
        initial={slug}
        models={models.map((m) => ({
          slug: m.slug,
          name: m.name,
          sub: m.sub,
          tabLabel: m.tabLabel,
          tabSub: m.tabSub,
          exploreImg: m.exploreImg,
          stats: m.stats,
          panel: <ModelPanel model={m} />,
        }))}
      />
    </>
  );
}
