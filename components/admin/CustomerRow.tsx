import Link from "next/link";
import { formatDay, orderDay, type Customer, type Order } from "../../lib/orders";

export default function CustomerRow({ customer, last, current }: { customer: Customer; last?: Order; current?: boolean }) {
  return (
    <Link
      href={`/admin/customers?c=${encodeURIComponent(customer.id)}`}
      className={`block rounded-2xl border-2 p-4 active:bg-purple-50 ${current ? "border-purple-700 bg-purple-50" : "border-gray-200 bg-white"}`}
    >
      <span className="text-xl font-bold">{customer.name || "이름 없음"}</span>
      {customer.organization && <span className="ml-2 text-lg text-gray-700">{customer.organization}</span>}
      <span className="block text-base text-gray-600">{last ? `${formatDay(orderDay(last))} · ${last.productName ?? ""}` : "주문 없음"}</span>
    </Link>
  );
}
