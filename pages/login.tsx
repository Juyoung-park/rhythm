import { useState, type FormEvent } from "react";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { useRouter } from "next/router";
import { SitePage } from "../components/site/SiteShell";
import { Button, ErrorNote, Field } from "../components/ui";
import { auth, db } from "../lib/firebase";
import { one } from "../lib/query";
import { ADMIN_EMAIL } from "../lib/useAdmin";

const MESSAGES: Record<string, string> = {
  "auth/email-already-in-use": "이미 가입한 이메일이에요. 로그인해 주세요.",
  "auth/user-not-found": "이메일이나 비밀번호가 맞지 않아요.",
  "auth/wrong-password": "이메일이나 비밀번호가 맞지 않아요.",
  "auth/invalid-credential": "이메일이나 비밀번호가 맞지 않아요.",
  "auth/weak-password": "비밀번호는 6자 이상으로 정해주세요.",
  "auth/invalid-email": "이메일 주소를 다시 확인해주세요.",
  "auth/too-many-requests": "시도가 너무 많았어요. 잠시 후 다시 해주세요.",
  "auth/network-request-failed": "인터넷 연결을 확인해주세요.",
};

export default function LoginPage() {
  const router = useRouter();
  const [joining, setJoining] = useState(false);
  const [form, setForm] = useState({ email: "", password: "", name: "", phone: "", organization: "", address: "" });
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const set = (key: keyof typeof form) => (value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (working) return;
    setWorking(true);
    setError("");
    const email = form.email.trim();
    try {
      if (joining) {
        const { user } = await createUserWithEmailAndPassword(auth, email, form.password);
        try {
          await setDoc(doc(db, "users", user.uid), {
            email, name: form.name.trim(), phone: form.phone.trim(), organization: form.organization.trim(), address: form.address.trim(), carNumber: "",
            createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
          });
        } catch (err) {
          // 가입은 됐으므로 내 정보에서 이어서 적게 한다.
          console.error("손님 정보 저장 실패:", err);
          await router.push("/my-info?tab=info");
          return;
        }
      } else {
        await signInWithEmailAndPassword(auth, email, form.password);
      }
      const next = one(router.query.next);
      // 다른 사이트 주소로 보내지 않도록 이 사이트 안의 경로만 받는다.
      await router.push(email.toLowerCase() === ADMIN_EMAIL ? "/admin" : /^\/(?![/\\])/.test(next) ? next : "/products");
    } catch (err) {
      const code = (err as { code?: string }).code ?? "";
      if (!MESSAGES[code]) console.error("로그인 실패:", err);
      setError(MESSAGES[code] ?? "잠시 문제가 생겼어요. 다시 해주세요.");
      setWorking(false);
    }
  };

  return (
    <SitePage narrow title={joining ? "회원가입" : "로그인"} intro={joining ? "가입하시면 주문 내역과 치수를 언제든 볼 수 있어요." : undefined}>
      <form onSubmit={submit} className="space-y-6">
        <Field label="이메일" type="email" required value={form.email} onChange={(e) => set("email")(e.target.value)} autoComplete="username" />
        <Field label="비밀번호" type="password" required minLength={joining ? 6 : undefined} value={form.password} onChange={(e) => set("password")(e.target.value)}
          autoComplete={joining ? "new-password" : "current-password"} hint={joining ? "6자 이상으로 정해주세요." : undefined} />
        {joining && (
          <>
            <Field label="이름" required value={form.name} onChange={(e) => set("name")(e.target.value)} autoComplete="name" />
            <Field label="연락처" type="tel" required value={form.phone} onChange={(e) => set("phone")(e.target.value)} autoComplete="tel" />
            <Field label="소속 (선택)" value={form.organization} onChange={(e) => set("organization")(e.target.value)} placeholder="팀이나 선생님 이름" />
            <Field label="주소 (선택)" value={form.address} onChange={(e) => set("address")(e.target.value)} autoComplete="street-address" />
          </>
        )}
        {error && <ErrorNote>{error}</ErrorNote>}
        <Button type="submit" disabled={working} className="w-full">{working ? "잠시만요..." : joining ? "가입하기" : "로그인"}</Button>
      </form>
      <p className="mt-6 text-lg">
        {joining ? "이미 가입하셨나요?" : "처음이신가요?"}{" "}
        <button type="button" className="min-h-12 font-bold underline underline-offset-4" onClick={() => { setJoining(!joining); setError(""); }}>{joining ? "로그인" : "회원가입"}</button>
      </p>
    </SitePage>
  );
}
