import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "./firebase";
import { groupOrders, type Customer, type Order } from "./orders";

export function useShopData(enabled: boolean) {
  const [customers, setCustomers] = useState<Customer[] | null>(null);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const onError = (error: unknown) => {
      console.error("자료를 불러오지 못했습니다:", error);
      setFailed(true);
    };
    const stops = [
      onSnapshot(collection(db, "users"), (snap) => setCustomers(snap.docs.map((d) => ({ ...d.data(), id: d.id }))), onError),
      onSnapshot(collection(db, "orders"), (snap) => setOrders(snap.docs.map((d) => ({ ...d.data(), id: d.id }))), onError),
    ];
    return () => stops.forEach((stop) => stop());
  }, [enabled]);

  const grouped = useMemo(() => groupOrders(customers ?? [], orders ?? []), [customers, orders]);
  return { customers: customers ?? [], orders: orders ?? [], grouped, ready: !!customers && !!orders, failed };
}
