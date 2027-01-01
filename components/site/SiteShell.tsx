import { useEffect, useState, type ReactNode } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useUser } from "../../context/UserContext";
import { BRAND } from "../../lib/brand";
import { ADMIN_EMAIL } from "../../lib/useAdmin";

const MENU = [
  { href: "/products", label: "상품" },
  { href: "/body-measurements", label: "치수 재는 법" },
  { href: "/consultation", label: "제작 문의" },
];

/** 손님이 보는 모든 페이지의 머리글과 바닥글. */
export default function SiteShell({ children }: { children: ReactNode }) {
  const { user, loading } = useUser();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const close = () => setOpen(false);
    router.events.on("routeChangeStart", close);
    return () => router.events.off("routeChangeStart", close);
  }, [router.events]);

  const account = loading ? null : !user ? { href: "/login", label: "로그인" }
    : user.email === ADMIN_EMAIL ? { href: "/admin", label: "관리자" } : { href: "/my-info", label: "내 정보" };
  const links = account ? [...MENU, account] : MENU;
  const current = (href: string) => (router.pathname === href ? ("page" as const) : undefined);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-white">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5">
          <Link href="/" className="flex min-h-12 items-center font-display text-2xl font-semibold">{BRAND.name}</Link>
          <nav aria-label="주 메뉴" className="hidden items-center gap-9 md:flex">
            {links.map((link) => (
              <Link key={link.href} href={link.href} aria-current={current(link.href)}
                className={`flex min-h-12 items-center border-b-2 pt-0.5 font-medium ${current(link.href) ? "border-brand" : "border-transparent hover:border-line"}`}>
                {link.label}
              </Link>
            ))}
          </nav>
          <button type="button" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(!open)} className="min-h-12 pl-4 font-medium md:hidden">
            {open ? "닫기" : "메뉴"}
          </button>
        </div>
        {open && (
          <nav id="site-menu" aria-label="주 메뉴" className="absolute inset-x-0 top-full border-b border-line bg-white px-5 pb-4 shadow-lg md:hidden">
            {links.map((link) => (
              <Link key={link.href} href={link.href} aria-current={current(link.href)} className="flex min-h-14 items-center border-b border-line text-xl font-medium last:border-0">
                {link.label}
              </Link>
            ))}
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-ink text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-12 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-display text-2xl font-semibold">{BRAND.name}</p>
            <p className="mt-1 text-white/75">{BRAND.tagline}</p>
          </div>
          <nav aria-label="바닥글 메뉴" className="flex flex-wrap gap-x-7">
            {MENU.map((link) => <Link key={link.href} href={link.href} className="flex min-h-12 items-center text-white/85 hover:text-white">{link.label}</Link>)}
            <Link href="/admin" className="flex min-h-12 items-center text-white/85 hover:text-white">관리자</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}

/** 안쪽 페이지의 제목과 여백. */
export function SitePage({ title, intro, narrow, children }: { title: string; intro?: ReactNode; narrow?: boolean; children: ReactNode }) {
  return (
    <>
      <PageTitle title={title} />
      <div className={`mx-auto px-5 py-12 md:py-16 ${narrow ? "max-w-2xl" : "max-w-6xl"}`}>
        <h1 className="font-display text-4xl font-semibold leading-tight md:text-5xl">{title}</h1>
        {intro && <p className="mt-4 max-w-xl text-lg text-muted">{intro}</p>}
        <div className="mt-10">{children}</div>
      </div>
    </>
  );
}

export const PageTitle = ({ title }: { title: string }) => <Head><title>{`${title} | ${BRAND.name}`}</title></Head>;
