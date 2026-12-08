import { TextLink } from "./TextLink";

/** Дээд талын мөр. Навигацийн цэсгүй — зөвхөн урамшууллын баннер. */
export function Navbar() {
  return (
    <div className="bg-ink px-4 py-[10px] text-center text-[14px] text-white">
      <b className="font-medium">Бензин машинаа солиулаад 2,000 миль үнэгүй Supercharging аваарай</b>
      <TextLink className="ml-[10px] text-white opacity-85">Солилцооны үнэлгээ авах</TextLink>
    </div>
  );
}
