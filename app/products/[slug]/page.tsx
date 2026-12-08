import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductPage } from "@/components/ProductPage";
import { getModel, models } from "@/data/models";

// Database байхгүй — бүх загварын хуудсыг build үед static-аар үүсгэнэ.
export const dynamicParams = false;

export function generateStaticParams() {
  return models.map((m) => ({ slug: m.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const model = getModel((await params).slug);
  return { title: model ? `${model.name} – Цахилгаан дунд оврын SUV` : undefined };
}

export default async function ProductRoute({ params }: Props) {
  const model = getModel((await params).slug);
  if (!model) notFound();
  return <ProductPage slug={model.slug} />;
}
