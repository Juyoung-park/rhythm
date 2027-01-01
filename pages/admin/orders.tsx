import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { AdminPage, useAdminData } from "../../components/admin/AdminShell";
import OrderCard from "../../components/admin/OrderCard";
import { Button, SearchInput } from "../../components/admin/ui";
import { byNewest, inView, normalizeStatus, ORDER_VIEWS, VIEW_LABEL, type Order, type OrderView } from "../../lib/orders";
import { one } from "../../lib/query";

const PAGE = 20;
const squash = (value: unknown) => String(value ?? "").replace(/\s/g, "").toLowerCase();

export default function OrdersPage() {
  const router = useRouter();
  const { orders, ownerOf, changeOrder } = useAdminData();
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const [working, setWorking] = useState("");

  const asked = one(router.query.s) as OrderView;
  const view = ORDER_VIEWS.includes(asked) ? asked : "pending";
  const sorted = useMemo(() => [...orders].sort(byNewest), [orders]);
  const query = squash(search);
  const shown = sorted.filter((o) => inView(o, view) && (!query || squash(`${o.customerName}${o.productName}${o.selectedColor}`).includes(query)));

  const change = async (order: Order, changes: Parameters<typeof changeOrder>[1], text: string) => {
    setWorking(order.id);
    await changeOrder(order, changes, text);
    setWorking("");
  };

  return (
    <AdminPage title="주문 현황">
      <nav aria-label="주문 나누어 보기" className="flex flex-wrap gap-2">
        {ORDER_VIEWS.map((v) => (
          <Link
            key={v} href={`/admin/orders?s=${v}`} replace shallow onClick={() => setLimit(PAGE)} aria-current={v === view ? "true" : undefined}
            className={`flex min-h-12 items-center rounded-xl border-2 px-4 text-lg ${v === view ? "border-purple-700 bg-purple-100 font-bold text-purple-900" : "border-gray-300 bg-white"}`}
          >
            {VIEW_LABEL[v]} {orders.filter((o) => inView(o, v)).length}
          </Link>
        ))}
      </nav>
      <SearchInput label="주문 찾기" value={search} placeholder="손님 이름이나 옷" onChange={(value) => { setSearch(value); setLimit(PAGE); }} />
      {shown.length === 0 && <p className="text-lg text-gray-600">{query ? "찾는 주문이 없어요." : `${VIEW_LABEL[view]}에 해당하는 주문이 없어요.`}</p>}
      <div className="grid items-start gap-4 md:grid-cols-2">
        {shown.slice(0, limit).map((order) => {
          const status = normalizeStatus(order.status);
          const owner = ownerOf.get(order.id);
          const off = working === order.id;
          const canPay = !order.paid && status !== "cancelled" && (status !== "completed" || order.paid === false);
          return (
            <OrderCard
              key={order.id} order={order}
              title={owner
                ? <Link href={`/admin/customers?c=${encodeURIComponent(owner)}`} className="mb-1 flex min-h-12 items-center text-2xl font-bold text-purple-800 underline underline-offset-4">{order.customerName || "이름 없음"}</Link>
                : <p className="mb-1 flex min-h-12 items-center text-2xl font-bold">{order.customerName || "이름 없음"}</p>}
            >
              <div className="mt-4 flex flex-wrap gap-3 empty:hidden">
                {status === "pending" && <Button disabled={off} className="flex-1 whitespace-nowrap" onClick={() => change(order, { status: "processing" }, "제작 중으로 바꿨어요.")}>제작 시작</Button>}
                {status === "processing" && <Button disabled={off} className="flex-1 whitespace-nowrap" onClick={() => change(order, { status: "completed" }, "전달 완료로 바꿨어요.")}>전달했어요</Button>}
                {canPay && <Button kind="outline" disabled={off} className="flex-1 whitespace-nowrap" onClick={() => change(order, { paid: true }, "돈 받음으로 바꿨어요.")}>돈 받았어요</Button>}
                {status === "pending" && <Button kind="danger" disabled={off} className="whitespace-nowrap" onClick={() => change(order, { status: "cancelled" }, "주문을 취소했어요.")}>취소</Button>}
                {owner && <Link href={`/admin/customers?c=${encodeURIComponent(owner)}&form=edit&o=${order.id}`} className="flex min-h-14 items-center px-2 text-lg font-bold text-purple-700 underline underline-offset-4">고치기</Link>}
              </div>
            </OrderCard>
          );
        })}
      </div>
      {shown.length > limit && <Button kind="outline" className="w-full" onClick={() => setLimit(limit + PAGE)}>더 보기</Button>}
    </AdminPage>
  );
}
