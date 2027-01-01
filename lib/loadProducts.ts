import { collection, getDocs } from "firebase/firestore";
import { db } from "./firebase";
import type { Product } from "./products";

/** 손님에게 보이는 상품을 새로 올린 순서로 가져온다. */
export async function loadProducts(): Promise<Product[]> {
  const snap = await getDocs(collection(db, "products"));
  return snap.docs
    .map((d) => ({ ...d.data(), id: d.id }) as Product)
    .filter((product) => product.active !== false)
    .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
}
