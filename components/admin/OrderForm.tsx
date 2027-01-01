import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  cleanMeasurements, formatDay, formatWon, invalidMeasures, measureLabel, measuresFor, mostUsed,
  normalizeStatus, orderDay, paidLabel, parsePrice, SIZES, STATUS_LABEL, toDateKey, withUnit,
  type Customer, type MeasureKey, type Measurements, type Order, type Status,
} from "../../lib/orders";
import { deleteOrder, saveOrder, type OrderInput } from "../../lib/saveData";
import MeasureInputs from "../MeasureInputs";
import MeasureTable from "../MeasureTable";
import { Button, Chips, ConfirmDelete, ErrorNote, Field, TextArea } from "../ui";

interface Props {
  customer: Customer;
  base?: Order;
  mode: "new" | "again" | "edit";
  history: Order[];
  allOrders: Order[];
  onDone: (message: string) => void;
  onCancel: () => void;
}

const heading = "border-b border-ink pb-1 font-display text-xl font-semibold";

export default function OrderForm({ customer, base, mode, history, allOrders, onDone, onCancel }: Props) {
  const editing = mode === "edit";
  const savedMeasures = useMemo(() => cleanMeasurements(customer), [customer]);
  const baseMeasures = cleanMeasurements(base?.measurements);

  const [product, setProduct] = useState(base?.productName ?? "");
  const [color, setColor] = useState(base?.selectedColor ?? "");
  const [size, setSize] = useState(base?.selectedSize || (editing ? "" : customer.size ?? ""));
  const [quantity, setQuantity] = useState(editing ? base?.quantity || 1 : 1);
  const [price, setPrice] = useState(editing ? String(base?.productPrice ?? "") : "");
  const [memo, setMemo] = useState(base?.specialRequests ?? "");
  const savedAddress = customer.address?.trim() ?? "";
  const [address, setAddress] = useState(editing ? base?.deliveryAddress ?? "" : savedAddress || (base?.deliveryAddress ?? ""));
  // 옛 주문을 고칠 때 지금 치수를 채워 넣으면 그때의 기록으로 잘못 남으므로 비워 둔다.
  const [measures, setMeasures] = useState<Measurements>(() => (editing ? baseMeasures : { ...savedMeasures, ...baseMeasures }));
  const [orderDate, setOrderDate] = useState(() => (editing && base ? orderDay(base) : toDateKey(new Date())));
  const [shippedDate, setShippedDate] = useState(editing ? base?.shippedDate ?? "" : "");
  const [dueDate, setDueDate] = useState(editing ? base?.dueDate ?? "" : "");
  const [paid, setPaid] = useState<boolean | undefined>(editing ? base?.paid : false);
  const [status, setStatus] = useState<Status>(editing ? normalizeStatus(base?.status) : "pending");
  const [updateCustomer, setUpdateCustomer] = useState(false);
  const [allSizes, setAllSizes] = useState(false);
  const [checking, setChecking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState("");
  const busy = useRef(false);

  // 확인 화면이 그려진 다음에 맨 위부터 보여준다.
  useEffect(() => {
    if (checking) window.scrollTo({ top: 0, behavior: "instant" });
  }, [checking]);

  const productChips = useMemo(
    () => Array.from(new Set([...mostUsed(history.map((o) => o.productName), 4), ...mostUsed(allOrders.map((o) => o.productName), 8)])).slice(0, 8),
    [history, allOrders],
  );
  const colorChips = useMemo(
    () => Array.from(new Set([...mostUsed(history.map((o) => o.selectedColor), 4), ...mostUsed(allOrders.map((o) => o.selectedColor), 8)])).slice(0, 8),
    [history, allOrders],
  );
  const sizeChips = useMemo(() => {
    const near = [base?.selectedSize ?? "", customer.size ?? "", ...mostUsed(allOrders.map((o) => o.selectedSize), 6)].filter(Boolean);
    return Array.from(new Set(allSizes ? [...near, ...SIZES] : near));
  }, [allOrders, allSizes, base?.selectedSize, customer.size]);

  const needed = measuresFor(product);
  const orderMeasures: Measurements = {};
  (Object.keys(measures) as MeasureKey[]).forEach((key) => {
    const value = measures[key]?.trim();
    // 옷과 상관없는 치수는 손으로 바꾼 것만 주문에 남긴다.
    if (value && (editing || needed.includes(key) || value !== savedMeasures[key])) orderMeasures[key] = value;
  });
  const changedMeasures = editing
    ? []
    : (Object.keys(orderMeasures) as MeasureKey[]).filter((key) => savedMeasures[key] && orderMeasures[key] !== savedMeasures[key]);
  const savedSize = customer.size?.trim() ?? "";
  const changedSize = !editing && !!savedSize && !!size.trim() && size.trim() !== savedSize;
  const changedAddress = !editing && !!savedAddress && !!address.trim() && address.trim() !== savedAddress;
  const organization = (editing ? base?.customerOrganization : undefined) ?? customer.organization ?? "";
  const priceNumber = parsePrice(price);
  const oldPrice = mode === "again" ? parsePrice(base?.productPrice) : undefined;

  // 출고일과 상태가 서로 어긋나지 않게 함께 바꾼다. 앞으로의 날짜는 예정일로 보고 상태를 그대로 둔다.
  const startStatus: Status = editing ? normalizeStatus(base?.status) : "pending";
  const pickShipped = (day: string) => {
    setShippedDate(day);
    if (status === "cancelled") return;
    if (day && day <= toDateKey(new Date())) setStatus("completed");
    else if (status === "completed" && startStatus !== "completed") setStatus(startStatus);
  };
  const pickStatus = (next: Status) => {
    setStatus(next);
    if (next === "completed") setShippedDate(shippedDate || (startStatus === "completed" ? base?.shippedDate ?? "" : toDateKey(new Date())));
    else if (shippedDate && shippedDate <= toDateKey(new Date())) setShippedDate("");
  };

  const check = () => {
    const wrong = invalidMeasures(orderMeasures);
    if (!product.trim()) setError("품명을 적어주세요.");
    else if (wrong.length) setError(`${wrong.map(measureLabel).join(", ")} 치수는 숫자로 적어주세요.`);
    else if (price.trim() && priceNumber === undefined) setError("금액은 숫자로 적어주세요.");
    else {
      setError("");
      setChecking(true);
    }
  };

  const save = async () => {
    if (busy.current) return;
    if (!navigator.onLine) {
      setError("인터넷이 끊겨 있어요. 연결한 뒤 다시 눌러주세요.");
      return;
    }
    busy.current = true;
    setSaving(true);
    setError("");
    const timer = setTimeout(() => setSlow(true), 8000);
    const input: OrderInput = {
      productName: product.trim(), selectedColor: color.trim(), selectedSize: size.trim(), quantity,
      productPrice: priceNumber, specialRequests: memo.trim(), deliveryAddress: address.trim(), orderDate, dueDate, shippedDate, paid, measurements: orderMeasures, status,
    };
    // 비어 있던 기본 사이즈, 치수, 주소는 채우고, 이미 있던 치수는 골랐을 때만 바꾼다.
    const customerChanges: Measurements = {};
    const customerSize = !editing && (!savedSize || (updateCustomer && changedSize)) ? size.trim() : "";
    const customerAddress = !editing && (!savedAddress || (updateCustomer && changedAddress)) ? address.trim() : "";
    if (!editing) {
      (Object.keys(orderMeasures) as MeasureKey[]).forEach((key) => {
        if (!savedMeasures[key] || (updateCustomer && changedMeasures.includes(key))) customerChanges[key] = orderMeasures[key];
      });
    }
    try {
      await saveOrder(customer, input, editing && base ? base.id : null, { size: customerSize, address: customerAddress, measurements: customerChanges });
      onDone(editing ? "주문을 고쳤어요." : "주문을 저장했어요.");
    } catch (e) {
      console.error("주문 저장 실패:", e);
      setError("저장하지 못했어요. 적은 내용은 그대로 있으니 다시 눌러주세요.");
      busy.current = false;
      setSaving(false);
    } finally {
      clearTimeout(timer);
      setSlow(false);
    }
  };

  if (checking) {
    const rows: [string, ReactNode][] = [
      ["이름", customer.name], ["소속", organization || "없음"],
      ["주문일", formatDay(orderDate)], ["완료 요청일", dueDate ? formatDay(dueDate) : "안 정함"], ["출고일", shippedDate ? formatDay(shippedDate) : "아직"],
      ["품명", product], ["색상", color || "안 적음"], ["수량", `${quantity}벌`],
      ["금액", priceNumber ? `${formatWon(priceNumber * quantity)}${quantity > 1 ? ` (한 벌 ${formatWon(priceNumber)})` : ""}` : "안 적음"],
      ["사이즈", size || "안 적음"], ["치수", Object.keys(orderMeasures).length ? <MeasureTable key="m" values={orderMeasures} /> : "안 적음"],
      ["배송주소", address.trim() || "없음 (직접 전달)"], ["특이사항", memo.trim() || "없음"], ["입금 상태", paid === undefined ? "모름" : paidLabel(paid)],
      ["상태", STATUS_LABEL[status]],
    ];
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-bold">주문서를 확인해주세요</h2>
        <dl className="divide-y divide-line rounded-lg border border-edge bg-white px-4">
          {rows.map(([label, value]) => (
            <div key={label} className="flex gap-4 py-3 text-xl">
              <dt className="w-24 shrink-0 text-muted">{label}</dt>
              <dd className="min-w-0 flex-1 whitespace-pre-wrap break-words font-bold">{value}</dd>
            </div>
          ))}
        </dl>
        {(changedSize || changedAddress || changedMeasures.length > 0) && (
          <label className="flex items-start gap-3 rounded-lg border border-edge bg-surface p-4 text-lg">
            <input type="checkbox" checked={updateCustomer} onChange={(e) => setUpdateCustomer(e.target.checked)} className="mt-1 h-7 w-7 shrink-0 accent-ink" />
            <span>
              <b>손님 정보에도 저장</b>
              <span className="block">
                {[...(changedSize ? [`사이즈 ${savedSize} → ${size.trim()}`] : []), ...changedMeasures.map((key) => `${measureLabel(key)} ${withUnit(savedMeasures[key])} → ${withUnit(orderMeasures[key])}`), ...(changedAddress ? [`주소 ${savedAddress} → ${address.trim()}`] : [])].join(", ")}
              </span>
              <span className="block text-base text-muted">누르지 않으면 이 주문에만 남아요.</span>
            </span>
          </label>
        )}
        {error && <ErrorNote>{error}</ErrorNote>}
        {slow && <p role="status" className="text-lg">인터넷이 느려요. 창을 닫지 말고 조금만 기다려주세요.</p>}
        <Button onClick={save} disabled={saving} className="w-full text-xl">{saving ? "저장하는 중..." : "저장"}</Button>
        <Button kind="outline" onClick={() => setChecking(false)} disabled={saving} className="w-full">다시 고치기</Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h2 className="font-display text-2xl font-semibold">{editing ? "주문서 고치기" : "주문서"}</h2>
        <dl className="grid grid-cols-2 border-y border-ink">
          {[["이름", customer.name], ["소속", organization || "없음"]].map(([label, value]) => (
            <div key={label} className="min-w-0 py-3 pr-3">
              <dt className="text-base text-muted">{label}</dt>
              <dd className="break-words text-xl font-bold">{value}</dd>
            </div>
          ))}
        </dl>
        {mode === "again" && base && (
          <p className="bg-surface p-4 text-lg">{formatDay(orderDay(base))} 주문을 그대로 가져왔어요. 바뀐 것만 고쳐주세요.</p>
        )}
        <div className="grid gap-4 sm:grid-cols-3 md:grid-cols-1 lg:grid-cols-3">
          <Field label="주문일" type="date" value={orderDate} onChange={(e) => setOrderDate(e.target.value)} />
          <Field label="완료 요청일" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          <Field label="출고일" type="date" value={shippedDate} onChange={(e) => pickShipped(e.target.value)} hint={status === "completed" ? "전달 완료로 저장돼요" : "내보낸 날을 적으면 전달 완료가 돼요"} />
        </div>
      </div>

      <section className="space-y-6">
        <h3 className={heading}>상품 정보</h3>
        <div>
          <Field label="품명" value={product} onChange={(e) => setProduct(e.target.value)} placeholder="예: 통바지" />
          {mode !== "again" && <Chips label="자주 쓰는 옷" options={productChips} value={product} onPick={setProduct} />}
        </div>
        <div>
          <Field label="색상 (무늬, 원단)" value={color} onChange={(e) => setColor(e.target.value)} placeholder="예: 검정 레이스" />
          <Chips label="자주 쓰는 색상" options={colorChips} value={color} onPick={setColor} />
        </div>
        <div>
          <h4 className="text-lg font-bold">수량</h4>
          <div className="mt-1 flex items-center gap-4">
            <Button kind="outline" aria-label="한 벌 빼기" disabled={quantity <= 1} onClick={() => setQuantity(quantity - 1)} className="w-16 text-2xl">−</Button>
            <output className="min-w-16 text-center text-2xl font-bold">{quantity}벌</output>
            <Button kind="outline" aria-label="한 벌 더하기" onClick={() => setQuantity(quantity + 1)} className="w-16 text-2xl">+</Button>
          </div>
        </div>
        <div>
          <Field
            label="한 벌 금액 (원)" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="나중에 적어도 돼요"
            hint={priceNumber && quantity > 1 ? `모두 ${formatWon(priceNumber * quantity)}` : undefined}
          />
          {oldPrice && !price && <Button kind="outline" className="mt-2" onClick={() => setPrice(String(oldPrice))}>예전 금액 {formatWon(oldPrice)} 쓰기</Button>}
        </div>
      </section>

      <section className="space-y-6">
        <h3 className={heading}>사이즈</h3>
        <div>
          <Field label="옷 사이즈" value={size} onChange={(e) => setSize(e.target.value)} placeholder="예: L" hint={changedSize ? `저장된 사이즈 ${savedSize}` : undefined} />
          <Chips label="사이즈 고르기" options={sizeChips} value={size} onPick={(value) => setSize(value === size ? "" : value)} />
          {!allSizes && <Button kind="plain" className="!px-0" onClick={() => setAllSizes(true)}>다른 사이즈 보기</Button>}
        </div>
        {(product.trim() || editing) && (
          <div>
            <h4 className="mb-2 text-lg font-bold">치수 (cm)</h4>
            {editing && !base?.measurements && <p className="mb-2 text-base text-muted">이 주문에는 치수가 따로 저장되어 있지 않아요. 특이사항을 확인해주세요.</p>}
            <MeasureInputs keys={needed} values={measures} saved={editing ? undefined : savedMeasures} onChange={(key, value) => setMeasures((prev) => ({ ...prev, [key]: value }))} />
          </div>
        )}
      </section>

      <section className="space-y-6">
        <h3 className={heading}>배송과 입금</h3>
        <TextArea
          label="배송주소" rows={2} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="직접 전달하면 비워 두세요"
          hint={changedAddress ? `저장된 주소 ${savedAddress}` : undefined}
        />
        <TextArea
          label="특이사항" value={memo} onChange={(e) => setMemo(e.target.value)} placeholder="키보드의 마이크를 누르면 말로 적을 수 있어요"
          hint={mode === "again" && base?.specialRequests ? "예전 주문에 적힌 말이에요. 필요 없는 말은 지워주세요." : undefined}
        />
        <div>
          <h4 className="text-lg font-bold">입금 상태</h4>
          <Chips label="입금 상태" options={[paidLabel(false), paidLabel(true)]} value={paid === undefined ? "" : paidLabel(paid)} onPick={(label) => setPaid(label === paidLabel(true))} />
        </div>
      </section>

      {editing && (
        <div>
          <h3 className="text-lg font-bold">상태</h3>
          <Chips
            label="상태" options={Object.values(STATUS_LABEL)} value={STATUS_LABEL[status]}
            onPick={(label) => pickStatus((Object.keys(STATUS_LABEL) as Status[]).find((key) => STATUS_LABEL[key] === label)!)}
          />
        </div>
      )}

      {error && <ErrorNote>{error}</ErrorNote>}
      <Button onClick={check} className="w-full text-xl">확인하기</Button>
      <Button kind="outline" onClick={onCancel} className="w-full">그만두기</Button>
      {editing && base && (
        <ConfirmDelete
          label="이 주문 기록 지우기" question="이 주문 기록을 완전히 지울까요? 되돌릴 수 없어요. 취소된 주문이면 상태를 취소로 바꾸는 편이 안전해요."
          onDelete={() => deleteOrder(base.id).then(() => onDone("주문 기록을 지웠어요."))}
        />
      )}
    </div>
  );
}
