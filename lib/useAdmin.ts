import { useEffect } from "react";
import { useRouter } from "next/router";
import { useUser } from "../context/UserContext";

export const ADMIN_EMAIL = "admin@rhythm.com";

/** 로그인 확인이 끝난 뒤에만 판단한다. 확인 중에 로그인 화면으로 보내면 새로고침할 때마다 튕긴다. */
export function useAdmin(): boolean {
  const { user, loading } = useUser();
  const router = useRouter();
  const isAdmin = user?.email === ADMIN_EMAIL;

  useEffect(() => {
    if (!loading && !isAdmin) router.replace("/login");
  }, [loading, isAdmin, router]);

  return isAdmin;
}
