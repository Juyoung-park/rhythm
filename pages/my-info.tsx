import { useEffect, useState } from "react";
import Link from "next/link";
import { signOut } from "firebase/auth";
import { collection, deleteField, doc, onSnapshot, query, serverTimestamp, setDoc, updateDoc, where } from "firebase/firestore";
import { useRouter } from "next/router";
import MeasureInputs from "../components/MeasureInputs";
import { SitePage } from "../components/site/SiteShell";
import { Button, ErrorNote, Field, StatusBadge } from "../components/ui";
import { useUser } from "../context/UserContext";
import { auth, db } from "../lib/firebase";
import {
  byNewest, cleanMeasurements, formatDay, formatWon, invalidMeasures, measureLabel, MEASURES, measureSummary, normalizeStatus, orderDay, parsePrice,
  toCustomerMeasure, type Customer, type MeasureKey, type Measurements, type Order,
} from "../lib/orders";
import { one } from "../lib/query";

const TABS = { orders: "주문 내역", info: "내 정보", measures: "내 치수" };
type Tab = keyof typeof TABS;
const FIELDS = { name: "이름", phone: "연락처", organization: "소속", address: "주소", carNumber: "차량번호", size: "평소 사이즈" };
type FieldKey = keyof typeof FIELDS;

export default function MyInfoPage() {
  const { user, loading } = useUser();
  const router = useRouter();
  const [me, setMe] = useState<Customer | null>(null);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [failed, setFailed] = useState(false);
  const uid = user?.uid;
  const asked = one(router.query.tab) as Tab;
  const tab: Tab = asked in TABS ? asked : "orders";

  useEffect(() => {
    if (!loading && !uid) router.replace(`/login?next=${encodeURIComponent(router.asPath)}`);
  }, [loading, uid, router]);

  useEffect(() => {
    if (!uid) return;
    const fail = (error: unknown) => { console.error("내 정보를 불러오지 못했습니다:", error); setFailed(true); };
    const stops = [
      onSnapshot(doc(db, "users", uid), (snap) => setMe({ ...snap.data(), id: uid }), fail),
      onSnapshot(query(collection(db, "orders"), where("customerId", "==", uid)), (snap) => setOrders(snap.docs.map((d) => ({ ...d.data(), id: d.id }) as Order).sort(byNewest)), fail),
    ];
    return () => stops.forEach((stop) => stop());
  }, [uid]);

  return (
    <SitePage title="내 정보">
      {failed ? <ErrorNote>정보를 불러오지 못했어요. 잠시 후 화면을 새로 열어주세요.</ErrorNote>
        : !uid || !me || !orders ? <p className="text-lg">불러오는 중...</p> : (
          <>
            <nav aria-label="내 정보 메뉴" className="flex gap-7 border-b border-line">
              {(Object.keys(TABS) as Tab[]).map((key) => (
                <Link key={key} href={`/my-info?tab=${key}`} shallow replace aria-current={key === tab ? "true" : undefined}
                  className={`-mb-px flex min-h-14 items-center border-b-2 text-lg ${key === tab ? "border-brand font-bold" : "border-transparent text-muted"}`}>{TABS[key]}</Link>
              ))}
            </nav>
            <div className="mt-8 max-w-2xl">
              {tab === "orders" && <OrderList orders={orders} />}
              {tab === "info" && <InfoForm key="info" me={me} email={user?.email ?? ""} />}
              {tab === "measures" && <MeasureForm key="measures" me={me} />}
            </div>
            <Button kind="plain" className="mt-12 !px-0" onClick={() => signOut(auth).then(() => router.push("/"))}>로그아웃</Button>
          </>
        )}
    </SitePage>
  );
}

