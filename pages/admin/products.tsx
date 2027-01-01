import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { useRouter } from "next/router";
import { AdminPage, useAdminData } from "../../components/admin/AdminShell";
import ProductForm, { type Product } from "../../components/admin/ProductForm";
import { Button, ErrorNote } from "../../components/admin/ui";
import { db } from "../../lib/firebase";
import { formatWon, mostUsed, parsePrice } from "../../lib/orders";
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
          sizeOptions={mostUsed([...(products ?? []).flatMap((p) => p.sizes ?? []), "S", "M", "L", "XL", "66", "77", "88"], 12)}
          colorOptions={mostUsed([...(products ?? []).flatMap((p) => p.colors ?? []), ...orders.map((o) => o.selectedColor)], 12)}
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
      {products?.length === 0 && <p className="text-lg text-gray-600">아직 올린 상품이 없어요.</p>}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {products?.map((p) => {
          const price = parsePrice(p.price);
          return (
            <button key={p.id} type="button" onClick={() => go({ edit: p.id })} className="overflow-hidden rounded-2xl border-2 border-gray-200 bg-white text-left active:bg-purple-50">
              {p.imageUrl ? <img src={p.imageUrl} alt="" loading="lazy" className={`aspect-[4/5] w-full object-cover ${p.active === false ? "opacity-50" : ""}`} />
                : <span className="flex aspect-[4/5] items-center justify-center bg-gray-100 text-lg text-gray-600">사진 없음</span>}
              <span className="block p-3">
                <span className="block text-lg font-bold">{p.name || "이름 없음"}</span>
                <span className="block text-lg">{price ? formatWon(price) : "가격 없음"}</span>
                {p.active === false && <span className="block text-base font-bold text-red-700">손님에게 안 보임</span>}
              </span>
            </button>
          );
        })}
      </div>
    </AdminPage>
  );
}
