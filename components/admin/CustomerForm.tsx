import { useMemo, useRef, useState } from "react";
import {
  cleanMeasurements, formatPhone, invalidMeasures, measureLabel, MEASURES, organizationNames, sameOrganization,
  type Customer, type MeasureKey, type Measurements, type OrganizationType,
} from "../../lib/orders";
import { deleteCustomer, saveCustomer } from "../../lib/saveData";
import MeasureInputs from "../MeasureInputs";
import OrganizationField from "./OrganizationField";
import { Button, ConfirmDelete, ErrorNote, Field } from "../ui";

interface Props {
  customer?: Customer;
  initialName?: string;
  customers: Customer[];
  extraOrganizations: string[];
  onDone: (id: string, message: string) => void;
  onOpen: (id: string) => void;
  onCancel: () => void;
  onDeleted?: () => void;
  hasOrders?: boolean;
}

export default function CustomerForm({ customer, initialName = "", customers, extraOrganizations, onDone, onOpen, onCancel, onDeleted, hasOrders }: Props) {
  const [before] = useState(() => cleanMeasurements(customer));
  const [form, setForm] = useState({
    name: customer?.name ?? initialName,
    phone: formatPhone(customer?.phone),
    address: customer?.address ?? "",
    size: customer?.size ?? "",
    additionalInfo: customer?.additionalInfo ?? "",
    carNumber: String(customer?.carNumber ?? ""),
  });
  const [measures, setMeasures] = useState<Measurements>(before);
  const organizations = useMemo(() => organizationNames(customers, extraOrganizations), [customers, extraOrganizations]);
  const [belongs, setBelongs] = useState<{ type: OrganizationType | ""; value: string; adding: boolean }>(() => {
    const value = customer?.organization?.trim() ?? "";
    return { type: value ? (sameOrganization(organizations.country, value) ? "country" : "general") : "", value, adding: false };
  });
  const [more, setMore] = useState(!!customer);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const busy = useRef(false);

  const set = (key: keyof typeof form) => (value: string) => setForm((prev) => ({ ...prev, [key]: value }));
  const name = form.name.trim();
  const same = name ? customers.filter((c) => c.id !== customer?.id && c.name?.trim() === name) : [];

  const save = async () => {
    if (busy.current) return;
    const filled = cleanMeasurements(measures);
    const wrong = invalidMeasures(filled);
    if (!name) return setError("이름을 적어주세요.");
    if (belongs.type && !belongs.value.trim()) return setError(belongs.type === "country" ? "지부를 골라주세요. 모르면 '지부 모름'을 고르세요." : "모임을 골라주세요. 없으면 '소속 없음'을 누르세요.");
    if (wrong.length) return setError(`${wrong.map(measureLabel).join(", ")} 치수는 숫자로 적어주세요.`);
    if (!navigator.onLine) return setError("인터넷이 끊겨 있어요. 연결한 뒤 다시 눌러주세요.");
    busy.current = true;
    setSaving(true);
    setError("");
    try {
      const input = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, value.trim()])) as typeof form;
      // 새로 적은 이름이 이미 있는 소속이면 그 이름과 묶음을 따른다.
      const typed = belongs.value.trim();
      const country = belongs.adding ? sameOrganization(organizations.country, typed) : undefined;
      const general = belongs.adding ? sameOrganization(organizations.general, typed) : undefined;
      const organization = country ?? general ?? typed;
      const organizationType = country ? "country" : general ? "general" : belongs.type;
      const phone = input.phone.replace(/\D/g, "");
      // 임시 번호는 화면에 안 보이므로, 손대지 않았으면 원래 값을 그대로 둔다.
      input.phone = phone || (customer?.phone && !formatPhone(customer.phone) ? customer.phone : "");
      const cleared = (Object.keys(before) as MeasureKey[]).filter((key) => !filled[key]);
      const id = await saveCustomer(customer?.id ?? null, { ...input, organization, organizationType }, filled, cleared);
      onDone(id, customer ? "손님 정보를 고쳤어요." : "새 손님을 저장했어요.");
    } catch (e) {
      console.error("손님 저장 실패:", e);
      setError("저장하지 못했어요. 적은 내용은 그대로 있으니 다시 눌러주세요.");
      busy.current = false;
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold">{customer ? "손님 정보 고치기" : "새 손님"}</h2>
      <Field label="이름" value={form.name} onChange={(e) => set("name")(e.target.value)} />
      {!customer && same.length > 0 && (
        <div className="rounded-lg border border-edge bg-surface p-4 text-lg">
          <p className="font-bold">같은 이름의 손님이 이미 있어요.</p>
          {same.map((c) => (
            <Button key={c.id} kind="outline" className="mt-2 w-full text-left" onClick={() => onOpen(c.id)}>
              {c.name} {c.organization && `· ${c.organization}`} {formatPhone(c.phone)} 보기
            </Button>
          ))}
        </div>
      )}
      <Field label="전화번호" type="tel" inputMode="tel" value={form.phone} onChange={(e) => set("phone")(e.target.value)} placeholder="모르면 비워 두세요" />
      <OrganizationField names={organizations} {...belongs} onChange={setBelongs} />
      <Field label="배송주소" value={form.address} onChange={(e) => set("address")(e.target.value)} placeholder="없으면 비워 두세요" />
      {more ? (
        <>
          <Field label="사이즈" value={form.size} onChange={(e) => set("size")(e.target.value)} placeholder="예: L, 77" />
          <div>
            <h3 className="mb-2 text-lg font-bold">치수 (cm)</h3>
            <MeasureInputs keys={MEASURES.map((m) => m.key)} values={measures} onChange={(key, value) => setMeasures((prev) => ({ ...prev, [key]: value }))} />
          </div>
          <Field label="차량번호" value={form.carNumber} onChange={(e) => set("carNumber")(e.target.value)} />
          <label className="block">
            <span className="text-lg font-bold">손님 메모</span>
            <textarea value={form.additionalInfo} onChange={(e) => set("additionalInfo")(e.target.value)} rows={3}
              className="mt-1 w-full rounded-lg border border-edge bg-white p-4 text-xl outline-none focus:border-ink" />
          </label>
        </>
      ) : (
        <Button kind="outline" className="w-full" onClick={() => setMore(true)}>치수도 적기</Button>
      )}
      {error && <ErrorNote>{error}</ErrorNote>}
      <Button onClick={save} disabled={saving} className="w-full text-xl">{saving ? "저장하는 중..." : "저장"}</Button>
      <Button kind="outline" onClick={onCancel} disabled={saving} className="w-full">그만두기</Button>
      {customer && onDeleted && (hasOrders
        ? <p className="text-base text-muted">주문 기록이 있는 손님은 지울 수 없어요.</p>
        : <ConfirmDelete label="이 손님 지우기" question={`${customer.name} 손님을 지울까요? 되돌릴 수 없어요.`} onDelete={() => deleteCustomer(customer.id).then(onDeleted)} />)}
    </div>
  );
}
