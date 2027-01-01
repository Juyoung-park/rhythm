import "../styles/globals.css";
import type { AppProps } from "next/app";
import { IBM_Plex_Sans_KR, Noto_Serif_KR } from "next/font/google";
import AdminShell from "../components/admin/AdminShell";
import SiteShell from "../components/site/SiteShell";
import { UserProvider } from "../context/UserContext";

// 한글 글꼴은 조각이 많아 미리 받지 않고, 화면에 쓰인 글자만 받게 둔다.
const display = Noto_Serif_KR({ weight: ["600"], preload: false, display: "swap" });
const body = IBM_Plex_Sans_KR({ weight: ["400", "500", "700"], preload: false, display: "swap" });

export default function App({ Component, pageProps, router }: AppProps) {
  const page = <Component {...pageProps} />;
  return (
    <UserProvider>
      <style jsx global>{`
        :root {
          --font-display: ${display.style.fontFamily};
          --font-body: ${body.style.fontFamily};
        }
      `}</style>
      {router.pathname.startsWith("/admin") ? <AdminShell>{page}</AdminShell> : <SiteShell>{page}</SiteShell>}
    </UserProvider>
  );
}
