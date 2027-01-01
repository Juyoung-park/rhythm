import type { ReactNode } from "react";
import { cleanMeasurements, formatDay, formatPhone, formatWon, normalizeStatus, orderDay, parsePrice, type Order } from "../../lib/orders";
import MeasureTable from "../MeasureTable";
import { StatusBadge } from "../ui";

export default function OrderCard({ order, title, children }: { order: Order; title?: ReactNode; children?: ReactNode }) {
  const price = parsePrice(order.productPrice);
  const quantity = order.quantity || 1;
  const measures = cleanMeasurements(order.measurements);
  const measured = Object.keys(measures).length > 0;
  const active = normalizeStatus(order.status) !== "cancelled";
  return (
    <article className={`rounded-lg border border-line bg-white p-4 ${active ? "" : "opacity-70"}`}>
      {title}
      <div className="flex items-start justify-between gap-2">
        <p className="text-base text-muted">{formatDay(orderDay(order))}</p>
        <StatusBadge status={order.status} />
      </div>
      <h3 className="mt-1 break-words text-xl font-bold">
        {order.productName || "옷 이름 없음"}{order.selectedColor && ` · ${order.selectedColor}`}
      </h3>
      {measured && <div className="mt-3"><MeasureTable values={measures} size={order.selectedSize} /></div>}
      {order.specialRequests && (
        <p className="mt-2 whitespace-pre-wrap break-words rounded-md bg-surface p-3 text-xl font-bold">{order.specialRequests}</p>
      )}
      <p className="mt-2 text-lg">
        {[!measured && order.selectedSize && `사이즈 ${order.selectedSize}`, `${quantity}벌`, price && formatWon(price * quantity)].filter(Boolean).join(" · ")}
      </p>
      {order.deliveryAddress && <p className="text-lg">배송지 {order.deliveryAddress}</p>}
      {title && formatPhone(order.customerPhone ?? order.phoneNumber) && (
        <p className="text-lg">전화 {formatPhone(order.customerPhone ?? order.phoneNumber)}</p>
      )}
      {order.dueDate && <p className="text-lg">완성 예정 {formatDay(order.dueDate)}</p>}
      {active && order.paid !== undefined && (
        <p className={`text-lg font-bold ${order.paid ? "text-green-800" : "text-brand"}`}>{order.paid ? "돈 받음" : "돈 아직 안 받음"}</p>
      )}
      {children}
    </article>
  );
}
