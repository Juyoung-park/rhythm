import { useMemo, useState } from "react";
import Link from "next/link";
import { AdminPage, useAdminData } from "../../components/admin/AdminShell";
import CustomerRow from "../../components/admin/CustomerRow";
import { Card, SearchInput } from "../../components/admin/ui";
import { formatDay, inView, matchesSearch, sortCustomers, toDateKey } from "../../lib/orders";

const linkButton = "flex min-h-14 items-center justify-center rounded-2xl px-5 text-lg font-bold";

export default function AdminHome() {
  const { customers, orders, consultations, grouped, ownerOf } = useAdminData();
  const [search, setSearch] = useState("");
  const now = new Date();
  const today = toDateKey(now);

  const sorted = useMemo(() => sortCustomers(customers, grouped), [customers, grouped]);
  const found = search.trim() ? sorted.filter((c) => matchesSearch(c, search)) : [];
  const due = orders
    .filter((o) => o.dueDate && (inView(o, "pending") || inView(o, "processing")))
    .sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""));

  const tiles = [
    { label: "새 주문", count: orders.filter((o) => inView(o, "pending")).length, href: "/admin/orders?s=pending" },
    { label: "제작 중", count: orders.filter((o) => inView(o, "processing")).length, href: "/admin/orders?s=processing" },
    { label: "돈 받을 주문", count: orders.filter((o) => inView(o, "unpaid")).length, href: "/admin/orders?s=unpaid" },
    { label: "새 상담", count: consultations.filter((c) => (c.status ?? "pending") === "pending").length, href: "/admin/consultations" },
  ];

  return (
    <AdminPage title="홈">
      <p className="text-lg text-gray-700">{formatDay(today)} {now.toLocaleDateString("ko-KR", { weekday: "long" })}</p>

      <Card className="space-y-3 !border-purple-300 !bg-purple-50">
        <h2 className="text-xl font-bold">어느 손님 주문인가요?</h2>
        <SearchInput label="손님 찾기" value={search} onChange={setSearch} placeholder="이름이나 소속" />
        {search.trim() ? (
          <div className="space-y-2">
            {found.slice(0, 5).map((c) => <CustomerRow key={c.id} customer={c} last={grouped.get(c.id)?.[0]} />)}
            {found.length > 5 && (
              <Link href={`/admin/customers?q=${encodeURIComponent(search)}`} className={`${linkButton} border-2 border-gray-300 bg-white`}>찾은 손님 {found.length}명 모두 보기</Link>
            )}
            {found.length === 0 && <p className="text-lg">찾는 손님이 없어요. 새 손님으로 적어주세요.</p>}
          </div>
        ) : null}
        <div className="grid grid-cols-2 gap-3">
          <Link href="/admin/customers" className={`${linkButton} bg-purple-700 text-white`}>손님 목록</Link>
          <Link href="/admin/customers?form=customer" className={`${linkButton} border-2 border-purple-700 bg-white text-purple-800`}>+ 새 손님</Link>
        </div>
      </Card>

      <section>
        <h2 className="mb-3 text-xl font-bold">할 일</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {tiles.map((tile) => (
            <Link key={tile.label} href={tile.href} className="rounded-2xl border-2 border-gray-200 bg-white p-4 active:bg-purple-50">
              <span className="block text-lg">{tile.label}</span>
              <span className={`text-3xl font-bold ${tile.count ? "text-purple-800" : "text-gray-500"}`}>{tile.count}건</span>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="space-y-3">
          <h2 className="text-xl font-bold">곧 완성할 주문</h2>
          {due.length === 0 && <p className="text-lg text-gray-600">완성 예정일을 적은 주문이 여기에 나와요.</p>}
          {due.slice(0, 5).map((order) => {
            const owner = ownerOf.get(order.id);
            return (
              <Link key={order.id} href={owner ? `/admin/customers?c=${encodeURIComponent(owner)}` : "/admin/orders"} className="block rounded-2xl border-2 border-gray-200 bg-white p-4 active:bg-purple-50">
                <span className="text-xl font-bold">{order.customerName || "이름 없음"}</span>
                <span className="ml-2 text-lg text-gray-700">{order.productName}</span>
                <span className={`block text-base ${order.dueDate! < today ? "font-bold text-red-700" : "text-gray-600"}`}>
                  {formatDay(order.dueDate!)}{order.dueDate! < today ? " · 날짜가 지났어요" : order.dueDate === today ? " · 오늘" : ""}
                </span>
              </Link>
            );
          })}
        </section>
        <section className="space-y-3">
          <h2 className="text-xl font-bold">최근 주문한 손님</h2>
          {sorted.filter((c) => grouped.has(c.id)).slice(0, 5).map((c) => <CustomerRow key={c.id} customer={c} last={grouped.get(c.id)?.[0]} />)}
        </section>
      </div>
    </AdminPage>
  );
}
