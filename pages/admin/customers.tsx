import { useMemo, useState } from "react";
import { useRouter } from "next/router";
import { AdminPage, useAdminData } from "../../components/admin/AdminShell";
import CustomerForm from "../../components/admin/CustomerForm";
import CustomerRow from "../../components/admin/CustomerRow";
import OrderCard from "../../components/admin/OrderCard";
import OrderForm from "../../components/admin/OrderForm";
import { Button, Card, SearchInput } from "../../components/admin/ui";
import { cleanMeasurements, formatPhone, matchesSearch, measureSummary, sortCustomers } from "../../lib/orders";
import { one } from "../../lib/query";

const PAGE = 30;

export default function CustomersPage() {
  const router = useRouter();
  const { customers, orders, grouped, notify } = useAdminData();
  const [search, setSearch] = useState(() => one(router.query.q));
  const [limit, setLimit] = useState(PAGE);

  const customerId = one(router.query.c);
  const form = one(router.query.form);
  const orderId = one(router.query.o);
  const go = (query: Record<string, string>, replace = false) =>
    router[replace ? "replace" : "push"]({ pathname: "/admin/customers", query }, undefined, { shallow: true, scroll: true });

  const sorted = useMemo(() => sortCustomers(customers, grouped), [customers, grouped]);
  const found = useMemo(() => sorted.filter((c) => matchesSearch(c, search)), [sorted, search]);
  const customer = customers.find((c) => c.id === customerId);
  const history = (customer && grouped.get(customer.id)) ?? [];
  const base = orders.find((o) => o.id === orderId);
  const showDetail = !!(customerId || form);

  let detail = (
    <p className="hidden rounded-2xl border-2 border-dashed border-gray-300 p-10 text-center text-xl text-gray-600 md:block">
      손님을 누르면 예전 주문이 나와요.
    </p>
  );
  if (form === "customer") {
    detail = (
      <CustomerForm
        key={customerId || "new"} customer={customer} customers={customers} hasOrders={history.length > 0}
        initialName={/^[가-힣]{2,}$/.test(search) && found.length === 0 ? search : ""}
        onOpen={(id) => go({ c: id }, true)}
        onDone={(id, text) => { notify(text); setSearch(""); go({ c: id }, true); }}
        onCancel={() => go(customerId ? { c: customerId } : {}, true)}
        onDeleted={() => { notify("손님을 지웠어요."); go({}, true); }}
      />
    );
  } else if (customerId && !customer) {
    detail = <p className="text-xl">손님 정보를 찾지 못했어요.</p>;
  } else if (customer && (form === "new" || ((form === "again" || form === "edit") && base))) {
    detail = (
      <OrderForm
        key={`${form}-${orderId}-${customer.id}`} mode={form as "new" | "again" | "edit"} customer={customer} base={base} history={history} allOrders={orders}
        onDone={(text) => { notify(text); go({ c: customer.id }, true); }}
        onCancel={() => go({ c: customer.id }, true)}
      />
    );
  } else if (customer) {
    const phone = formatPhone(customer.phone);
    detail = (
      <div className="space-y-4">
        <Card>
          <h2 className="text-2xl font-bold">{customer.name}</h2>
          {customer.organization && (
            <button type="button" className="min-h-12 text-left text-lg text-purple-700 underline underline-offset-4"
              onClick={() => { setSearch(customer.organization ?? ""); setLimit(PAGE); go({}); }}>
              {customer.organization} 손님 모두 보기
            </button>
          )}
          {phone && <a href={`tel:${phone}`} className="block min-h-12 py-2 text-lg text-purple-700 underline underline-offset-4">{phone} 전화하기</a>}
          <p className="mt-1 text-lg">
            <b>저장된 치수</b> {measureSummary(cleanMeasurements(customer)) || "없음"}{customer.size && ` · 사이즈 ${customer.size}`}
          </p>
          {customer.address && <p className="mt-1 text-lg"><b>주소</b> {customer.address}</p>}
          {customer.additionalInfo && <p className="mt-2 whitespace-pre-wrap rounded-xl bg-amber-50 p-3 text-lg">{customer.additionalInfo}</p>}
          <Button kind="plain" className="!px-0" onClick={() => go({ c: customer.id, form: "customer" })}>손님 정보 고치기</Button>
        </Card>
        <Button className="w-full text-xl" onClick={() => go({ c: customer.id, form: "new" })}>다른 옷 새로 주문</Button>
        <h3 className="text-xl font-bold">예전 주문 {history.length}건</h3>
        {history.length === 0 && <p className="text-lg">아직 주문이 없어요.</p>}
        {history.map((order) => (
          <OrderCard key={order.id} order={order}>
            <div className="mt-4 flex gap-3">
              <Button className="flex-1" onClick={() => go({ c: customer.id, form: "again", o: order.id })}>이대로 다시 주문</Button>
              <Button kind="outline" onClick={() => go({ c: customer.id, form: "edit", o: order.id })}>고치기</Button>
            </div>
          </OrderCard>
        ))}
      </div>
    );
  }

  const inForm = !!form && !!customerId;
  return (
    <AdminPage
      title="주문 받기"
      back={showDetail ? { label: inForm ? "손님" : "목록", phoneOnly: true, onClick: () => go(inForm ? { c: customerId } : {}) } : undefined}
    >
      <div className="md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:items-start md:gap-6">
        <section className={`space-y-4 ${showDetail ? "hidden md:block" : ""}`}>
          <SearchInput label="손님 찾기" value={search} placeholder="손님 이름이나 소속" onChange={(value) => { setSearch(value); setLimit(PAGE); }} />
          <Button kind="outline" className="w-full" onClick={() => go({ form: "customer" })}>+ 새 손님</Button>
          <p className="text-base text-gray-600">{search ? `찾은 손님 ${found.length}명` : `손님 ${found.length}명, 최근 주문한 순서`}</p>
          <ul className="space-y-3">
            {found.slice(0, limit).map((c) => (
              <li key={c.id}><CustomerRow customer={c} last={grouped.get(c.id)?.[0]} current={c.id === customerId} /></li>
            ))}
          </ul>
          {found.length > limit && <Button kind="outline" className="w-full" onClick={() => setLimit(limit + PAGE)}>더 보기</Button>}
          {search && found.length === 0 && <p className="text-lg">찾는 손님이 없어요. 새 손님으로 적어주세요.</p>}
        </section>
        <div>{detail}</div>
      </div>
    </AdminPage>
  );
}
