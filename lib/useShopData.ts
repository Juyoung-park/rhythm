import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { auth, db } from "./firebase";
import { groupOrders, type Customer, type Order } from "./orders";

export interface Consultation {
  id: string;
  name?: string;
  phone?: string;
  email?: string;
  teamName?: string;
  consultationType?: string;
  preferredDate?: string;
  preferredTime?: string;
  performanceDate?: string;
  budget?: string;
  message?: string;
  status?: string;
  createdAt?: { toDate?: () => Date; toMillis?: () => number } | null;
}

/** 관리자 화면 전체가 한 번만 읽어 함께 쓴다. 페이지마다 다시 읽으면 무료 사용량이 금방 찬다. */
export function useShopData(enabled: boolean) {
  const [customers, setCustomers] = useState<Customer[] | null>(null);
  const [extraOrganizations, setExtraOrganizations] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const onError = (error: unknown) => {
      console.error("자료를 불러오지 못했습니다:", error);
      setFailed(true);
    };
    const stops = [
      onSnapshot(collection(db, "users"), (snap) => {
        // 관리자 자신의 문서에는 설정도 들어 있다. 설정만 있으면 손님으로 세지 않고, 손님 정보도 있으면 함께 보여 준다.
        const own = auth.currentUser?.uid;
        setCustomers(snap.docs.filter((d) => d.id !== own || Object.keys(d.data()).some((key) => key !== "extraOrganizations")).map((d) => ({ ...d.data(), id: d.id })));
        setExtraOrganizations(snap.docs.find((d) => d.id === own)?.data().extraOrganizations ?? []);
      }, onError),
      onSnapshot(collection(db, "orders"), (snap) => setOrders(snap.docs.map((d) => ({ ...d.data(), id: d.id }))), onError),
      onSnapshot(
        collection(db, "consultations"),
        (snap) =>
          setConsultations(
            snap.docs
              .map((d) => ({ ...d.data(), id: d.id }) as Consultation)
              .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0)),
          ),
        onError,
      ),
    ];
    return () => stops.forEach((stop) => stop());
  }, [enabled]);

  const grouped = useMemo(() => groupOrders(customers ?? [], orders ?? []), [customers, orders]);
  const ownerOf = useMemo(() => {
    const owners = new Map<string, string>();
    grouped.forEach((items, id) => items.forEach((order) => owners.set(order.id, id)));
    return owners;
  }, [grouped]);

  return { customers: customers ?? [], extraOrganizations, orders: orders ?? [], consultations, grouped, ownerOf, ready: !!customers && !!orders, failed };
}
