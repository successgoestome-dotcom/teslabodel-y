import { ProductPage } from "@/components/ProductPage";
import { DEFAULT_SLUG } from "@/data/models";

export default function Home() {
  return <ProductPage slug={DEFAULT_SLUG} />;
}
