import { useEffect, useMemo, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import CustomerForm from "../../components/admin/CustomerForm";
import OrderCard from "../../components/admin/OrderCard";
import OrderForm from "../../components/admin/OrderForm";
import { Button, ErrorNote } from "../../components/admin/ui";
import { handleLogout } from "../../lib/auth";
import {
  byNewest, cleanMeasurements, formatDay, formatPhone, matchesSearch, measureSummary, normalizeStatus, orderDay,
  type Order, type Status,
} from "../../lib/orders";
import { downloadBackup, updateOrder } from "../../lib/saveData";
import { useAdmin } from "../../lib/useAdmin";
import { useShopData } from "../../lib/useShopData";

type Params = Record<string, string>;
const PAGE = 30;
const one = (value: string | string[] | undefined): string => (Array.isArray(value) ? value[0] : value) ?? "";

export default function AdminHome() {
  const isAdmin = useAdmin();
  const router = useRouter();
  const { customers, orders, grouped, ready, failed } = useShopData(isAdmin);
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const [notice, setNotice] = useState<{ text: string; undo?: () => void } | null>(null);
  const [error, setError] = useState("");
  const [working, setWorking] = useState("");

  const tab = one(router.query.tab) || "orders";
  const customerId = one(router.query.c);
  const form = one(router.query.form);
  const orderId = one(router.query.o);

  const go = (params: Params, replace = false) => {
    setError("");
    return router[replace ? "replace" : "push"]({ pathname: "/admin", query: params }, undefined, { shallow: true, scroll: true });
  };

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 8000);
    return () => clearTimeout(timer);
  }, [notice]);

  const found = useMemo(() => {
    const latest = new Map(customers.map((c) => [c.id, orderDay(grouped.get(c.id)?.[0] ?? { id: "" })]));
    return customers
      .filter((c) => matchesSearch(c, search))
      .sort((a, b) => (latest.get(b.id) ?? "").localeCompare(latest.get(a.id) ?? "") || (a.name ?? "").localeCompare(b.name ?? "", "ko"));
  }, [customers, grouped, search]);

  const open = useMemo(() => {
    const sorted = [...orders].sort(byNewest);
    return {
      pending: sorted.filter((o) => normalizeStatus(o.status) === "pending"),
      processing: sorted.filter((o) => normalizeStatus(o.status) === "processing"),
      unpaid: sorted.filter((o) => normalizeStatus(o.status) === "completed" && o.paid === false),
    };
  }, [orders]);

  if (!isAdmin || !router.isReady) return <p className="p-8 text-center text-xl">잠시만 기다려주세요...</p>;

  const change = async (order: Order, changes: { status?: Status; paid?: boolean }, text: string) => {
    if (!navigator.onLine) return setError("인터넷이 끊겨 있어요. 연결한 뒤 다시 눌러주세요.");
    const before = changes.status ? { status: normalizeStatus(order.status) } : { paid: !changes.paid };
    setWorking(order.id);
    setError("");
    try {
      await updateOrder(order.id, changes);
      setNotice({
        text,
        undo: () => {
          setNotice(null);
          updateOrder(order.id, before).catch(() => setError("되돌리지 못했어요. 다시 해주세요."));
        },
      });
    } catch (e) {
      console.error("주문 변경 실패:", e);
      setError("바꾸지 못했어요. 다시 눌러주세요.");
    } finally {
      setWorking("");
    }
  };

  const backup = async () => {
    setWorking("backup");
    setError("");
    try {
      const counts = await downloadBackup();
      const count = (name: string) => counts.find((c) => c.name === name)?.count ?? 0;
      setNotice({ text: `손님 ${count("users")}명, 주문 ${count("orders")}건을 파일로 내려받았어요.` });
    } catch (e) {
      console.error("백업 실패:", e);
      setError("백업 파일을 만들지 못했어요. 다시 눌러주세요.");
    } finally {
      setWorking("");
    }
  };

  const customer = customers.find((c) => c.id === customerId);
  const history = (customer && grouped.get(customer.id)) ?? [];
  const base = orders.find((o) => o.id === orderId);
  const openCustomer = (id: string) => go({ c: id });
  const showDetail = tab === "orders" && !!(customerId || form);

  const list = (
    <section className={`space-y-4 ${showDetail ? "hidden md:block" : ""}`}>
      <div className="relative">
        <input
          type="search" value={search} aria-label="손님 찾기" placeholder="손님 이름이나 소속" autoComplete="off"
          onChange={(e) => { setSearch(e.target.value); setLimit(PAGE); }}
          className="min-h-16 w-full rounded-2xl border-2 border-purple-400 bg-white px-5 text-xl outline-none focus:border-purple-700"
        />
      </div>
      <Button className="w-full" onClick={() => go({ form: "customer" })}>+ 새 손님</Button>
      <p className="text-base text-gray-600">{search ? `찾은 손님 ${found.length}명` : `손님 ${found.length}명, 최근 주문한 순서`}</p>
      <ul className="space-y-3">
        {found.slice(0, limit).map((c) => {
          const last = grouped.get(c.id)?.[0];
          return (
            <li key={c.id}>
              <button
                type="button" onClick={() => openCustomer(c.id)}
                className={`w-full rounded-2xl border-2 p-4 text-left active:bg-purple-50 ${c.id === customerId ? "border-purple-700 bg-purple-50" : "border-gray-300 bg-white"}`}
              >
                <span className="text-xl font-bold">{c.name || "이름 없음"}</span>
                {c.organization && <span className="ml-2 text-lg text-gray-700">{c.organization}</span>}
                <span className="block text-base text-gray-600">
                  {last ? `${formatDay(orderDay(last))} · ${last.productName ?? ""}` : "주문 없음"}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {found.length > limit && <Button kind="outline" className="w-full" onClick={() => setLimit(limit + PAGE)}>더 보기</Button>}
      {search && found.length === 0 && <p className="text-lg">찾는 손님이 없어요. 새 손님으로 적어주세요.</p>}
    </section>
  );

  let detail = <p className="hidden rounded-2xl border-2 border-dashed border-gray-300 p-10 text-center text-xl text-gray-600 md:block">손님을 누르면 예전 주문이 나와요.</p>;
  if (form === "customer") {
    detail = (
      <CustomerForm
        key={customerId || "new"} customer={customer} initialName={/^[가-힣]{2,}$/.test(search) && found.length === 0 ? search : ""} customers={customers}
        onOpen={(id) => go({ c: id }, true)}
        onDone={(id, text) => { setNotice({ text }); setSearch(""); go({ c: id }, true); }}
        onCancel={() => go(customerId ? { c: customerId } : {}, true)}
      />
    );
  } else if (customerId && !customer) {
    detail = <p className="text-xl">손님 정보를 찾지 못했어요.</p>;
  } else if (customer && (form === "new" || ((form === "again" || form === "edit") && base))) {
    detail = (
      <OrderForm
        key={`${form}-${orderId}-${customer.id}`} mode={form as "new" | "again" | "edit"} customer={customer} base={base} history={history} allOrders={orders}
        onDone={(text) => { setNotice({ text }); go({ c: customer.id }, true); }}
        onCancel={() => go({ c: customer.id }, true)}
      />
    );
  } else if (customer) {
    const measures = measureSummary(cleanMeasurements(customer));
    const phone = formatPhone(customer.phone);
    detail = (
      <div className="space-y-4">
        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="text-2xl font-bold">{customer.name}</h2>
          {customer.organization && (
            <button type="button" className="min-h-12 text-lg text-purple-700 underline underline-offset-4"
              onClick={() => { setSearch(customer.organization ?? ""); setLimit(PAGE); go({}); }}>
              {customer.organization} 손님 모두 보기
            </button>
          )}
          {phone && <a href={`tel:${phone}`} className="block min-h-12 py-2 text-lg text-purple-700 underline underline-offset-4">{phone} 전화하기</a>}
          <p className="mt-1 text-lg"><b>저장된 치수</b> {measures || "없음"}{customer.size && ` · 사이즈 ${customer.size}`}</p>
          {customer.additionalInfo && <p className="mt-2 whitespace-pre-wrap rounded-xl bg-amber-50 p-3 text-lg">{customer.additionalInfo}</p>}
          <Button kind="plain" className="!px-0" onClick={() => go({ c: customer.id, form: "customer" })}>손님 정보 고치기</Button>
        </div>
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

  const ownerOf = (order: Order) => {
    for (const [id, items] of grouped) if (items.includes(order)) return id;
    return "";
  };
  const progressCard = (order: Order) => {
    const status = normalizeStatus(order.status);
    const owner = ownerOf(order);
    const off = working === order.id;
    return (
      <OrderCard
        key={order.id} order={order}
        title={
          <button type="button" disabled={!owner} onClick={() => openCustomer(owner)} className={`mb-1 min-h-12 text-left text-2xl font-bold ${owner ? "text-purple-800 underline underline-offset-4" : ""}`}>
            {order.customerName || "이름 없음"}
          </button>
        }
      >
        <div className="mt-4 flex flex-wrap gap-3">
          {status === "pending" && <Button disabled={off} className="flex-1 whitespace-nowrap" onClick={() => change(order, { status: "processing" }, "제작 중으로 바꿨어요.")}>제작 시작</Button>}
          {status === "processing" && <Button disabled={off} className="flex-1 whitespace-nowrap" onClick={() => change(order, { status: "completed" }, "전달 완료로 바꿨어요.")}>전달했어요</Button>}
          {!order.paid && <Button kind="outline" disabled={off} className="flex-1 whitespace-nowrap" onClick={() => change(order, { paid: true }, "돈 받음으로 바꿨어요.")}>돈 받았어요</Button>}
          {status === "pending" && (
            <Button kind="danger" disabled={off} className="whitespace-nowrap" onClick={() => change(order, { status: "cancelled" }, "주문을 취소했어요.")}>취소</Button>
          )}
        </div>
      </OrderCard>
    );
  };
  const group = (title: string, items: Order[], empty?: string) =>
    (items.length > 0 || empty) && (
      <section className="space-y-3">
        <h2 className="text-2xl font-bold">{title} {items.length}건</h2>
        {items.length === 0 && <p className="text-lg text-gray-600">{empty}</p>}
        <div className="grid gap-4 md:grid-cols-2">{items.map(progressCard)}</div>
      </section>
    );

  const moreLink = "flex min-h-16 items-center rounded-2xl border-2 border-gray-300 bg-white px-5 text-xl font-bold";
  const unlinked = orders.length - Array.from(grouped.values()).reduce((sum, items) => sum + items.length, 0);
  const openCount = open.pending.length + open.processing.length;
  const tabs = [
    { id: "orders", label: "주문 받기", href: "/admin" },
    { id: "progress", label: "진행 중", href: "/admin?tab=progress", count: openCount },
    { id: "product", label: "상품 올리기", href: "/admin/add-product" },
    { id: "more", label: "더보기", href: "/admin?tab=more" },
  ];

  return (
    <div className="min-h-screen break-keep bg-gray-50 pb-28 text-gray-900">
      <Head>
        <title>주문 받기 | 리듬아뜰리에</title>
        <meta name="robots" content="noindex" />
      </Head>
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white px-4 py-2">
        <div className="mx-auto flex min-h-12 max-w-5xl items-center gap-3">
          {showDetail && (
            <button type="button" className="min-h-12 pr-3 text-lg font-bold text-purple-700 md:hidden" onClick={() => go(form && customerId ? { c: customerId } : {})}>
              ← {form && customerId ? "손님" : "목록"}
            </button>
          )}
          <h1 className="text-xl font-bold">{tab === "progress" ? "진행 중인 주문" : tab === "more" ? "더보기" : "주문 받기"}</h1>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-4 px-4 py-4">
        {failed && <ErrorNote>자료를 불러오지 못했어요. 인터넷을 확인하고 화면을 새로 열어주세요.</ErrorNote>}
        {error && <ErrorNote>{error}</ErrorNote>}
        {!ready && !failed && <p className="p-8 text-center text-xl">주문을 불러오는 중...</p>}
        {ready && tab === "orders" && (
          <div className="md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:items-start md:gap-6">
            {list}
            <div>{detail}</div>
          </div>
        )}
        {ready && tab === "progress" && (
          <div className="space-y-8">
            {group("새 주문", open.pending, "새 주문이 없어요.")}
            {group("제작 중", open.processing, "제작 중인 주문이 없어요.")}
            {group("전달했지만 돈을 안 받은 주문", open.unpaid)}
          </div>
        )}
        {ready && tab === "more" && (
          <div className="grid gap-3 md:grid-cols-2">
            <button type="button" className={moreLink} disabled={working === "backup"} onClick={backup}>{working === "backup" ? "만드는 중..." : "전체 기록 백업 받기"}</button>
            <Link className={moreLink} href="/admin/manage?tab=consultations">상담 문의 보기</Link>
            <Link className={moreLink} href="/admin/manage">상품·손님 자세히 관리 (컴퓨터용)</Link>
            <Link className={moreLink} href="/admin/orders">전체 주문 목록</Link>
            <Link className={moreLink} href="/admin/change-password">비밀번호 바꾸기</Link>
            <Link className={moreLink} href="/products">손님이 보는 사이트</Link>
            <button type="button" className={moreLink} onClick={() => handleLogout(router)}>로그아웃</button>
            {unlinked > 0 && <p className="self-center text-lg text-gray-700">손님과 연결되지 않은 주문이 {unlinked}건 있어요. 전체 주문 목록에서 볼 수 있어요.</p>}
          </div>
        )}
      </main>

      {notice && (
        <div role="status" className="fixed inset-x-4 bottom-24 z-20 mx-auto flex max-w-xl items-center justify-between gap-3 rounded-2xl bg-gray-900 p-4 text-lg font-bold text-white">
          {notice.text}
          {notice.undo && <button type="button" onClick={notice.undo} className="min-h-12 shrink-0 px-2 text-purple-200 underline">되돌리기</button>}
        </div>
      )}

      <nav aria-label="관리자 메뉴" className="fixed inset-x-0 bottom-0 z-10 border-t-2 border-gray-200 bg-white pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto grid max-w-5xl grid-cols-4">
          {tabs.map((t) => (
            <Link key={t.id} href={t.href} shallow={t.id !== "product"} aria-current={tab === t.id ? "page" : undefined}
              className={`flex min-h-16 items-center justify-center px-1 text-center text-base font-bold ${tab === t.id ? "border-t-4 border-purple-700 text-purple-800" : "text-gray-700"}`}>
              {t.label}{!!t.count && ` ${t.count}`}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
