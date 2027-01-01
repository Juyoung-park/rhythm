import Link from "next/link";
import { formatDay, orderDay, type Customer, type Order } from "../../lib/orders";

export default function CustomerRow({ customer, last, current }: { customer: Customer; last?: Order; current?: boolean }) {
  return (
    <Link
      href={`/admin/customers?c=${encodeURIComponent(customer.id)}`}
      className={`block rounded-lg border p-4 active:bg-surface ${current ? "border-ink bg-surface" : "border-line bg-white"}`}
    >
      <span className="text-xl font-bold">{customer.name || "이름 없음"}</span>
      {customer.organization && <span className="ml-2 text-lg text-muted">{customer.organization}</span>}
      <span className="block text-base text-muted">{last ? `${formatDay(orderDay(last))} · ${last.productName ?? ""}` : "주문 없음"}</span>
    </Link>
  );
}
