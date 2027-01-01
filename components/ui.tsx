import { useState } from "react";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import { normalizeStatus, STATUS_LABEL, type Status } from "../lib/orders";

const styles = {
  primary: "bg-brand text-white hover:bg-brand-dark",
  outline: "border border-edge bg-white text-ink active:bg-surface",
  plain: "text-ink underline underline-offset-4",
  danger: "border border-brand bg-white text-brand hover:bg-brand-tint",
};

export function Button({ kind = "primary", className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: keyof typeof styles }) {
  return (
    <button
      type="button"
      className={`min-h-14 rounded-md px-5 py-3 text-lg font-bold disabled:opacity-50 ${styles[kind]} ${className}`}
      {...props}
    />
  );
}

export function Field({ label, hint, className = "", ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className="text-lg font-bold">{label}</span>
      <input
        className="mt-1 min-h-14 w-full rounded-md border border-edge bg-white px-4 text-xl outline-none focus:border-ink focus:ring-1 focus:ring-ink"
        autoComplete="off"
        {...props}
      />
      {hint && <span className="mt-1 block text-base text-muted">{hint}</span>}
    </label>
  );
}

export function TextArea({ label, hint, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; hint?: ReactNode }) {
  return (
    <label className="block">
      <span className="text-lg font-bold">{label}</span>
      <textarea rows={3} className="mt-1 w-full rounded-md border border-edge bg-white p-4 text-xl outline-none focus:border-ink focus:ring-1 focus:ring-ink" {...props} />
      {hint && <span className="mt-1 block text-base text-muted">{hint}</span>}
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
          className={`min-h-12 rounded-md border px-3 text-lg sm:px-4 md:px-3 lg:px-4 ${
            value === option ? "border-brand bg-brand font-bold text-white" : "border-edge bg-white"
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

const badge: Record<Status, string> = {
  pending: "bg-brand-tint text-brand-dark",
  processing: "bg-brand text-white",
  completed: "border border-line bg-white text-muted",
  cancelled: "border border-line bg-white text-muted line-through",
};

export function StatusBadge({ status }: { status?: string }) {
  const value = normalizeStatus(status);
  return <span className={`shrink-0 whitespace-nowrap rounded px-2 py-0.5 text-base font-bold ${badge[value]}`}>{STATUS_LABEL[value]}</span>;
}

export const ErrorNote = ({ children }: { children: ReactNode }) => (
  <p role="alert" className="rounded-md border border-brand bg-brand-tint p-4 text-lg font-bold text-brand">{children}</p>
);

export const Card = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <section className={`rounded-md border border-line bg-white p-4 ${className}`}>{children}</section>
);

export const SearchInput = ({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (value: string) => void; placeholder: string }) => (
  <input
    type="search" aria-label={label} value={value} placeholder={placeholder} autoComplete="off" onChange={(e) => onChange(e.target.value)}
    className="min-h-14 w-full rounded-md border border-edge bg-white px-4 text-xl outline-none focus:border-ink focus:ring-1 focus:ring-ink"
  />
);

/** 지우기는 되돌릴 수 없으므로 항상 한 번 더 묻는다. */
export function ConfirmDelete({ label, question, onDelete }: { label: string; question: string; onDelete: () => Promise<void> }) {
  const [asking, setAsking] = useState(false);
  const [working, setWorking] = useState(false);
  const [failed, setFailed] = useState(false);
  if (!asking) return <Button kind="plain" className="w-full !text-brand" onClick={() => setAsking(true)}>{label}</Button>;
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
    <div className="space-y-3 rounded-md border border-brand bg-brand-tint p-4">
      <p className="text-lg font-bold">{question}</p>
      {failed && <p role="alert" className="text-lg text-brand">지우지 못했어요. 다시 눌러주세요.</p>}
      <div className="flex gap-3">
        <Button kind="outline" className="flex-1" disabled={working} onClick={() => setAsking(false)}>그만두기</Button>
        <Button kind="danger" className="flex-1" disabled={working} onClick={run}>{working ? "지우는 중..." : "지우기"}</Button>
      </div>
    </div>
  );
}
