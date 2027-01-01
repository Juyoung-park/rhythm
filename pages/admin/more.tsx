import { useState } from "react";
import Link from "next/link";
import { signOut } from "firebase/auth";
import { AdminPage, useAdminData } from "../../components/admin/AdminShell";
import InstallApp from "../../components/admin/InstallApp";
import { auth } from "../../lib/firebase";
import { downloadBackup } from "../../lib/saveData";

const row = "flex min-h-16 w-full items-center justify-between gap-3 border-b border-line bg-white px-2 text-left text-xl font-bold active:bg-surface";

export default function MorePage() {
  const { consultations, orders, ownerOf, ready, notify, setError } = useAdminData();
  const [working, setWorking] = useState(false);
  const waiting = consultations.filter((c) => (c.status ?? "pending") === "pending").length;
  const unlinked = ready ? orders.length - ownerOf.size : 0;

  const backup = async () => {
    setWorking(true);
    setError("");
    try {
      const counts = await downloadBackup();
      const count = (name: string) => counts.find((c) => c.name === name)?.count ?? 0;
      notify(`손님 ${count("users")}명, 주문 ${count("orders")}건을 파일로 내려받았어요.`);
    } catch (e) {
      console.error("백업 실패:", e);
      setError("백업 파일을 만들지 못했어요. 다시 눌러주세요.");
    } finally {
      setWorking(false);
    }
  };

  const logout = () => signOut(auth).catch((e) => {
    console.error("로그아웃 실패:", e);
    setError("로그아웃하지 못했어요. 다시 눌러주세요.");
  });

  return (
    <AdminPage narrow title="더보기" needsData={false}>
      <div>
        <Link className={row} href="/admin/consultations">상담 문의 {waiting > 0 && <span className="text-ink">새 상담 {waiting}건</span>}</Link>
        <button type="button" className={row} disabled={working} onClick={backup}>{working ? "만드는 중..." : "전체 기록 백업 받기"}</button>
        <InstallApp className={row} onInstalled={() => notify("앱을 설치했어요. 홈 화면의 '신나리'로 열 수 있어요.")} />
        <Link className={row} href="/products">손님이 보는 사이트</Link>
        <Link className={row} href="/admin/change-password">비밀번호 바꾸기</Link>
        <button type="button" className={`${row} text-brand`} onClick={logout}>로그아웃</button>
      </div>
      {unlinked > 0 && <p className="text-lg text-muted">손님과 연결되지 않은 주문이 {unlinked}건 있어요. 주문 현황의 전체에서 볼 수 있어요.</p>}
    </AdminPage>
  );
}
