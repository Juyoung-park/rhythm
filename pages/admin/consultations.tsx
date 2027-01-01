import { useRouter } from "next/router";
import { AdminPage, useAdminData } from "../../components/admin/AdminShell";
import { Card, Chips } from "../../components/admin/ui";
import { formatDay, formatPhone, toDateKey } from "../../lib/orders";
import { updateConsultation } from "../../lib/saveData";

const STATUS: Record<string, string> = { pending: "새 상담", contacted: "연락함", in_progress: "상담 중", completed: "끝남", cancelled: "취소" };

export default function ConsultationsPage() {
  const router = useRouter();
  const { consultations, notify, setError } = useAdminData();

  const change = async (id: string, label: string) => {
    const status = Object.keys(STATUS).find((key) => STATUS[key] === label)!;
    try {
      await updateConsultation(id, status);
      notify(`'${label}'(으)로 바꿨어요.`);
    } catch (e) {
      console.error("상담 상태 변경 실패:", e);
      setError("바꾸지 못했어요. 다시 눌러주세요.");
    }
  };

  return (
    <AdminPage title="상담 문의" back={{ label: "더보기", onClick: () => router.push("/admin/more") }}>
      {consultations.length === 0 && <p className="text-lg text-gray-600">아직 상담 문의가 없어요.</p>}
      <div className="grid items-start gap-4 md:grid-cols-2">
        {consultations.map((c) => {
          const phone = formatPhone(c.phone) || c.phone;
          const made = c.createdAt?.toDate?.();
          const rows = [
            ["종류", c.consultationType], ["예산", c.budget], ["공연일", c.performanceDate],
            ["희망 날짜", [c.preferredDate, c.preferredTime].filter(Boolean).join(" ")], ["이메일", c.email],
          ].filter(([, value]) => value);
          return (
            <Card key={c.id}>
              <p className="text-base text-gray-600">{made ? formatDay(toDateKey(made)) : "날짜 모름"}</p>
              <h2 className="text-xl font-bold">{c.name || "이름 없음"}{c.teamName && ` · ${c.teamName}`}</h2>
              {phone && <a href={`tel:${phone}`} className="flex min-h-12 items-center text-lg text-purple-700 underline underline-offset-4">{phone} 전화하기</a>}
              {c.message && <p className="my-2 whitespace-pre-wrap break-words rounded-xl bg-amber-50 p-3 text-lg">{c.message}</p>}
              {rows.map(([label, value]) => <p key={label} className="break-words text-lg"><b>{label}</b> {value}</p>)}
              <Chips label="상담 상태" options={Object.values(STATUS)} value={STATUS[c.status ?? "pending"] ?? ""} onPick={(label) => change(c.id, label)} />
            </Card>
          );
        })}
      </div>
    </AdminPage>
  );
}
