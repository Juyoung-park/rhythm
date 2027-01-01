import { useState } from "react";
import { MEASURES, needsUnit, TEXT_MEASURES, withUnit, type MeasureKey, type Measurements } from "../lib/orders";

interface Props {
  keys: MeasureKey[];
  values: Measurements;
  saved?: Measurements;
  onChange: (key: MeasureKey, value: string) => void;
}

export default function MeasureInputs({ keys, values, saved, onChange }: Props) {
  const [showAll, setShowAll] = useState(false);
  const shown = MEASURES.filter(({ key }) => showAll || keys.includes(key));
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {shown.map(({ key, label }) => {
          const before = saved?.[key];
          const changed = !!before && !!values[key] && values[key] !== before;
          return (
            <label key={key} className={`rounded-lg border p-3 ${changed ? "border-ink bg-surface" : "border-edge bg-white"}`}>
              <span className="text-lg font-bold">{label}</span>
              <span className="flex items-baseline gap-1">
              <input
                value={values[key] ?? ""}
                onChange={(e) => onChange(key, e.target.value)}
                onFocus={(e) => e.target.select()}
                inputMode={TEXT_MEASURES.includes(key) ? "text" : "decimal"}
                autoComplete="off"
                className="w-full min-w-0 bg-transparent py-1 text-2xl font-bold outline-none"
              />
              {(!values[key]?.trim() || needsUnit(values[key])) && <span aria-hidden="true" className="text-lg text-muted">cm</span>}
              </span>
              {changed && <span className="block text-base text-ink">저장된 치수 {withUnit(before)}</span>}
            </label>
          );
        })}
      </div>
      {keys.length < MEASURES.length && (
        <button type="button" onClick={() => setShowAll(!showAll)} className="mt-2 min-h-12 text-lg font-bold text-ink underline underline-offset-4">
          {showAll ? "필요한 치수만 보기" : "다른 치수도 보기"}
        </button>
      )}
    </div>
  );
}
