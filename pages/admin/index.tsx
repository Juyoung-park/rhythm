import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AdminPage, useAdminData } from "../../components/admin/AdminShell";
import CustomerRow from "../../components/admin/CustomerRow";
import Garment from "../../components/Garment";
import { SearchInput } from "../../components/ui";
import { BRAND } from "../../lib/brand";
import { formatShortDay, inView, matchesSearch, sortCustomers, toDateKey } from "../../lib/orders";

const linkButton = "flex min-h-14 items-center justify-center rounded-lg px-5 text-lg font-bold";

export default function AdminHome() {
  const { customers, orders, consultations, grouped, ownerOf } = useAdminData();
  const [search, setSearch] = useState("");
  const now = new Date();
  const today = toDateKey(now);

  const sorted = useMemo(() => sortCustomers(customers, grouped), [customers, grouped]);
  const found = search.trim() ? sorted.filter((c) => matchesSearch(c, search)) : [];
  const making = orders
    .filter((o) => inView(o, "pending") || inView(o, "processing"))
    .sort((a, b) => (a.dueDate || "9999").localeCompare(b.dueDate || "9999"));

  const tiles = [
    { label: "새 주문", count: orders.filter((o) => inView(o, "pending")).length, href: "/admin/orders?s=pending" },
    { label: "제작 중", count: orders.filter((o) => inView(o, "processing")).length, href: "/admin/orders?s=processing" },
    { label: "받을 돈", count: orders.filter((o) => inView(o, "unpaid")).length, href: "/admin/orders?s=unpaid" },
    { label: "새 상담", count: consultations.filter((c) => (c.status ?? "pending") === "pending").length, href: "/admin/consultations" },
  ];

  return (
    <AdminPage title="홈" bare>
      <div>
        <div className="relative -mx-4 h-72 overflow-hidden bg-rose md:h-80">
          <Image src="/hero.jpg" alt="" fill priority sizes="100vw" className="object-cover object-[0_18%]" />
          <div className="absolute right-4 top-6 bg-white/85 px-4 py-3 text-right md:right-8">
            <p className="font-display text-xl font-semibold">{BRAND.name}</p>
            <p className="mt-1 font-display text-4xl font-semibold">{now.getMonth() + 1}월 {now.getDate()}일</p>
            <p className="text-lg">{now.toLocaleDateString("ko-KR", { weekday: "long" })}</p>
          </div>
        </div>
        <section className="relative -mt-16 space-y-3 bg-brand p-5 text-ink md:mx-auto md:max-w-3xl">
          <h2 className="font-display text-2xl font-semibold text-white">어느 손님 주문인가요?</h2>
          <SearchInput label="손님 찾기" value={search} onChange={setSearch} placeholder="이름이나 소속" />
          {search.trim() && (
            <div className="bg-white px-2 pb-2">
              {found.slice(0, 5).map((c) => <CustomerRow key={c.id} customer={c} last={grouped.get(c.id)?.[0]} />)}
              {found.length > 5 && (
                <Link href={`/admin/customers?q=${encodeURIComponent(search)}`} className="flex min-h-14 items-center justify-center text-lg font-bold underline underline-offset-4">찾은 손님 {found.length}명 모두 보기</Link>
              )}
              {found.length === 0 && <p className="p-3 text-lg">찾는 손님이 없어요. 새 손님으로 적어주세요.</p>}
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Link href="/admin/customers" className={`${linkButton} bg-white text-brand`}>손님 목록</Link>
            <Link href="/admin/customers?form=customer" className={`${linkButton} border border-white text-white`}>+ 새 손님</Link>
          </div>
        </section>
      </div>

      <section aria-label="할 일" className="grid grid-cols-4 border-b border-ink pb-3">
        {tiles.map((tile) => (
          <Link key={tile.label} href={tile.href} className="active:bg-surface">
            <span className={`block font-display text-4xl font-semibold ${tile.count ? "text-brand" : "text-muted"}`}>{tile.count}</span>
            <span className="block text-base">{tile.label}</span>
          </Link>
        ))}
      </section>

      <section>
        <h2 className="mb-3 font-display text-2xl font-semibold">만들 옷 {making.length}벌</h2>
        {making.length === 0 ? <p className="bg-surface p-5 text-lg text-muted">지금 만들 옷이 없어요. 주문을 받으면 여기에 걸려요.</p> : (
          <div className="relative -mx-4 bg-rose md:mx-0">
            <div aria-hidden="true" className="absolute inset-x-0 top-6 h-1.5 bg-[#b98a52]" />
            <ul className="relative flex gap-2 overflow-x-auto px-4 pb-4 pt-5">
              {making.slice(0, 20).map((order) => {
                const owner = ownerOf.get(order.id);
                const late = !!order.dueDate && order.dueDate < today;
                return (
                  <li key={order.id} className="w-32 shrink-0">
                    <Link href={owner ? `/admin/customers?c=${encodeURIComponent(owner)}` : "/admin/orders"} className="flex flex-col items-center text-center">
                      <Garment name={order.productName} color={order.selectedColor} className="h-36" />
                      <span className="mt-2 font-display text-xl font-semibold">{order.customerName || "이름 없음"}</span>
                      <span className="text-base leading-snug">{order.productName}</span>
                      <span className={`text-base ${late || order.dueDate === today ? "font-bold text-brand" : "text-muted"}`}>
                        {order.dueDate ? order.dueDate === today ? "오늘까지" : `${formatShortDay(order.dueDate)}${late ? " 지남" : "까지"}` : "날짜 없음"}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-2 font-display text-2xl font-semibold">최근 주문한 손님</h2>
        <div className="border-t border-line md:grid md:grid-cols-2 md:gap-x-8">
          {sorted.filter((c) => grouped.has(c.id)).slice(0, 6).map((c) => <CustomerRow key={c.id} customer={c} last={grouped.get(c.id)?.[0]} />)}
        </div>
      </section>
    </AdminPage>
  );
}
