import { useRef, useState } from "react";
import { cleanMeasurements, formatPhone, formatWon, parsePrice, type Customer, type Order } from "../../lib/orders";
import Garment from "../Garment";
import MeasureFigure from "../MeasureFigure";
import { Button } from "../ui";
import OrderCard from "./OrderCard";

interface Props {
  customer: Customer;
  /** 최근 주문부터 */
  history: Order[];
  onShowGroup: () => void;
  onEditCustomer: () => void;
  onOrder: (form: "new" | "again" | "edit", order?: Order) => void;
}

const FEW = 9;

/** 손님 한 사람의 화면: 몸 그림 위의 치수, 지난 옷, 그리고 늘 보이는 주문 단추. */
export default function CustomerDetail({ customer, history, onShowGroup, onEditCustomer, onOrder }: Props) {
  const [pickedId, setPickedId] = useState("");
  const [all, setAll] = useState(false);
  const closet = useRef<HTMLElement>(null);
  const picked = history.find((o) => o.id === pickedId) ?? history[0];
  const phone = formatPhone(customer.phone);
  const measures = cleanMeasurements(customer);
  const measured = Object.keys(measures).length > 0;
  const price = parsePrice(picked?.productPrice);

  return (
    <div>
      <header className="flex items-center gap-3 border-b border-ink pb-4">
        <div className="min-w-0 flex-1">
          <h2 className="break-words font-display text-3xl font-semibold">{customer.name}</h2>
          {customer.organization && (
            <button type="button" className="min-h-12 text-left text-lg text-muted underline decoration-1 underline-offset-4" onClick={onShowGroup}>
              {customer.organization} 모두 보기
            </button>
          )}
        </div>
        {phone && (
          <a href={`tel:${phone}`} aria-label={`${phone} 전화하기`} className="flex h-16 w-16 shrink-0 flex-col items-center justify-center border border-edge text-base font-bold active:bg-surface">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A15 15 0 0 1 4 5a1 1 0 0 1 1-1Z" /></svg>
            전화
          </a>
        )}
        {customer.size && (
          <p className="flex min-h-16 min-w-16 shrink-0 flex-col items-center justify-center bg-brand px-3 py-1 text-white">
            <span className="text-sm leading-tight">사이즈</span>
            <strong className="font-display text-2xl font-semibold leading-tight">{customer.size}</strong>
          </p>
        )}
      </header>

      <div className="xl:grid xl:grid-cols-2 xl:gap-8">
        <section aria-label="치수" className="pt-5">
          {measured ? <MeasureFigure values={measures} /> : (
            <div className="bg-surface p-6 text-center">
              <p className="text-lg text-muted">저장된 치수가 없어요.</p>
              <Button kind="outline" className="mt-3" onClick={onEditCustomer}>치수 적기</Button>
            </div>
          )}
          {customer.address && <p className="mt-3 text-lg"><b>주소</b> {customer.address}</p>}
          {customer.additionalInfo && <p className="mt-3 whitespace-pre-wrap bg-surface p-3 text-lg">{customer.additionalInfo}</p>}
          <Button kind="plain" className="!px-0" onClick={onEditCustomer}>손님 정보 고치기</Button>
        </section>

        <section ref={closet} className="scroll-mt-20 pb-6 pt-3 xl:pt-5">
          <h3 className="mb-3 font-display text-2xl font-semibold">지난 주문 {history.length}건</h3>
          {!picked && <p className="text-lg">아직 주문이 없어요.</p>}
          {picked && (
            <OrderCard order={picked}>
              <Button kind="plain" className="!px-0" onClick={() => onOrder("edit", picked)}>이 주문 고치기</Button>
            </OrderCard>
          )}
          {history.length > 1 && (
            <ul aria-label="지난 옷 고르기" className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-3">
              {(all ? history : history.slice(0, FEW)).map((order) => {
                const current = order.id === picked?.id;
                return (
                  <li key={order.id}>
                    <button
                      type="button" aria-pressed={current}
                      onClick={() => { setPickedId(order.id); closet.current?.scrollIntoView(); }}
                      className={`flex h-full w-full flex-col items-center border-2 px-1 pb-2 pt-3 text-center ${current ? "border-brand bg-rose" : "border-transparent bg-surface active:bg-rose"}`}
                    >
                      <Garment name={order.productName} color={order.selectedColor} className="h-20" />
                      <span className="mt-2 break-words text-base font-bold leading-snug">{order.productName || "이름 없음"}</span>
                      <span className="break-words text-base leading-snug text-muted">{order.selectedColor || "색상 모름"}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {!all && history.length > FEW && <Button kind="outline" className="mt-3 w-full" onClick={() => setAll(true)}>지난 옷 {history.length - FEW}벌 더 보기</Button>}
        </section>
      </div>

      <div className="sticky bottom-0 z-10 -mx-4 border-t border-ink bg-white px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
        {picked && (
          <p className="mb-2 flex justify-between gap-3 text-base">
            <span className="min-w-0 truncate"><b>고른 옷</b> {picked.productName}{picked.selectedColor && `, ${picked.selectedColor}`}</span>
            {price && <span className="shrink-0 text-muted">{formatWon(price)}</span>}
          </p>
        )}
        <div className="flex gap-3">
          {picked && <Button className="flex-[3] !px-2" onClick={() => onOrder("again", picked)}>이대로 다시 주문</Button>}
          <Button kind={picked ? "outline" : "primary"} className="flex-[2] !px-2" onClick={() => onOrder("new")}>{picked ? "새로 주문" : "새 주문 적기"}</Button>
        </div>
      </div>
    </div>
  );
}
