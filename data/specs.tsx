import type { ReactNode } from "react";
import type { SpecGroup, SpecRow, Specs } from "./types";

const toRows = (rows: [ReactNode, ReactNode][]): SpecRow[] => rows.map(([label, value]) => ({ label, value }));

export const PRICE_NOTE =
  "Заасан үнэд хүргэлт, захиалгын төлбөр, татвар болон бусад хураамж ороогүй. Өөрчлөгдөж болно. Model Y L Premium-ийн хүргэлт, захиалгын төлбөрийг оруулсан, татвар болон бусад хураамжийг оруулаагүй эхлэх үнэ $65,630.";
const FSD_NOTE =
  "Бүрэн бие даан жолоодлого (хяналттай) ашиглах үед жолооч үргэлж анхааралтай байх шаардлагатай бөгөөд энэ нь машиныг бүрэн автомат болгодоггүй.";
const RANGE_NOTE = "15 минутад нэмэгдэх явах зайг тогтмол хурдны өгөгдөлд үндэслэн тооцсон.";
const EQUIP_NOTE = "Тоног төхөөрөмжийг тусад нь худалдана.";

const AWD = "Хоёр мотортой бүх дугуйн хөтлөгч";
const RWD = "Хойд дугуйн хөтлөгч";

const width = (m: string) => (
  <>
    Эвхсэн толь: {m}&quot;
    <br />
    Дэлгэсэн толь: 83.8&quot;
  </>
);
const twoScreens = (second: string) => (
  <>
    16&quot; төв мэдрэгч дэлгэц
    <br />
    8&quot; {second} мэдрэгч дэлгэц
  </>
);

type DriveArgs = { range: string; accel: string; accelLabel?: ReactNode; drive: string };
const drive = ({ range, accel, accelLabel = "Хурдлалт", drive }: DriveArgs): SpecGroup => ({
  title: "Хөтлөгч",
  rows: toRows([
    ["Явах зай (EPA тооцоо)", range],
    [accelLabel, `0-60 миль/ц ${accel} сек`],
    ["Хөтлөгч", drive],
  ]),
});

type DimArgs = {
  weight: string; cargo: string; wheels: string; seats: string; displays: ReactNode;
  clearance: string; mirrors: string; height: string; length: string;
};
const dims = (d: DimArgs): SpecGroup => ({
  title: "Хэмжээ",
  rows: toRows([
    ["Жин (суурь масс)", `${d.weight} фунт`],
    ["Ачааны багтаамж", `${d.cargo} куб фут`],
    ["Обуд", d.wheels],
    ["Суудал", d.seats],
    ["Дэлгэц", d.displays],
    ["Газраас өндөр", `${d.clearance}"`],
    ["Нийт өргөн", width(d.mirrors)],
    ["Нийт өндөр", `${d.height}"`],
    ["Нийт урт", `${d.length}"`],
  ]),
});

const charging = (kw: number, label: ReactNode, value: ReactNode): SpecGroup => ({
  title: "Цэнэглэлт",
  rows: toRows([
    ["Supercharging дээд хүчин чадал / Төлбөрийн төрөл", `${kw} кВт дээд; Ашигласнаар төлөх`],
    [label, value],
  ]),
});

const warranty = (battery: string): SpecGroup => ({
  title: "Баталгаа",
  rows: toRows([
    ["Үндсэн машин", "4 жил эсвэл 50,000 миль, аль нь түрүүлж хүрэхээр"],
    ["Батерей ба хөтлөгч хэсэг", `8 жил эсвэл ${battery} миль, аль нь түрүүлж хүрэхээр`],
  ]),
  more: "Дэлгэрэнгүй харах",
});

export const premiumSpecs: Specs = {
  variants: [
    {
      name: "Бүх дугуйн хөтлөгч",
      img: "Model-Y-2-Specs-LR-AWD-Desktop-Imperial.png",
      groups: [
        drive({ range: "327 миль", accel: "4.3", drive: AWD }),
        dims({ weight: "4,473", cargo: "76", wheels: '19" эсвэл 20"', seats: "7 хүртэл суудал", displays: twoScreens("хойд"), clearance: "6.6", mirrors: "78.0", height: "63.9", length: "188.6" }),
        charging(250, "Цэнэглэх хурд", <>15 минутад 169 миль хүртэл нэмнэ<sup>2</sup></>),
        warranty("120,000"),
      ],
    },
    {
      name: "Хойд дугуйн хөтлөгч",
      img: "Model-Y-2-Specs-LR-AWD-Desktop-Imperial.png",
      groups: [
        drive({ range: "355 миль", accel: "5.4", drive: RWD }),
        dims({ weight: "4,184", cargo: "76", wheels: '19" эсвэл 20"', seats: "5 суудал", displays: twoScreens("хойд"), clearance: "6.6", mirrors: "78.0", height: "63.9", length: "188.6" }),
        charging(250, "Цэнэглэх хурд", <>15 минутад 182 миль хүртэл нэмнэ<sup>2</sup></>),
        warranty("120,000"),
      ],
    },
  ],
  notes: [PRICE_NOTE, RANGE_NOTE, "Зөвхөн долоон суудалтай тохиргоотой Model Y Premium бүх дугуйн хөтлөгчид боломжтой.", FSD_NOTE, EQUIP_NOTE],
};

