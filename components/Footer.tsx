import Link from "next/link";
import { footerItems } from "@/data/site";

export function Footer() {
  return (
    <footer className="pt-10 pb-[60px] text-center text-[12px] text-muted">
      <div className="wrap">
        <ul className="mb-7 flex flex-wrap justify-center gap-x-5 gap-y-2">
          {footerItems.map((item) => (
            <li key={item} className="cursor-default">
              {item}
            </li>
          ))}
          <li>
            <Link href="/styleguide" className="text-ink underline-offset-2 hover:underline">
              Styleguide
            </Link>
          </li>
        </ul>
        <div className="mx-auto grid max-w-[900px] gap-[14px] text-left">
          <p>
            <b className="font-medium text-ink">
              Бензин машинаа Tesla-гаар солиулаад 2,000 миль үнэгүй Supercharging аваарай
            </b>
            <br />
            Урамшуулалд хамрагдахын тулд бензин эсвэл хайбрид машинаа солилцох гүйлгээг бүрэн дуусгасан байх
            шаардлагатай бөгөөд урамшуулал хэзээ ч өөрчлөгдөх эсвэл дуусч болно. Supercharging миль нь хүлээлгэн өгсөн
            өдрөөс хойш хоёр жилийн дараа хүчингүй болох ба хойшлуулах, шилжүүлэх, бэлэн мөнгөөр солих боломжгүй.
            Түгжрэлийн төлбөр зэрэг Supercharging-тэй холбоотой төлбөрүүд хэвээр үйлчилнэ. Хуучин машин болон B2B
            борлуулалт хамрагдахгүй. Солилцоо ямар нэг шалтгаанаар бүтэхгүй бол урамшууллын милийг цуцалж болно. Бодит
            миль нь жолоодлогын зан байдал, орчноос хамааран өөр байж болно. Нөхцөл, болзол үйлчилнэ.
          </p>
          <p>
            15 минутад нэмэгдэх явах зайг 65 миль/цаг тогтмол хурдтай хурдны замд явах үеийн машины үр ашигт үндэслэн
            тооцсон. Бодит явах зай болон цэнэглэлтийн гүйцэтгэл нь Supercharger-ийн төрөл, машины тохиргоо, цэнэгийн
            түвшин, батерейн температур, хурд, цаг агаар, өндрийн өөрчлөлт зэрэг олон хүчин зүйлээс хамааран өөр байж
            болно.
          </p>
        </div>
      </div>
    </footer>
  );
}
