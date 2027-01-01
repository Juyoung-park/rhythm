import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { BRAND } from "../../lib/brand";
import { inView, normalizeStatus, type Order, type Status } from "../../lib/orders";
import { updateOrder } from "../../lib/saveData";
import { useAdmin } from "../../lib/useAdmin";
import { useShopData } from "../../lib/useShopData";
import { ErrorNote } from "../ui";

interface Notice {
  text: string;
  undo?: () => void;
}

type AdminValue = ReturnType<typeof useShopData> & {
  notify: (text: string, undo?: () => void) => void;
  setError: (text: string) => void;
  changeOrder: (order: Order, changes: { status?: Status; paid?: boolean }, text: string) => Promise<void>;
};

const AdminContext = createContext<AdminValue | null>(null);

export function useAdminData(): AdminValue {
  const value = useContext(AdminContext);
  if (!value) throw new Error("AdminShell 안에서만 쓸 수 있습니다.");
  return value;
}

const ICONS = {
  home: "M3 11 12 4l9 7M5 10v10h5v-6h4v6h5V10",
  customers: "M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4",
  orders: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01",
  products: "m8 4-5 3 2 4 2-1v10h10V10l2 1 2-4-5-3a4 4 0 0 1-8 0Z",
  more: "M5 12h.01M12 12h.01M19 12h.01",
};

const MENU = [
  { href: "/admin", label: "홈", icon: ICONS.home },
  { href: "/admin/customers", label: "주문 받기", icon: ICONS.customers },
  { href: "/admin/orders", label: "주문 현황", icon: ICONS.orders },
  { href: "/admin/products", label: "상품", icon: ICONS.products },
  { href: "/admin/more", label: "더보기", icon: ICONS.more },
];
const UNDER_MORE = ["/admin/more", "/admin/consultations", "/admin/change-password"];

/** 모든 관리자 페이지를 감싸는 틀. 로그인 확인, 자료, 메뉴, 알림을 여기서 한 번만 맡는다. */
export default function AdminShell({ children }: { children: ReactNode }) {
  const isAdmin = useAdmin();
  const router = useRouter();
  const data = useShopData(isAdmin);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 8000);
    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    const clear = () => setError("");
    router.events.on("routeChangeStart", clear);
    return () => router.events.off("routeChangeStart", clear);
  }, [router.events]);

  const changeOrder: AdminValue["changeOrder"] = async (order, changes, text) => {
    if (!navigator.onLine) return setError("인터넷이 끊겨 있어요. 연결한 뒤 다시 눌러주세요.");
    const before = changes.status ? { status: normalizeStatus(order.status) } : { paid: !changes.paid };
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
    }
  };

  const open = data.orders.filter((o) => inView(o, "pending") || inView(o, "processing")).length;
  const isCurrent = (href: string) => (href === "/admin/more" ? UNDER_MORE.includes(router.pathname) : router.pathname === href);

  if (!isAdmin || !router.isReady) {
    return <p className="min-h-screen bg-surface p-8 text-center text-xl">잠시만 기다려주세요...</p>;
  }

  return (
    <AdminContext.Provider value={{ ...data, notify: (text, undo) => setNotice({ text, undo }), setError, changeOrder }}>
      <Head>
        <meta name="robots" content="noindex" />
      </Head>
      <div className="min-h-screen bg-surface pb-28 text-ink lg:pb-8 lg:pl-56">
        <nav
          aria-label="관리자 메뉴"
          className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:inset-y-0 lg:border-0 lg:bg-ink lg:text-white lg:right-auto lg:w-56 lg:p-4"
        >
          <p className="hidden pb-6 pl-3 pt-2 text-xl font-display font-semibold lg:block">{BRAND.name}</p>
          <div className="mx-auto grid max-w-3xl grid-cols-5 lg:grid-cols-1 lg:gap-2">
            {MENU.map((item) => {
              const current = isCurrent(item.href);
              return (
                <Link
                  key={item.href} href={item.href} aria-current={current ? "page" : undefined}
                  className={`flex min-h-16 flex-col items-center justify-center gap-1 text-sm font-bold lg:min-h-14 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-lg lg:px-4 lg:text-lg ${
                    current ? "text-ink lg:bg-white" : "text-muted lg:text-white/80 lg:hover:bg-white/10"
                  }`}
                >
                  <span className={`relative rounded-full px-3 py-0.5 lg:p-0 ${current ? "bg-ink text-white lg:bg-transparent lg:text-ink" : ""}`}>
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={item.icon === ICONS.more ? 3.5 : 2} strokeLinecap="round" strokeLinejoin="round">
                      <path d={item.icon} />
                    </svg>
                    {item.href === "/admin/orders" && open > 0 && (
                      <span aria-label={`진행 중 ${open}건`} className="absolute -right-3 -top-1 min-w-5 rounded-full bg-brand px-1 text-center text-xs leading-5 text-white lg:hidden">{open}</span>
                    )}
                  </span>
                  {item.label}
                  {item.href === "/admin/orders" && open > 0 && (
                    <span aria-hidden="true" className="ml-auto hidden min-w-7 rounded-full bg-brand px-2 text-center text-sm leading-7 text-white lg:block">{open}</span>
                  )}
                </Link>
              );
            })}
          </div>
        </nav>

        {children}

        {notice && (
          <div role="status" className="fixed inset-x-4 bottom-24 z-30 mx-auto flex max-w-xl items-center justify-between gap-3 rounded-lg bg-ink p-4 text-lg font-bold text-white lg:bottom-6">
            {notice.text}
            {notice.undo && <button type="button" onClick={notice.undo} className="min-h-12 shrink-0 px-2 text-white underline">되돌리기</button>}
          </div>
        )}
        {error && (
          <div className="fixed inset-x-4 bottom-24 z-30 mx-auto max-w-xl lg:bottom-6"><ErrorNote>{error}</ErrorNote></div>
        )}
      </div>
    </AdminContext.Provider>
  );
}

/** 페이지마다 같은 제목 줄과 여백을 쓰게 하는 틀. */
export function AdminPage({ title, back, narrow, needsData = true, children }: {
  title: string;
  back?: { label: string; onClick: () => void; phoneOnly?: boolean };
  narrow?: boolean;
  needsData?: boolean;
  children: ReactNode;
}) {
  const { ready, failed } = useAdminData();
  const width = narrow ? "max-w-2xl" : "max-w-5xl";
  return (
    <>
      <Head><title>{`${title} | ${BRAND.name}`}</title></Head>
      <header className="sticky top-0 z-10 border-b-2 border-line bg-white">
        <div className={`mx-auto flex min-h-16 items-center gap-2 px-4 ${width}`}>
          {back && (
            <button type="button" onClick={back.onClick} className={`min-h-12 shrink-0 pr-3 text-lg font-bold text-ink ${back.phoneOnly ? "md:hidden" : ""}`}>
              ← {back.label}
            </button>
          )}
          <h1 className="font-display text-2xl font-semibold">{title}</h1>
        </div>
      </header>
      <main className={`mx-auto space-y-6 px-4 py-5 ${width}`}>
        {needsData && failed && <ErrorNote>자료를 불러오지 못했어요. 인터넷을 확인하고 화면을 새로 열어주세요.</ErrorNote>}
        {needsData && !ready ? !failed && <p className="p-8 text-center text-xl">불러오는 중...</p> : children}
      </main>
    </>
  );
}
