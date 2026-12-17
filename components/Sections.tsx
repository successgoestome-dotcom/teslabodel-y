import type { Item, Model, Section } from "@/data/types";
import { IMG, cx } from "@/lib/cx";
import Link from "next/link";
import { Button, buttonClass } from "./Button";
import { Media } from "./Media";
import { SpecsSection } from "./SpecsSection";
import { TextLink } from "./TextLink";
import { RevealText } from "./RevealText";
import { TiltCard } from "./TiltCard";
import { bigTitle, heroCopy, heroCtas, heroTitle, lead, section, subTitle } from "./ui";

const mutedOn = (dark?: boolean) => (dark ? "text-muted-dark" : "text-muted");

function Cols({ items, dark, flush }: { items: Item[]; dark?: boolean; flush?: boolean }) {
  return (
    <div className={cx("grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-8", flush ? "mt-0" : "mt-12")}>
      {items.map((it) => (
        <div key={it.title}>
          {it.media && <Media media={it.media} className="mb-[18px] aspect-[4/3]" />}
          <h4 className="mb-2 text-[17px] font-medium">{it.title}</h4>
          <p className={cx("text-[14px]", mutedOn(dark))}>{it.text}</p>
        </div>
      ))}
    </div>
  );
}

export function SectionView({ s, model }: { s: Section; model: Model }) {
  switch (s.kind) {
    case "feature":
      return (
        <section className={cx(section, s.dark && "bg-ink text-white")}>
          <div className="wrap">
            <div className="text-center">
              <h2 className={bigTitle}>
                <RevealText text={s.title} />
              </h2>
              {s.lead && <p className={cx(lead, mutedOn(s.dark))}>{s.lead}</p>}
            </div>
            {s.media && <Media media={s.media} full />}
            {s.cols && <Cols items={s.cols} dark={s.dark} />}
            {s.figures && (
              <div className="mt-12 grid grid-cols-3 gap-6 text-center max-[900px]:grid-cols-1">
                {s.figures.map((f) => (
                  <div key={f.value}>
                    <b className="text-[48px] font-medium">{f.value}</b>
                    <i className="ml-1 text-[20px] not-italic">{f.unit}</i>
                    <p className="text-[14px] text-muted">{f.label}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      );

    case "split":
      return (
        <section className={section}>
          <div
            className={cx(
              "wrap grid items-center gap-14 max-[900px]:grid-cols-1",
              s.reverse ? "grid-cols-[1fr_1.3fr]" : "grid-cols-[1.3fr_1fr]",
            )}
          >
            <Media media={s.media} className={cx(s.reverse && "order-2 max-[900px]:order-none")} />
            <div>
              <h2 className={cx(subTitle, "font-medium")}>
                <RevealText text={s.title} />
              </h2>
              {s.paragraphs.map((p, i) => (
                <p key={i} className="mt-[14px] text-[15px] text-muted">
                  {p}
                </p>
              ))}
              {s.items && s.bento && (
                <div className="mt-6 grid grid-cols-2 gap-3 max-[500px]:grid-cols-1">
                  {s.items.map((it) => (
                    <TiltCard key={it.title} className="rounded-lg bg-soft p-5">
                      <h4 className="text-[16px] font-medium">{it.title}</h4>
                      <p className="mt-1 text-[14px] text-muted">{it.text}</p>
                    </TiltCard>
                  ))}
                </div>
              )}
              {s.items && !s.bento && (
                <div className="mt-5">
                  {s.items.map((it) => (
                    <div key={it.title} className="border-t border-line py-[18px]">
                      <h4 className="text-[16px] font-medium">{it.title}</h4>
                      <p className="mt-1 text-[14px] text-muted">{it.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      );

    case "fsd":
      return (
        <section className={cx(section, "bg-ink text-white")}>
          <div className="wrap">
            <div className="text-center">
              <h2 className={bigTitle}>
                <RevealText text={s.title ?? "Аяллын ирээдүй бол бие даасан жолоодлого"} />
              </h2>
              <p className={cx(lead, "text-muted-dark")}>
                {s.text ??
                  "Саад хэт ойртоход ажилладаг автомат яаралтай тоормос, эгнээндээ байлгах эгнээнээс гарахаас сэргийлэх систем зэрэг идэвхтэй аюулгүй байдлын системтэй. Бүрэн бие даан жолоодлого (хяналттай) руу шинэчилж, илүү олон боломжийг нээгээрэй."}{" "}
                <TextLink>Дэлгэрэнгүй</TextLink>
              </p>
            </div>
            <Media
              full
              media={{
                video: "q_auto/Model-Y-Future-of-Travel-is-Autonomous-V15-Desktop.mp4", tablet: true,
              }}
            />
            <Cols
              dark
              items={[
                {
                  title: "Бүрэн бие даан жолоодлого (хяналттай)",
                  text: (
                    <>
                      Таны идэвхтэй хяналт дор илүү идэвхтэй чиглүүлэг, туслалцаатай жолоодлого өгөхөөр бүтээгдсэн
                      жолоочид туслах дэвшилтэт боломжуудын цогц.<sup>{s.note}</sup>
                    </>
                  ),
                },
                {
                  title: "Урд харсан камерууд",
                  text:
                    s.cam ??
                    "Илүү аюулгүй байдал, хялбар зогсоол болон жолоочид туслах боломжуудад зориулсан сайжруулсан харагдац.",
                },
                {
                  title: "Харалган бүсийн хяналт",
                  text: "Гэрэлтэх сэрэмжлүүлгийн дохио болон дэлгэцэн дээрх дүрслэл эргэн тойрноо аюулгүй шалгахад тусална.",
                },
              ]}
            />
          </div>
        </section>
      );

    case "power":
      return (
        <section className={section}>
          <div className="wrap">
            <Cols
              flush
              items={[
                {
                  title: "Хаана ч эрчим хүч",
                  media: { video: "q_auto/Model-Y-V2L-Desktop.mp4" },
                  text: "Машинаа зөөврийн цэнэглэгч болгоорой. Машиныхаа батерей болон Tesla Outlet Adapter-ээр гэрэл, зөөврийн компьютер зэрэг төхөөрөмж, хөргөгч, халаагуур, цахилгаан багаж зэрэг цахилгаан хэрэгслээ тэжээгээрэй.",
                },
                {
                  title: "Хуваалцахад хүрэлцэхүйц эрчим хүч",
                  media: { video: "q_auto/Model-Y-V2H-Desktop.mp4" },
                  text: (
                    <>
                      Машиныхаа батерей болон Tesla Outlet Adapter-ээр өрөөний халаагуур, цахилгаан дугуй, цахилгаан багаж
                      зэрэг бусад төхөөрөмж, хэрэгслээ тэжээгээрэй.<sup>{s.note}</sup> <TextLink>Powerwall 3</TextLink>
                      -тай бол машиныхаа батерейд хуримтлагдсан эрчим хүчийг ашиглан гэрийнхээ нөөц тэжээлийн хугацааг
                      уртасгах боломжтой. <TextLink>Дэлгэрэнгүй</TextLink>
                    </>
                  ),
                },
              ]}
            />
          </div>
        </section>
      );

    case "interior":
      return (
        <section className={cx(section, "bg-ink text-white")}>
          <div className="wrap">
            <div className="text-center">
              <h2 className={bigTitle}>
                <RevealText text="Салоны инноваци" />
              </h2>
              <p className={cx(lead, "text-muted-dark")}>
                Илүүц товчлуургүй, цэвэр шугамтай салон. Технологи нь таны тав тухын төлөө чимээгүйхэн ажиллана.
              </p>
            </div>
            <Cols
              dark
              items={[
                {
                  title: "16 инчийн төв дэлгэц",
                  text: "Навигаци, хөгжим, тохиргоо бүгд нэг дор. Хойд эгнээнд 8 инчийн тусдаа дэлгэцтэй.",
                },
                {
                  title: "Ambient гэрэлтүүлэг",
                  text: "Самбар, хаалгыг дагасан гэрлийн зурвас салоныг шөнө зөөлөн гэрэлтүүлнэ.",
                },
                {
                  title: "Бүтэн шилэн дээвэр",
                  text: "Тэнгэр рүү нээлттэй харагдах ч нарны хэт ягаан туяа, дулааныг шүүнэ.",
                },
              ]}
            />
            <div className={heroCtas}>
              <Link href="/interior" className={buttonClass("light")}>
                Дэлгэрэнгүй танилцах
              </Link>
            </div>
          </div>
        </section>
      );

    case "specs":
      return <SpecsSection title={model.name} specs={model.specs} />;
  }
}

/** Нэг загварын бүх контент (табаар солигдох хэсэг). */
export function ModelPanel({ model }: { model: Model }) {
  return (
    <>
      {model.sections.map((s, i) => (
        <SectionView key={i} s={s} model={model} />
      ))}
      <div className="relative h-[90vh] min-h-[520px] overflow-hidden bg-black">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="h-full w-full object-cover" src={IMG(model.end.img)} alt={model.name} />
        <div className={cx(heroCopy, "top-[12%]")}>
          <h1 className={heroTitle}>
            <RevealText text={model.name} />
          </h1>
          {model.end.sub && <p className="mt-[6px] text-[15px]">{model.end.sub}</p>}
          <div className={heroCtas}>
            <Button variant="light">Өөрийнхөө машиныг загварчлах</Button>
          </div>
        </div>
      </div>
    </>
  );
}
