import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { useRouter } from "next/router";
import { AdminPage, useAdminData } from "../../components/admin/AdminShell";
import ProductForm from "../../components/admin/ProductForm";
import { ProductImage } from "../../components/site/Product";
import { Button, ErrorNote } from "../../components/ui";
import { db } from "../../lib/firebase";
import { formatWon, mostUsed, parsePrice } from "../../lib/orders";
import { toList, type Product } from "../../lib/products";
import { one } from "../../lib/query";

export default function ProductsPage() {
  const router = useRouter();
  const { orders, notify } = useAdminData();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(
    () =>
      onSnapshot(
        collection(db, "products"),
        (snap) => setProducts(
          snap.docs.map((d) => ({ ...d.data(), id: d.id }) as Product).sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0)),
        ),
        (error) => { console.error("상품을 불러오지 못했습니다:", error); setFailed(true); },
      ),
    [],
  );

  const go = (query: Record<string, string>, replace = false) =>
    router[replace ? "replace" : "push"]({ pathname: "/admin/products", query }, undefined, { shallow: true, scroll: true });
  const editId = one(router.query.edit);
  const product = products?.find((p) => p.id === editId);

  if (one(router.query.form) === "new" || (editId && product)) {
    return (
      <AdminPage narrow title={product ? "상품 고치기" : "상품 올리기"} back={{ label: "상품", onClick: () => go({}) }}>
        <ProductForm
          key={product?.id ?? "new"} product={product}
          sizeOptions={mostUsed([...(products ?? []).flatMap((p) => toList(p.sizes, p.size)), "S", "M", "L", "XL", "66", "77", "88"], 12)}
          colorOptions={mostUsed([...(products ?? []).flatMap((p) => toList(p.colors, p.color)), ...orders.map((o) => o.selectedColor)], 12)}
          onDone={(text) => { notify(text); go({}, true); }} onCancel={() => go({}, true)}
        />
      </AdminPage>
    );
  }

  return (
    <AdminPage title="상품" needsData={false}>
      <Button className="w-full text-xl" onClick={() => go({ form: "new" })}>+ 상품 올리기</Button>
      {failed && <ErrorNote>상품을 불러오지 못했어요. 화면을 새로 열어주세요.</ErrorNote>}
      {!products && !failed && <p className="p-8 text-center text-xl">불러오는 중...</p>}
      {products && editId && <p className="text-lg">이 상품을 찾지 못했어요.</p>}
      {products?.length === 0 && <p className="text-lg text-muted">아직 올린 상품이 없어요.</p>}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {products?.map((p) => {
          const price = parsePrice(p.price);
          return (
            <button key={p.id} type="button" onClick={() => go({ edit: p.id })} className="flex flex-col justify-start overflow-hidden rounded-lg border border-line bg-white text-left active:bg-surface">
              <div className={p.active === false ? "w-full opacity-50" : "w-full"}><ProductImage product={p} /></div>
              <span className="block p-3">
                <span className="block text-lg font-bold">{p.name || "이름 없음"}</span>
                <span className="block text-lg">{price ? formatWon(price) : "가격 없음"}</span>
                {p.active === false && <span className="block text-base font-bold text-brand">손님에게 안 보임</span>}
              </span>
            </button>
          );
        })}
      </div>
    </AdminPage>
  );
}
