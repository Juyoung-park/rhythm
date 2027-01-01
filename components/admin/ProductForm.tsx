import { useRef, useState, type ChangeEvent } from "react";
import { formatWon, parsePrice } from "../../lib/orders";
import { shrinkPhoto } from "../../lib/photo";
import { deleteProduct, saveProduct } from "../../lib/saveData";
import { Button, ConfirmDelete, ErrorNote, Field } from "./ui";

export interface Product {
  id: string;
  name?: string;
  price?: number;
  description?: string;
  imageUrl?: string;
  sizes?: string[];
  colors?: string[];
  active?: boolean;
  createdAt?: { toMillis?: () => number } | null;
}

function PickMany({ label, options, value, onChange, placeholder }: {
  label: string; options: string[]; value: string[]; onChange: (value: string[]) => void; placeholder: string;
}) {
  const [text, setText] = useState("");
  const all = Array.from(new Set([...value, ...options]));
  const add = () => {
    const item = text.trim();
    if (item && !value.includes(item)) onChange([...value, item]);
    setText("");
  };
  return (
    <div role="group" aria-label={label}>
      <h3 className="text-lg font-bold">{label}</h3>
      <div className="mt-2 flex flex-wrap gap-2">
        {all.map((item) => {
          const on = value.includes(item);
          return (
            <button
              key={item} type="button" aria-pressed={on} onClick={() => onChange(on ? value.filter((v) => v !== item) : [...value, item])}
              className={`min-h-12 rounded-xl border-2 px-4 text-lg ${on ? "border-purple-700 bg-purple-100 font-bold text-purple-900" : "border-gray-300 bg-white"}`}
            >
              {item}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex gap-2">
        <input
          aria-label={`${label} 직접 적기`} value={text} placeholder={placeholder} autoComplete="off" onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) { e.preventDefault(); add(); } }}
          className="min-h-14 min-w-0 flex-1 rounded-2xl border-2 border-gray-300 bg-white px-4 text-xl outline-none focus:border-purple-600"
        />
        <Button kind="outline" onClick={add}>추가</Button>
      </div>
    </div>
  );
}

const photoButton = "flex min-h-14 cursor-pointer items-center justify-center rounded-2xl border-2 px-4 text-lg font-bold focus-within:ring-4 focus-within:ring-purple-300";

export default function ProductForm({ product, sizeOptions, colorOptions, onDone, onCancel }: {
  product?: Product; sizeOptions: string[]; colorOptions: string[]; onDone: (message: string) => void; onCancel: () => void;
}) {
  const [name, setName] = useState(product?.name ?? "");
  const [price, setPrice] = useState(product?.price ? String(product.price) : "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? "");
  const [sizes, setSizes] = useState(product?.sizes ?? []);
  const [colors, setColors] = useState(product?.colors ?? []);
  const [active, setActive] = useState(product?.active !== false);
  const [reading, setReading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const busy = useRef(false);

  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setReading(true);
    setError("");
    try {
      setImageUrl(await shrinkPhoto(file));
    } catch (err) {
      console.error("사진 처리 실패:", err);
      setError("이 사진은 쓸 수 없어요. 다른 사진을 골라주세요.");
    } finally {
      setReading(false);
    }
  };

  const save = async () => {
    if (busy.current) return;
    const amount = parsePrice(price);
    if (!name.trim()) return setError("상품 이름을 적어주세요.");
    if (amount === undefined) return setError("가격을 숫자로 적어주세요.");
    if (!navigator.onLine) return setError("인터넷이 끊겨 있어요. 연결한 뒤 다시 눌러주세요.");
    busy.current = true;
    setSaving(true);
    setError("");
    try {
      await saveProduct(product?.id ?? null, { name: name.trim(), price: amount, description: description.trim(), imageUrl, sizes, colors, active });
      onDone(product ? "상품을 고쳤어요." : "상품을 올렸어요.");
    } catch (err) {
      console.error("상품 저장 실패:", err);
      setError("저장하지 못했어요. 적은 내용은 그대로 있으니 다시 눌러주세요.");
      busy.current = false;
      setSaving(false);
    }
  };

  const amount = parsePrice(price);
  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-2 text-lg font-bold">사진</h3>
        {reading ? <p role="status" className="p-6 text-center text-lg">사진을 준비하는 중...</p>
          : imageUrl ? <img src={imageUrl} alt="상품 사진" className="max-h-96 w-full rounded-2xl border-2 border-gray-200 bg-white object-contain" />
          : <p className="rounded-2xl border-2 border-dashed border-gray-300 p-8 text-center text-lg text-gray-600">아직 사진이 없어요.</p>}
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className={`${photoButton} border-purple-700 bg-purple-700 text-white`}>사진 찍기
            <input type="file" accept="image/*" capture="environment" onChange={pick} className="sr-only" />
          </label>
          <label className={`${photoButton} border-gray-300 bg-white`}>앨범에서 고르기
            <input type="file" accept="image/*" onChange={pick} className="sr-only" />
          </label>
        </div>
        {imageUrl && <Button kind="plain" className="!px-0" onClick={() => setImageUrl("")}>사진 빼기</Button>}
      </div>
      <Field label="상품 이름" value={name} onChange={(e) => setName(e.target.value)} />
      <Field label="가격 (원)" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} hint={amount ? formatWon(amount) : undefined} />
      <label className="block">
        <span className="text-lg font-bold">설명</span>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4}
          className="mt-1 w-full rounded-2xl border-2 border-gray-300 bg-white p-4 text-xl outline-none focus:border-purple-600" />
      </label>
      <PickMany label="사이즈" options={sizeOptions} value={sizes} onChange={setSizes} placeholder="다른 사이즈" />
      <PickMany label="색상" options={colorOptions} value={colors} onChange={setColors} placeholder="다른 색상" />
      <label className="flex min-h-14 items-center gap-3 rounded-2xl border-2 border-gray-300 bg-white px-4 text-xl font-bold">
        <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="h-7 w-7 accent-purple-700" />
        손님에게 보이기
      </label>
      {error && <ErrorNote>{error}</ErrorNote>}
      <Button onClick={save} disabled={saving || reading} className="w-full text-xl">{saving ? "저장하는 중..." : product ? "저장" : "상품 올리기"}</Button>
      <Button kind="outline" onClick={onCancel} disabled={saving} className="w-full">그만두기</Button>
      {product && (
        <ConfirmDelete label="이 상품 지우기" question="이 상품을 완전히 지울까요? 되돌릴 수 없어요. 잠깐 내리려면 '손님에게 보이기'만 꺼주세요."
          onDelete={() => deleteProduct(product.id).then(() => onDone("상품을 지웠어요."))} />
      )}
    </div>
  );
}
