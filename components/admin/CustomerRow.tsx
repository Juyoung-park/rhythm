import Link from "next/link";
import { formatDay, orderDay, type Customer, type Order } from "../../lib/orders";
import Garment from "../Garment";

/** 손님 한 줄. 마지막에 주문한 옷 그림으로 누구인지 떠올리기 쉽게 한다. */
export default function CustomerRow({ customer, last, current }: { customer: Customer; last?: Order; current?: boolean }) {
  const soft = current ? "text-white/85" : "text-muted";
  return (
    <Link
      href={`/admin/customers?c=${encodeURIComponent(customer.id)}`} aria-current={current ? "true" : undefined}
      className={`flex items-center gap-3 border-b border-line px-2 py-3 ${current ? "bg-brand text-white" : "active:bg-surface"}`}
    >
      <span className={`flex h-16 w-14 shrink-0 items-center justify-center ${last ? "bg-rose" : "bg-surface"}`}>
        {last && <Garment name={last.productName} color={last.selectedColor} className="h-14" />}
      </span>
      <span className="min-w-0">
        <span className="font-display text-xl font-semibold">{customer.name || "이름 없음"}</span>
        {customer.organization && <span className={`ml-2 text-base ${soft}`}>{customer.organization}</span>}
        <span className={`block text-base ${soft}`}>{last ? `${formatDay(orderDay(last))} · ${last.productName ?? ""}` : "주문 없음"}</span>
      </span>
    </Link>
  );
}
