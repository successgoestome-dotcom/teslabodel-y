"use client";

import { useState } from "react";
import type { Specs } from "@/data/types";
import { IMG, cx } from "@/lib/cx";
import { Button } from "./Button";
import { TextLink } from "./TextLink";
import { section, subTitle } from "./ui";

const CONNECTIVITY = (
  <>
    Газрын зураг, навигаци, дуут удирдлага зэрэг их хэмжээний дата ашигладаг зарим боломжид дор хаяж Standard
    Connectivity шаардлагатай. Үүрэн холбооны дата ашигладаг боломжууд болон гуравдагч талын лицензийн хүртээмж
    өөрчлөгдөж болно. <TextLink>Standard Connectivity болон түүний хязгаарлалтын талаар дэлгэрэнгүй</TextLink>.
  </>
);

export function SpecsSection({ title, specs }: { title: string; specs: Specs }) {
  const [vi, setVi] = useState(0);
  const v = specs.variants[vi];

  return (
    <section className={section}>
      <div className="wrap">
        <h2 className={cx(subTitle, "font-normal")}>
          <strong className="font-medium">{title}</strong> үзүүлэлтүүд
        </h2>
        {specs.variants.length > 1 ? (
          <div className="mt-5 inline-flex gap-1 rounded-lg bg-soft p-1">
            {specs.variants.map((x, i) => (
              <button
                key={x.name}
                type="button"
                onClick={() => setVi(i)}
                className={cx(
                  "rounded-[6px] px-[18px] py-2 text-[14px]",
                  i === vi ? "bg-white text-ink shadow-[0_1px_4px_rgba(0,0,0,.08)]" : "text-muted",
                )}
              >
                {x.name}
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-[6px] text-muted">{v.name}</p>
        )}

        <div className="mt-10 grid grid-cols-[1fr_1.1fr] items-start gap-14 max-[900px]:grid-cols-1">
          <div>
            {v.groups.map((g) => (
              <div key={g.title} className="border-t border-line py-6 first:border-t-0 first:pt-0">
                <h5 className="mb-[14px] text-[17px] font-medium">{g.title}</h5>
                <dl className="grid grid-cols-2 gap-x-6 gap-y-[18px]">
                  {g.rows.map((r, i) => (
                    <div key={i}>
                      <dt className="text-[13px] text-muted">{r.label}</dt>
                      <dd className="mt-[2px] text-[15px]">{r.value}</dd>
                    </div>
                  ))}
                </dl>
                {g.more && <TextLink className="mt-[14px] block text-[14px]">{g.more}</TextLink>}
              </div>
            ))}
            <div className="border-t border-line py-6">
              <Button variant="outline">Загваруудыг харьцуулах</Button>
            </div>
          </div>
          <div className="sticky top-6 max-[900px]:static">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={IMG(v.img)} alt={`${title} үзүүлэлтүүд`} />
          </div>
        </div>

        <div className="mt-12 grid gap-2 text-[12px] text-muted">
          <p>{specs.shown ?? "Зурагт үзүүлсэн машин нь зөвхөн жишээ зориулалттай. Бодит загвар өөр байж болно."}</p>
          {specs.notes.map((n, i) => (
            <p key={i}>
              {i + 1} {n}
            </p>
          ))}
          <p>{CONNECTIVITY}</p>
        </div>
      </div>
    </section>
  );
}
