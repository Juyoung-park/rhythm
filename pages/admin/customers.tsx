import { useMemo, useState } from "react";
import Router, { useRouter } from "next/router";
import { AdminPage, useAdminData } from "../../components/admin/AdminShell";
import CustomerDetail from "../../components/admin/CustomerDetail";
import CustomerForm from "../../components/admin/CustomerForm";
import CustomerList from "../../components/admin/CustomerList";
import OrderForm from "../../components/admin/OrderForm";
import { Button, SearchInput } from "../../components/ui";
import { matchesSearch, organizationNames, sortCustomers, TYPE_LABEL, unusedNames, type CustomerGroup, type OrganizationType } from "../../lib/orders";
import { one } from "../../lib/query";
import { keepOrganization, moveOrganization } from "../../lib/saveData";

export default function CustomersPage() {
  const router = useRouter();
  const { customers, extraOrganizations, orders, grouped, notify, setError } = useAdminData();
  const [search, setSearch] = useState(() => one(router.query.q));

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

  const move = async (group: CustomerGroup, type: OrganizationType) => {
    if (!navigator.onLine) return setError("인터넷이 끊겨 있어요. 연결한 뒤 다시 눌러주세요.");
    const ids = group.customers.map((c) => c.id);
    const run = (to: OrganizationType, undo?: () => void) =>
      moveOrganization(ids, to).then(() => notify(`'${group.label}'을(를) ${TYPE_LABEL[to]}으로 옮겼어요.`, undo)).catch((e) => {
        console.error("소속 옮기기 실패:", e);
        setError("옮기지 못했어요. 다시 눌러주세요.");
      });
    await run(type, () => run(type === "country" ? "general" : "country"));
  };

  const unused = unusedNames(extraOrganizations, customers.map((c) => c.organization ?? ""));
  const keep = async (name: string, on: boolean) => {
    if (!navigator.onLine) {
      setError("인터넷이 끊겨 있어요. 연결한 뒤 다시 눌러주세요.");
      return false;
    }
    try {
      await keepOrganization(name, on);
      notify(on ? `'${name}'을(를) 모임 목록에 넣었어요.` : `'${name}'을(를) 모임 목록에서 뺐어요.`);
      return true;
    } catch (e) {
      console.error("모임 이름 저장 실패:", e);
      setError("저장하지 못했어요. 다시 눌러주세요.");
      return false;
    }
  };

  let detail = (
    <p className="hidden bg-surface p-10 text-center text-xl text-muted md:block">
      손님을 누르면 예전 주문이 나와요.
    </p>
  );
  if (form === "customer") {
    detail = (
      <CustomerForm
        key={customerId || "new"} customer={customer} customers={customers} extraOrganizations={extraOrganizations} hasOrders={history.length > 0}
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
        onDone={(text) => {
          notify(text);
          // 지운 주문은 저장이 끝나기 전에 화면에서 먼저 사라진다. 그사이 다른 화면으로 갔으면 되돌리지 않는다.
          if (Router.query.form === form) go({ c: customer.id }, true);
        }}
        onCancel={() => go({ c: customer.id }, true)}
      />
    );
  } else if (customer) {
    detail = (
      <CustomerDetail
        key={customer.id} customer={customer} history={history}
        onShowGroup={() => { setSearch(customer.organization ?? ""); go({}); }}
        onEditCustomer={() => go({ c: customer.id, form: "customer" })}
        onOrder={(next, order) => go({ c: customer.id, form: next, ...(order && { o: order.id }) })}
      />
    );
  }

  const inForm = !!form && !!customerId;
  return (
    <AdminPage
      wide title="주문 받기"
      back={showDetail ? { label: inForm ? "손님" : "목록", phoneOnly: true, onClick: () => go(inForm ? { c: customerId } : {}) } : undefined}
    >
      <div className="md:grid md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:grid-cols-[minmax(0,21rem)_minmax(0,1fr)] md:items-start md:gap-6">
        <section className={`space-y-4 ${showDetail ? "hidden md:block" : ""}`}>
          <SearchInput label="손님 찾기" value={search} placeholder="손님 이름이나 소속" onChange={setSearch} />
          <Button kind="outline" className="w-full" onClick={() => go({ form: "customer" })}>+ 새 손님</Button>
          <CustomerList customers={found} grouped={grouped} currentId={customerId} searching={!!search} onMove={move} names={organizationNames(customers, extraOrganizations)} unused={unused} onKeep={keep} />
          {search && found.length === 0 && <p className="text-lg">찾는 손님이 없어요. 새 손님으로 적어주세요.</p>}
        </section>
        <div>{detail}</div>
      </div>
    </AdminPage>
  );
}
