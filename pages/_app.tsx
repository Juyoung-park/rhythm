import "../styles/globals.css";
import type { AppProps } from "next/app";
import AdminShell from "../components/admin/AdminShell";
import { UserProvider } from "../context/UserContext";

export default function App({ Component, pageProps, router }: AppProps) {
  const page = <Component {...pageProps} />;
  return <UserProvider>{router.pathname.startsWith("/admin") ? <AdminShell>{page}</AdminShell> : page}</UserProvider>;
}
