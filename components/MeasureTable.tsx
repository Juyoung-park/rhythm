import { MEASURES, needsUnit, type MeasureKey, type Measurements } from "../lib/orders";

const GROUPS: { title: string; keys: MeasureKey[] }[] = [
  { title: "상의", keys: ["shoulderWidth", "bustCircumference", "sleeveLength", "topLength"] },
  { title: "하의", keys: ["waistCircumference", "hipCircumference", "thighCircumference", "crotchLength", "skirtLength", "pantsLength"] },
];

/** 사이즈를 맨 앞에 크게, 치수는 상의와 하의로 나눠 보여 준다. 적힌 치수만 나온다. */
export default function MeasureTable({ values, size }: { values: Measurements; size?: string }) {
  const groups = GROUPS.map(({ title, keys }) => ({ title, keys: keys.filter((key) => values[key]) })).filter(({ keys }) => keys.length);
  if (!size && !groups.length) return null;
  return (
    <div className="space-y-4">
      {size && (
        <p className="flex items-center gap-3">
          <span className="text-lg text-muted">사이즈</span>
          <strong className="rounded-md bg-brand px-4 py-1 font-display text-2xl font-semibold text-white">{size}</strong>
        </p>
      )}
      {groups.map(({ title, keys }) => (
        <section key={title} aria-label={`${title} 치수`}>
          <p className="border-b border-ink pb-1 text-base font-bold">{title}</p>
          <dl className="grid grid-cols-[repeat(auto-fill,minmax(6rem,1fr))]">
            {keys.map((key) => (
              <div key={key} className="border-b border-line py-2 pr-2">
                <dt className="text-base text-muted">{MEASURES.find((m) => m.key === key)?.label}</dt>
                <dd className="break-words font-display text-2xl font-semibold">
                  {values[key]}{needsUnit(values[key]) && <span className="ml-0.5 font-body text-base font-normal text-muted">cm</span>}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
