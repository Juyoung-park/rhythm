import type { ReactNode } from "react";
import { cleanMeasurements, formatDay, formatPhone, formatShortDay, formatWon, normalizeStatus, orderDay, paidLabel, parsePrice, type Order } from "../../lib/orders";
import Garment from "../Garment";
import MeasureTable from "../MeasureTable";
import { StatusBadge } from "../ui";

export default function OrderCard({ order, title, children }: { order: Order; title?: ReactNode; children?: ReactNode }) {
  const price = parsePrice(order.productPrice);
  const quantity = order.quantity || 1;
  const measures = cleanMeasurements(order.measurements);
  const measured = Object.keys(measures).length > 0;
  const active = normalizeStatus(order.status) !== "cancelled";
  return (
    <article className={`border border-line bg-white ${active ? "" : "opacity-70"}`}>
      <div className="flex items-stretch">
        <div className="flex w-32 shrink-0 items-center justify-center bg-rose py-4">
          <Garment name={order.productName} color={order.selectedColor} className="h-36" />
        </div>
        <div className="min-w-0 flex-1 p-4">
          {title}
          <div className="flex flex-wrap items-center justify-between gap-x-2">
            <p className="text-base text-muted">{formatDay(orderDay(order))}</p>
            <StatusBadge status={order.status} />
          </div>
          <h3 className="mt-1 break-words font-display text-xl font-semibold">
            {order.productName || "옷 이름 없음"}
          </h3>
          {order.selectedColor && <p className="break-words text-lg">{order.selectedColor}</p>}
          <p className="mt-1 text-lg">
            {[!measured && order.selectedSize && `사이즈 ${order.selectedSize}`, `${quantity}벌`].filter(Boolean).join(" · ")}
          </p>
          {price && <p className="text-lg font-bold">{formatWon(price * quantity)}</p>}
          {order.dueDate && <p className="text-lg">완료 요청 {formatShortDay(order.dueDate)}</p>}
          {order.shippedDate && <p className="text-lg">출고 {formatShortDay(order.shippedDate)}</p>}
          {active && order.paid !== undefined && (
            <p className={`text-lg font-bold ${order.paid ? "text-green-800" : "text-brand"}`}>{paidLabel(order.paid)}</p>
          )}
        </div>
      </div>
      <div className="space-y-3 border-t border-line px-4 py-3 empty:hidden">
        {order.specialRequests && <p className="whitespace-pre-wrap break-words text-xl font-bold">{order.specialRequests}</p>}
        {measured && <MeasureTable values={measures} size={order.selectedSize} />}
        {order.deliveryAddress && <p className="text-lg">배송지 {order.deliveryAddress}</p>}
        {title && formatPhone(order.customerPhone ?? order.phoneNumber) && (
          <p className="text-lg">전화 {formatPhone(order.customerPhone ?? order.phoneNumber)}</p>
        )}
        {children}
      </div>
    </article>
  );
}
