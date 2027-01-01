import { useState } from "react";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { normalizeStatus, STATUS_LABEL, type Status } from "../../lib/orders";

const styles = {
  primary: "bg-purple-700 text-white active:bg-purple-800",
  outline: "border-2 border-gray-300 bg-white text-gray-900 active:bg-gray-100",
  plain: "text-purple-700 underline underline-offset-4",
  danger: "border-2 border-red-300 bg-white text-red-700 active:bg-red-50",
};

export function Button({ kind = "primary", className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: keyof typeof styles }) {
  return (
    <button
      type="button"
      className={`min-h-14 break-keep rounded-2xl px-5 py-3 text-lg font-bold disabled:opacity-50 ${styles[kind]} ${className}`}
      {...props}
    />
  );
}

export function Field({ label, hint, className = "", ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className="text-lg font-bold">{label}</span>
      <input
        className="mt-1 min-h-14 w-full rounded-2xl border-2 border-gray-300 bg-white px-4 text-xl outline-none focus:border-purple-600"
        autoComplete="off"
        {...props}
      />
      {hint && <span className="mt-1 block text-base text-gray-600">{hint}</span>}
    </label>
  );
}

export function Chips({ label, options, value, onPick }: { label: string; options: string[]; value: string; onPick: (value: string) => void }) {
  return (
    <div role="group" aria-label={label} className="mt-2 flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onPick(option)}
          className={`min-h-12 rounded-xl border-2 px-4 text-lg ${
            value === option ? "border-purple-700 bg-purple-100 font-bold text-purple-900" : "border-gray-300 bg-white"
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

const badge: Record<Status, string> = {
  pending: "bg-amber-100 text-amber-900",
  processing: "bg-blue-100 text-blue-900",
  completed: "bg-green-100 text-green-900",
  cancelled: "bg-gray-200 text-gray-700",
};

export function StatusBadge({ status }: { status?: string }) {
  const value = normalizeStatus(status);
  return <span className={`shrink-0 whitespace-nowrap rounded-lg px-2 py-1 text-base font-bold ${badge[value]}`}>{STATUS_LABEL[value]}</span>;
}

export const ErrorNote = ({ children }: { children: ReactNode }) => (
  <p role="alert" className="rounded-2xl border-2 border-red-300 bg-red-50 p-4 text-lg font-bold text-red-800">{children}</p>
);

export const Card = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <section className={`rounded-2xl border-2 border-gray-200 bg-white p-4 ${className}`}>{children}</section>
);

export const SearchInput = ({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (value: string) => void; placeholder: string }) => (
  <input
    type="search" aria-label={label} value={value} placeholder={placeholder} autoComplete="off" onChange={(e) => onChange(e.target.value)}
    className="min-h-14 w-full rounded-2xl border-2 border-gray-300 bg-white px-4 text-xl outline-none focus:border-purple-600"
  />
);

/** 지우기는 되돌릴 수 없으므로 항상 한 번 더 묻는다. */
export function ConfirmDelete({ label, question, onDelete }: { label: string; question: string; onDelete: () => Promise<void> }) {
  const [asking, setAsking] = useState(false);
  const [working, setWorking] = useState(false);
  const [failed, setFailed] = useState(false);
  if (!asking) return <Button kind="plain" className="w-full !text-red-700" onClick={() => setAsking(true)}>{label}</Button>;
  const run = async () => {
    setWorking(true);
    setFailed(false);
    try {
      await onDelete();
    } catch (error) {
      console.error("지우기 실패:", error);
      setFailed(true);
      setWorking(false);
    }
  };
  return (
    <div className="space-y-3 rounded-2xl border-2 border-red-300 bg-red-50 p-4">
      <p className="text-lg font-bold">{question}</p>
      {failed && <p role="alert" className="text-lg text-red-800">지우지 못했어요. 다시 눌러주세요.</p>}
      <div className="flex gap-3">
        <Button kind="outline" className="flex-1" disabled={working} onClick={() => setAsking(false)}>그만두기</Button>
        <Button kind="danger" className="flex-1" disabled={working} onClick={run}>{working ? "지우는 중..." : "지우기"}</Button>
      </div>
    </div>
  );
}
