import Link from "next/link";
import { formatWon, parsePrice } from "../../lib/orders";
import { swatches, toList, type Product } from "../../lib/products";

export function Swatch({ name, size = "h-5 w-5" }: { name: string; size?: string }) {
  const [first, second] = swatches(name);
  if (!first) return null;
  return (
    <span aria-hidden="true" className={`inline-block shrink-0 rounded-full border border-black/20 ${size}`}
      style={{ background: second ? `linear-gradient(135deg, ${first} 50%, ${second} 50%)` : first }} />
  );
}

/** 사진이 아직 없는 상품은 옷 모양 그림으로 보여준다. */
function Garment({ product }: { product: Product }) {
  const color = toList(product.colors, product.color).map((name) => swatches(name)[0]).find(Boolean) ?? "#c8163a";
  const skirt = (product.category === "bottom" && !/^[^+]*(바지|팬츠)/.test(product.name ?? "")) || /치마|스커트/.test(product.name ?? "");
  const pants = !skirt && /바지|팬츠/.test(product.name ?? "");
  const tiers = /2단/.test(product.name ?? "");
  return (
    <svg viewBox="0 0 200 250" aria-hidden="true" className="h-full w-full">
      {skirt ? (
        <g>
          <path d="M66 62h68l6 24H60z" fill={color} />
          <path d="M60 84h80c10 26 20 48 28 74-9 10-17 9-24 0-7 12-16 12-23 1-7 12-16 12-22 0-7 11-16 11-22-1-7 11-16 11-22 0-7 9-15 9-23 0 8-26 18-48 28-74z" fill={color} />
          {tiers && <path d="M53 102h94c12 26 22 52 30 80-9 10-18 9-25 0-8 13-18 13-26 0-8 13-17 13-26 0-8 13-18 13-26 0-8 13-18 13-26 0-7 9-16 10-25 0 8-28 18-54 30-80z" fill={color} />}
          <g fill="#000" opacity=".16">
            <path d="M60 84h80l2 6H58z" />
            {tiers && <path d="M32 158c9 9 17 9 23 0 6 11 15 11 22 0 6 12 15 12 22 1 6 12 15 12 22 0 7 11 16 11 23-1 7 9 15 10 24 0l3 8c-50 18-96 18-142 0z" />}
            <path d="M78 92l-16 66 9 6 14-72zM104 92l4 68 9-2-6-66zM124 92l18 66 8-4-20-62z" />
          </g>
        </g>
      ) : pants ? (
        <g>
          <path d="M66 46h68l20 158h-44l-10-96-10 96H46z" fill={color} />
          <path d="M66 46h68l1 10H65zM98 108h4l-2 20z" fill="#000" opacity=".16" />
        </g>
      ) : (
        <g>
          <path d="M72 52c14 16 42 16 56 0l26 12 22 62-24 10-12-32 4 94c-28 8-60 8-88 0l4-94-12 32-24-10 22-62z" fill={color} />
          <path d="M72 52c14 16 42 16 56 0l-5-2c-12 11-34 11-46 0zM60 104l4-20 3 110-11 4zM140 104l-4-20-3 110 11 4z" fill="#000" opacity=".16" />
        </g>
      )}
    </svg>
  );
}

export function ProductImage({ product, eager }: { product: Product; eager?: boolean }) {
  return (
    <div className="relative aspect-[4/5] overflow-hidden bg-surface">
      {product.imageUrl ? (
        <img src={product.imageUrl} alt={`${product.name ?? "상품"} 사진`} loading={eager ? undefined : "lazy"} className="h-full w-full object-cover" />
      ) : (
        <>
          <Garment product={product} />
          <span className="absolute inset-x-0 bottom-3 text-center text-sm text-muted">사진 준비 중</span>
        </>
      )}
    </div>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const price = parsePrice(product.price);
  const colors = toList(product.colors, product.color).filter((name) => swatches(name).length);
  return (
    <Link href={`/order/${product.id}`} className="group block">
      <ProductImage product={product} />
      <h3 className="mt-4 text-lg font-medium leading-snug underline-offset-4 group-hover:underline">{product.name || "이름 없음"}</h3>
      {price && <p className="mt-1 text-lg font-bold">{formatWon(price)}</p>}
      {colors.length > 0 && (
        <p className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="sr-only">색상 {colors.join(", ")}</span>
          {colors.slice(0, 8).map((name) => <Swatch key={name} name={name} size="h-4 w-4" />)}
        </p>
      )}
    </Link>
  );
}
