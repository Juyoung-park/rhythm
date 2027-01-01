import { MEASURES, needsUnit, type MeasureKey, type Measurements } from "../lib/orders";

const W = 358;
const H = 560;
const SCALE = H / 1140;
const LEFT = (W - 500 * SCALE) / 2;

// x, y는 measure-front.webp(500×1140) 안의 자리, row는 글자가 놓이는 높이다.
const SPOTS: { key: MeasureKey; side: "left" | "right"; x: number; y: number; row: number }[] = [
  { key: "shoulderWidth", side: "left", x: 137, y: 86, row: 60 },
  { key: "bustCircumference", side: "left", x: 160, y: 213, row: 140 },
  { key: "sleeveLength", side: "left", x: 110, y: 332, row: 220 },
  { key: "topLength", side: "left", x: 152, y: 403, row: 300 },
  { key: "waistCircumference", side: "right", x: 338, y: 313, row: 60 },
  { key: "crotchLength", side: "right", x: 250, y: 475, row: 150 },
  { key: "hipCircumference", side: "right", x: 370, y: 448, row: 240 },
  { key: "thighCircumference", side: "right", x: 352, y: 551, row: 320 },
  { key: "skirtLength", side: "right", x: 346, y: 731, row: 405 },
  { key: "pantsLength", side: "right", x: 304, y: 1026, row: 500 },
];

/** 몸 그림에서 재는 자리와 저장된 치수를 선으로 잇는다. 적힌 치수만 나온다. */
export default function MeasureFigure({ values }: { values: Measurements }) {
  const spots = SPOTS.filter(({ key }) => values[key]);
  return (
    <div className="relative mx-auto w-full max-w-[24rem]" style={{ aspectRatio: `${W} / ${H}` }}>
      <img src="/measure-front.webp" alt="" className="absolute left-1/2 top-0 h-full -translate-x-1/2 mix-blend-multiply brightness-[1.03]" />
      <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full fill-brand stroke-brand">
        {spots.map(({ key, side, x, y, row }) => (
          <g key={key}>
            <path d={`M${side === "left" ? 80 : W - 88} ${row}L${LEFT + x * SCALE} ${y * SCALE}`} strokeWidth="1.3" />
            <circle cx={LEFT + x * SCALE} cy={y * SCALE} r="4" stroke="none" />
          </g>
        ))}
      </svg>
      <dl>
        {spots.map(({ key, side, row }) => (
          <div key={key} className={`absolute -translate-y-1/2 ${side === "left" ? "left-0 w-[5rem]" : "right-0 w-[5.25rem]"}`} style={{ top: `${(row / H) * 100}%` }}>
            <dt className="text-base leading-tight text-muted">{MEASURES.find((m) => m.key === key)?.label}</dt>
            <dd className={`break-words font-display font-semibold leading-tight ${values[key]!.length > 4 ? "text-xl" : "text-[1.7rem]"}`}>
              {values[key]}{needsUnit(values[key]) && <span className="ml-0.5 font-body text-sm font-normal text-muted">cm</span>}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
