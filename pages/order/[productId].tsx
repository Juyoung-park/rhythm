import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { collection, doc, getDoc, serverTimestamp, writeBatch } from "firebase/firestore";
import { ProductImage, Swatch } from "../../components/site/Product";
import { PageTitle } from "../../components/site/SiteShell";
import { Button, ErrorNote } from "../../components/ui";
import { useUser } from "../../context/UserContext";
import { db } from "../../lib/firebase";
import { formatWon, parsePrice } from "../../lib/orders";
import { toList, type Product } from "../../lib/products";
import { one } from "../../lib/query";

const NO_COLOR = "기본";

export default function OrderPage() {
  const router = useRouter();
  const { user, loading } = useUser();
  const id = one(router.query.productId);
  const [product, setProduct] = useState<Product | null>(null);
  const [problem, setProblem] = useState("");
  const [picked, setPicked] = useState("");
  const [counts, setCounts] = useState<Record<string, Record<string, number>>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const busy = useRef(false);

  useEffect(() => {
    if (!id) return;
    getDoc(doc(db, "products", id))
      .then((snap) => (snap.exists() ? setProduct({ ...snap.data(), id: snap.id } as Product) : setProblem("이 상품을 찾지 못했어요.")))
      .catch((e) => { console.error("상품을 불러오지 못했습니다:", e); setProblem("상품을 불러오지 못했어요. 잠시 후 다시 열어주세요."); });
  }, [id]);

  if (!product) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-20 text-lg">
        <p>{problem || "불러오는 중..."}</p>
        {problem && <Link href="/products" className="mt-4 inline-flex min-h-12 items-center font-medium underline underline-offset-4">상품 모두 보기</Link>}
      </div>
    );
  }

  const colors = toList(product.colors, product.color);
  const options = colors.length ? colors : [NO_COLOR];
  const sizes = toList(product.sizes, product.size);
  const sizeOptions = sizes.length ? sizes : ["맞춤"];
  const color = options.includes(picked) ? picked : options[0];
  const price = parsePrice(product.price);
  const lines = options.flatMap((c) => sizeOptions.filter((s) => counts[c]?.[s]).map((s) => ({ color: c, size: s, quantity: counts[c][s] })));
  const total = lines.reduce((sum, line) => sum + line.quantity, 0);
  const setCount = (size: string, value: number) => setCounts((prev) => ({ ...prev, [color]: { ...prev[color], [size]: value } }));

  const order = async () => {
    if (!user || !total || busy.current) return;
    if (!navigator.onLine) return setError("인터넷이 끊겨 있어요. 연결한 뒤 다시 눌러주세요.");
    busy.current = true;
    setSaving(true);
    setError("");
    try {
      const me = (await getDoc(doc(db, "users", user.uid))).data() ?? {};
      const batch = writeBatch(db);
      for (const line of lines) {
        batch.set(doc(collection(db, "orders")), {
          customerId: user.uid,
          productId: product.id,
          customerName: me.name || user.email,
          customerEmail: user.email ?? "",
          productName: product.name ?? "",
          ...(price ? { productPrice: price } : {}),
          selectedSize: line.size,
          selectedColor: line.color,
          quantity: line.quantity,
          status: "pending",
          deliveryAddress: me.address || "",
          phoneNumber: me.phone || "",
          specialRequests: "",
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      setDone(true);
      window.scrollTo(0, 0);
    } catch (e) {
      console.error("주문 실패:", e);
      setError("주문을 저장하지 못했어요. 다시 눌러주세요.");
      busy.current = false;
    } finally {
      setSaving(false);
    }
  };

  if (done) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-20">
        <PageTitle title="주문 완료" />
        <h1 className="font-display text-4xl font-semibold">주문을 받았어요</h1>
        <p className="mt-4 text-lg text-muted">{product.name} {total}벌입니다. 확인한 뒤 연락드릴게요.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={() => router.push("/my-info")}>주문 내역 보기</Button>
          <Button kind="outline" onClick={() => router.push("/products")}>다른 상품 보기</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-6 md:py-10">
      <PageTitle title={product.name ?? "상품"} />
      <Link href="/products" className="inline-flex min-h-12 items-center font-medium underline underline-offset-4">상품 모두 보기</Link>
      <div className="mt-3 grid gap-10 md:grid-cols-2 md:items-start md:gap-14">
        <div className="md:sticky md:top-24"><ProductImage product={product} eager /></div>
        <div>
          <h1 className="font-display text-3xl font-semibold leading-tight md:text-4xl">{product.name}</h1>
          {price && <p className="mt-3 text-2xl font-bold">{formatWon(price)}</p>}
          {product.description && <p className="mt-5 whitespace-pre-line text-lg text-muted">{product.description}</p>}

          {colors.length > 0 && (
            <section className="mt-9 border-t border-line pt-7">
              <h2 className="text-lg font-bold">색상</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {colors.map((name) => {
                  const count = Object.values(counts[name] ?? {}).reduce((a, b) => a + b, 0);
                  return (
                    <button key={name} type="button" aria-pressed={name === color} onClick={() => setPicked(name)}
                      className={`flex min-h-12 items-center gap-2 rounded-md border px-4 ${name === color ? "border-ink bg-ink text-white" : "border-edge bg-white hover:border-ink"}`}>
                      <Swatch name={name} />{name}{count > 0 && <b>{count}벌</b>}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          <section className="mt-9 border-t border-line pt-7">
            <h2 className="text-lg font-bold">{colors.length > 0 ? `${color} 사이즈와 수량` : "사이즈와 수량"}</h2>
            <ul className="mt-2 divide-y divide-line">
              {sizeOptions.map((size) => {
                const count = counts[color]?.[size] ?? 0;
                return (
                  <li key={size} className="flex items-center justify-between py-2 text-lg">
                    <span className="font-medium">{size}</span>
                    <span className="flex items-center gap-2">
                      <button type="button" aria-label={`${size} 한 벌 빼기`} disabled={!count} onClick={() => setCount(size, count - 1)} className="h-12 w-12 rounded-md border border-edge text-2xl disabled:opacity-30">−</button>
                      <output className="w-12 text-center font-bold">{count}</output>
                      <button type="button" aria-label={`${size} 한 벌 더하기`} onClick={() => setCount(size, count + 1)} className="h-12 w-12 rounded-md border border-edge text-2xl">+</button>
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-muted">
              정확한 치수를 적어 두시면 몸에 맞춰 만들어 드려요. <Link href="/body-measurements" className="text-ink underline underline-offset-4">치수 재는 법</Link>
            </p>
          </section>

          <section className="mt-8 rounded-lg bg-surface p-5">
            {total === 0 ? <p className="text-lg">색상과 사이즈를 골라 수량을 더해주세요.</p> : (
              <>
                <ul className="space-y-1 text-lg">
                  {lines.map((line) => <li key={`${line.color}-${line.size}`}>{line.color !== NO_COLOR && `${line.color} `}{line.size} · {line.quantity}벌</li>)}
                </ul>
                <p className="mt-3 border-t border-line pt-3 text-xl font-bold">모두 {total}벌{price && ` · ${formatWon(price * total)}`}</p>
              </>
            )}
            {error && <div className="mt-4"><ErrorNote>{error}</ErrorNote></div>}
            {user ? (
              <Button className="mt-5 w-full" disabled={!total || saving} onClick={order}>{saving ? "주문하는 중..." : "주문하기"}</Button>
            ) : !loading && (
              <Button className="mt-5 w-full" onClick={() => router.push(`/login?next=${encodeURIComponent(`/order/${product.id}`)}`)}>로그인하고 주문하기</Button>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
