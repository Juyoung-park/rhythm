import { useState, type FormEvent } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { useRouter } from "next/router";
import { SitePage } from "../components/site/SiteShell";
import { Button, Chips, ErrorNote, Field, TextArea } from "../components/ui";
import { useUser } from "../context/UserContext";
import { db } from "../lib/firebase";

const TYPES: Record<string, string> = { 상담: "일반 상담", 맞춤제작: "맞춤 제작", 견적: "견적 요청", 기타: "기타" };
const BUDGETS = ["50만원 이하", "50만원 - 100만원", "100만원 - 200만원", "200만원 - 300만원", "300만원 이상"];

export default function ConsultationPage() {
  const { user } = useUser();
  const router = useRouter();
  const [form, setForm] = useState({
    name: "", phone: "", email: "", teamName: "", consultationType: "맞춤제작", preferredDate: "", preferredTime: "", performanceDate: "", budget: "", message: "",
  });
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const set = (key: keyof typeof form) => (value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      await addDoc(collection(db, "consultations"), {
        ...form, email: form.email.trim() || user?.email || "",
        userId: user?.uid ?? null, userEmail: user?.email ?? null,
        status: "pending", createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
      });
      setDone(true);
      window.scrollTo(0, 0);
    } catch (err) {
      console.error("문의 저장 실패:", err);
      setError("문의를 보내지 못했어요. 적은 내용은 그대로 있으니 다시 눌러주세요.");
    } finally {
      setSaving(false);
    }
  };

  if (done) {
    return (
      <SitePage narrow title="문의를 받았어요" intro="확인한 뒤 적어 주신 연락처로 연락드릴게요.">
        <Button onClick={() => router.push("/products")}>상품 보기</Button>
      </SitePage>
    );
  }

  return (
    <SitePage narrow title="제작 문의" intro="이름, 연락처, 원하는 옷만 적어 주셔도 됩니다.">
      <form onSubmit={submit} className="space-y-7">
        <Field label="이름" required value={form.name} onChange={(e) => set("name")(e.target.value)} autoComplete="name" />
        <Field label="연락처" required type="tel" inputMode="tel" value={form.phone} onChange={(e) => set("phone")(e.target.value)} autoComplete="tel" />
        <div>
          <h2 className="font-bold">문의 종류</h2>
          <Chips label="문의 종류" options={Object.values(TYPES)} value={TYPES[form.consultationType]} onPick={(label) => set("consultationType")(Object.keys(TYPES).find((key) => TYPES[key] === label)!)} />
        </div>
        <TextArea label="원하는 옷" required rows={5} value={form.message} onChange={(e) => set("message")(e.target.value)} placeholder="옷 종류, 색상, 몇 벌인지 편하게 적어주세요." />
        <div className="space-y-7 border-t border-line pt-7">
          <p className="text-muted">아래는 아시는 것만 적어주세요.</p>
          <Field label="팀 이름" value={form.teamName} onChange={(e) => set("teamName")(e.target.value)} />
          <div className="grid gap-7 sm:grid-cols-2">
            <Field label="옷을 입을 날" type="date" value={form.performanceDate} onChange={(e) => set("performanceDate")(e.target.value)} />
            <Field label="연락받고 싶은 날" type="date" value={form.preferredDate} onChange={(e) => set("preferredDate")(e.target.value)} />
          </div>
          <div>
            <h2 className="font-bold">예산</h2>
            <Chips label="예산" options={BUDGETS} value={form.budget} onPick={(value) => set("budget")(value === form.budget ? "" : value)} />
          </div>
          <Field label="이메일" type="email" value={form.email} onChange={(e) => set("email")(e.target.value)} autoComplete="email" />
        </div>
        {error && <ErrorNote>{error}</ErrorNote>}
        <Button type="submit" disabled={saving} className="w-full">{saving ? "보내는 중..." : "문의 보내기"}</Button>
      </form>
    </SitePage>
  );
}