function OrderList({ orders }: { orders: Order[] }) {
  const [asking, setAsking] = useState("");
  const [error, setError] = useState("");
  const cancel = async (id: string) => {
    setError("");
    try {
      await updateDoc(doc(db, "orders", id), { status: "cancelled", updatedAt: serverTimestamp() });
      setAsking("");
    } catch (e) {
      console.error("주문 취소 실패:", e);
      setError("취소하지 못했어요. 다시 눌러주세요.");
    }
  };
  if (!orders.length) {
    return (
      <div className="text-lg">
        <p>아직 주문이 없어요.</p>
        <Link href="/products" className="mt-2 inline-flex min-h-12 items-center font-medium underline underline-offset-4">상품 보기</Link>
      </div>
    );
  }
  return (
    <ul className="divide-y divide-line border-y border-line">
      {orders.map((order) => {
        const status = normalizeStatus(order.status);
        const price = parsePrice(order.productPrice);
        const quantity = order.quantity || 1;
        const measures = measureSummary(cleanMeasurements(order.measurements));
        return (
          <li key={order.id} className="py-6">
            <div className="flex items-start justify-between gap-3">
              <p className="text-muted">{formatDay(orderDay(order))}</p>
              <StatusBadge status={order.status} />
            </div>
            <h2 className="mt-1 text-xl font-bold">{order.productName}</h2>
            <p className="mt-1 text-lg">{[order.selectedColor, order.selectedSize, `${quantity}벌`, price && formatWon(price * quantity)].filter(Boolean).join(" · ")}</p>
            {measures && <p className="mt-1 text-muted">{measures}</p>}
            {(status === "pending" || status === "processing") && (asking === order.id ? (
              <div className="mt-4 space-y-3 rounded-lg bg-surface p-4">
                <p className="text-lg font-bold">이 주문을 취소할까요?</p>
                {error && <ErrorNote>{error}</ErrorNote>}
                <div className="flex gap-3">
                  <Button kind="outline" onClick={() => setAsking("")}>그대로 두기</Button>
                  <Button kind="danger" onClick={() => cancel(order.id)}>주문 취소</Button>
                </div>
              </div>
            ) : <Button kind="plain" className="!px-0" onClick={() => setAsking(order.id)}>주문 취소</Button>)}
          </li>
        );
      })}
    </ul>
  );
}

function useSave(id: string) {
  const [state, setState] = useState<"" | "saving" | "saved" | "failed">("");
  const save = async (changes: Record<string, unknown>) => {
    setState("saving");
    try {
      await setDoc(doc(db, "users", id), { ...changes, updatedAt: serverTimestamp() }, { merge: true });
      setState("saved");
    } catch (e) {
      console.error("내 정보 저장 실패:", e);
      setState("failed");
    }
  };
  const footer = (
    <>
      {state === "failed" && <ErrorNote>저장하지 못했어요. 다시 눌러주세요.</ErrorNote>}
      <Button type="submit" disabled={state === "saving"} className="w-full">{state === "saving" ? "저장하는 중..." : "저장"}</Button>
      {state === "saved" && <p role="status" className="text-lg font-bold">저장했어요.</p>}
    </>
  );
  return { save, footer };
}

function InfoForm({ me, email }: { me: Customer; email: string }) {
  const [form, setForm] = useState(() => Object.fromEntries(Object.keys(FIELDS).map((key) => [key, String(me[key] ?? "")])) as Record<FieldKey, string>);
  const { save, footer } = useSave(me.id);
  return (
    <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); save({ ...Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()])), ...(me.email ? {} : { email }) }); }}>
      <p className="text-lg text-muted">{email}</p>
      {(Object.keys(FIELDS) as FieldKey[]).map((key) => (
        <Field key={key} label={FIELDS[key]} required={key === "name" || key === "phone"} type={key === "phone" ? "tel" : "text"} value={form[key]} onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))} />
      ))}
      {footer}
    </form>
  );
}

function MeasureForm({ me }: { me: Customer }) {
  const [before] = useState(() => cleanMeasurements(me));
  const [values, setValues] = useState<Measurements>(before);
  const [error, setError] = useState("");
  const { save, footer } = useSave(me.id);
  const submit = () => {
    const filled = cleanMeasurements(values);
    const wrong = invalidMeasures(filled);
    setError(wrong.length ? `${wrong.map(measureLabel).join(", ")} 치수는 숫자로 적어주세요.` : "");
    if (wrong.length) return;
    save(Object.fromEntries(MEASURES.map(({ key }): [MeasureKey, unknown] => [key, filled[key] ? toCustomerMeasure(key, filled[key]!) : deleteField()])));
  };
  return (
    <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); submit(); }}>
      <p className="text-lg text-muted">cm로 적어주세요. 아는 것만 적어도 됩니다. <Link href="/body-measurements" className="text-ink underline underline-offset-4">치수 재는 법</Link></p>
      <MeasureInputs keys={MEASURES.map((m) => m.key)} values={values} onChange={(key, value) => setValues((prev) => ({ ...prev, [key]: value }))} />
      {error && <ErrorNote>{error}</ErrorNote>}
      {footer}
    </form>
  );
}
