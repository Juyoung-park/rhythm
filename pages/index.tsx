import { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { ProductCard } from "../components/site/Product";
import { BRAND } from "../lib/brand";
import { loadProducts } from "../lib/loadProducts";
import type { Product } from "../lib/products";

const STEPS = [
  { title: "문의", text: "원하는 옷과 입을 날짜를 알려주세요. 팀 단체복도 함께 상의합니다." },
  { title: "치수", text: "허리, 기장처럼 옷에 필요한 치수를 잽니다. 예전에 맞추셨다면 그 치수를 그대로 씁니다." },
  { title: "제작", text: "원단과 색을 정하고 한 벌씩 재단해 바느질합니다." },
  { title: "전달", text: "완성된 옷을 전해 드립니다. 다음 주문을 위해 치수를 보관합니다." },
];

const button = "inline-flex min-h-14 items-center justify-center rounded-md px-7 text-lg font-medium";

export default function Home() {
  const [products, setProducts] = useState<Product[] | null>(null);

  useEffect(() => {
    // 사진이 있는 상품을 앞에 보여준다.
    loadProducts()
      .then((items) => setProducts([...items].sort((a, b) => Number(!!b.imageUrl) - Number(!!a.imageUrl)).slice(0, 4)))
      .catch((error) => { console.error("상품을 불러오지 못했습니다:", error); setProducts([]); });
  }, []);

  return (
    <>
      <Head>
        <title>{`${BRAND.name} | ${BRAND.tagline}`}</title>
        <meta name="description" content={`${BRAND.name}에서 라인댄스복을 치수에 맞춰 한 벌씩 만들어 드립니다.`} />
      </Head>

      <section className="grid md:min-h-[min(680px,calc(100svh-72px))] md:grid-cols-[1.1fr_.9fr]">
        <div className="order-2 bg-ink px-5 py-12 text-white md:order-1 md:flex md:items-center md:py-20 md:pl-[max(1.25rem,calc((100vw-72rem)/2+1.25rem))] md:pr-14">
          <div className="max-w-xl">
            <h1 className="font-display text-[2.6rem] font-semibold leading-[1.18] md:text-5xl lg:text-6xl lg:leading-[1.15]">
              몸에 맞춰 짓는<br />라인댄스복
            </h1>
            <p className="mt-6 max-w-md text-lg text-white/80 md:text-xl">
              치수를 재고, 원단을 고르고, 한 벌씩 직접 바느질합니다. 한 분의 옷도 팀 단체복도 맞춰 드려요.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/products" className={`${button} bg-brand hover:bg-brand-dark`}>상품 보기</Link>
              <Link href="/consultation" className={`${button} border border-white/60 hover:bg-white/10`}>제작 문의</Link>
            </div>
          </div>
        </div>
        <div className="order-1 h-[52svh] overflow-hidden bg-surface md:order-2 md:h-auto">
          <img src="/hero.jpg" alt="빨간 집시치마를 입힌 마네킹" width={1100} height={1429} className="h-full w-full object-cover object-[50%_38%]" />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-3xl font-semibold md:text-4xl">만들고 있는 옷</h2>
          <Link href="/products" className="flex min-h-12 items-center font-medium underline underline-offset-4">상품 모두 보기</Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
          {products === null && [0, 1, 2, 3].map((i) => <div key={i} className="aspect-[4/5] bg-surface" />)}
          {products?.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
        {products?.length === 0 && <p className="text-lg text-muted">상품을 준비하고 있어요. 제작 문의로 먼저 알려주세요.</p>}
      </section>

      <section className="border-t border-line bg-surface">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="font-display text-3xl font-semibold md:text-4xl">맞춤 제작 순서</h2>
          <ol className="mt-10 grid gap-x-8 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step) => (
              <li key={step.title} className="border-t-2 border-ink pt-5">
                <h3 className="font-display text-2xl font-semibold">{step.title}</h3>
                <p className="mt-2 text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-5 py-20 md:grid-cols-2 md:items-center">
        <h2 className="font-display text-3xl font-semibold leading-snug md:text-4xl">치수를 몰라도 괜찮아요</h2>
        <div>
          <p className="text-lg text-muted">줄자 하나로 집에서 재는 방법을 그림으로 정리했어요. 어려우면 문의할 때 말씀해 주세요.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/body-measurements" className={`${button} bg-ink text-white hover:bg-black`}>치수 재는 법</Link>
            <Link href="/consultation" className={`${button} border border-ink hover:bg-surface`}>제작 문의</Link>
          </div>
        </div>
      </section>
    </>
  );
}