export const performanceSpecs: Specs = {
  variants: [
    {
      name: "Бүх дугуйн хөтлөгч",
      img: "Model-Y-Performance-Specs-Desktop-US-Imperial.png",
      groups: [
        drive({ range: "306 миль", accel: "3.3", accelLabel: <>Хурдлалт<sup>2</sup></>, drive: AWD }),
        dims({ weight: "4,466", cargo: "76", wheels: '21"', seats: "5 суудал", displays: twoScreens("хойд"), clearance: "6", mirrors: "78.0", height: "63.4", length: "188.8" }),
        charging(250, <>Цэнэглэх хурд<sup>5</sup></>, "15 минутад 144 миль хүртэл нэмнэ"),
        warranty("120,000"),
      ],
    },
  ],
  notes: [PRICE_NOTE, "Эхний хөдөлгөөний (rollout) хугацааг хассан.", FSD_NOTE, EQUIP_NOTE, RANGE_NOTE],
};

export const standardSpecs: Specs = {
  variants: [
    {
      name: "Хойд дугуйн хөтлөгч",
      img: "Model-Y-Standard-Specs-Desktop-Imperial.png",
      groups: [
        drive({ range: "348 миль", accel: "6.8", drive: RWD }),
        dims({ weight: "4,061", cargo: "74", wheels: '18" эсвэл 19"', seats: "5 суудал", displays: '16" төв мэдрэгч дэлгэц', clearance: "6.4", mirrors: "78", height: "63.8", length: "188.7" }),
        charging(225, <>Цэнэглэх хурд<sup>7</sup></>, "15 минутад 166 миль хүртэл нэмнэ"),
        warranty("100,000"),
      ],
    },
  ],
  notes: [
    PRICE_NOTE,
    "Засгийн газрын 5 одтой аюулгүй байдлын үнэлгээ нь АНУ-ын Үндэсний хурдны замын хөдөлгөөний аюулгүй байдлын газрын (NHTSA) Шинэ машины үнэлгээний хөтөлбөрийн (www.SaferCar.gov) нэг хэсэг юм.",
    "2026 оны 3-р сарын 25-ны байдлаарх 2026 оны загварын EPA MPGe мэдээлэлд үндэслэсэн, 18 инчийн обудтай 2026 Model Y RWD-д хамаарна.",
    "Гуравдагч талын захиалга шаардлагатай байж болно.",
    FSD_NOTE,
    EQUIP_NOTE,
    RANGE_NOTE,
  ],
};

export const ylSpecs: Specs = {
  variants: [
    {
      name: "Бүх дугуйн хөтлөгч",
      img: "Model-Y-L-Specs-Desktop-LHD-US.png",
      groups: [
        drive({ range: "332 миль", accel: "4.4", drive: AWD }),
        dims({ weight: "4,612", cargo: "89", wheels: '19" эсвэл 20"', seats: "6 хүртэл суудал", displays: twoScreens("хоёрдугаар эгнээний"), clearance: "6.7", mirrors: "78", height: "65.7", length: "195.6" }),
        charging(250, "Цэнэглэх хурд", <>15 минутад 172 миль хүртэл нэмнэ<sup>2</sup></>),
        warranty("120,000"),
      ],
    },
  ],
  shown: "Зурагт үзүүлсэн машин нь зөвхөн жишээ зориулалттай. Бодит загвар өөр байж болно. Гадаад зах зээлийн загварыг үзүүлэв.",
  notes: [
    PRICE_NOTE,
    RANGE_NOTE,
    "Дунд болон хойд эгнээний суудлыг хавтгай эвхсэн үеийн ачааны дээд багтаамж.",
    EQUIP_NOTE,
    "Бүрэн бие даан жолоодох чадвар ашиглах үед жолооч үргэлж анхааралтай байх шаардлагатай бөгөөд энэ нь машиныг бүрэн автомат болгодоггүй.",
  ],
};
