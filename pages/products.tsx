import { useEffect, useState } from "react";
import { ProductCard } from "../components/site/Product";
import { SitePage } from "../components/site/SiteShell";
import { Chips, ErrorNote, SearchInput } from "../components/ui";
import { loadProducts } from "../lib/loadProducts";
import type { Product } from "../lib/products";

const CATEGORIES: Record<string, string> = { all: "전체", dress: "원피스", top: "상의", bottom: "하의", accessory: "소품" };
const SORTS = { featured: "추천순", newest: "새로 나온 순", low: "낮은 가격순", high: "높은 가격순", name: "이름순" };

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<keyof typeof SORTS>("featured");

  useEffect(() => {
    loadProducts().then(setProducts).catch((error) => { console.error("상품을 불러오지 못했습니다:", error); setFailed(true); });
  }, []);

  const used = Object.keys(CATEGORIES).filter((key) => key === "all" || products?.some((p) => p.category === key));
  const query = search.replace(/\s/g, "").toLowerCase();
  const shown = (products ?? [])
    .filter((p) => (category === "all" || p.category === category) && `${p.name ?? ""}${p.description ?? ""}`.replace(/\s/g, "").toLowerCase().includes(query))
    .sort((a, b) =>
      sort === "low" ? (a.price ?? 0) - (b.price ?? 0) : sort === "high" ? (b.price ?? 0) - (a.price ?? 0)
        : sort === "name" ? (a.name ?? "").localeCompare(b.name ?? "", "ko")
        : sort === "featured" ? Number(!!b.imageUrl) - Number(!!a.imageUrl) : 0);

  return (
    <SitePage title="상품" intro="모든 옷은 주문을 받은 뒤 치수에 맞춰 만듭니다.">
      <div className="flex flex-col gap-4 border-b border-line pb-6 md:flex-row md:items-center md:justify-between">
        <Chips label="종류" options={used.map((key) => CATEGORIES[key])} value={CATEGORIES[category]} onPick={(label) => setCategory(used.find((key) => CATEGORIES[key] === label)!)} />
        <div className="flex gap-3">
          <div className="min-w-0 flex-1 md:w-64"><SearchInput label="상품 찾기" value={search} onChange={setSearch} placeholder="상품 찾기" /></div>
          <select aria-label="정렬" value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORTS)} className="min-h-14 rounded-md border border-edge bg-white px-3">
            {Object.entries(SORTS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </div>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
        {!products && !failed && [0, 1, 2, 3].map((i) => <div key={i} className="aspect-[4/5] bg-surface" />)}
        {shown.map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
      {failed && <ErrorNote>상품을 불러오지 못했어요. 잠시 후 화면을 새로 열어주세요.</ErrorNote>}
      {products && shown.length === 0 && <p className="py-10 text-lg text-muted">{products.length ? "찾는 상품이 없어요." : "상품을 준비하고 있어요."}</p>}
    </SitePage>
  );
}
