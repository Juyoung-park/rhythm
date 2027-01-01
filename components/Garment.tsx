import { useId } from "react";
import { garmentColors, garmentPrint, garmentShape, type GarmentShape } from "../lib/garment";

// 그림 칸은 120×150. body는 옷 전체, second는 겹치는 천이나 그늘이다.
const SHAPES: Record<GarmentShape, { body: string; second: string }> = {
  dress: {
    body: "M44 27q16 15 32 0l10 7-7 30q-1 9 3 17l21 58q-43 15-86 0l21-58q4-8 3-17l-7-30Z",
    second: "M41 74q19 7 38 0l2 8 22 57q-16 6-34 7L60 84q-10 0-21-2Z",
  },
  skirt: { body: "M38 32h44l4 12 20 88q-46 16-92 0l20-88Z", second: "M38 32h44l3 9H35ZM66 41l10 96q17-1 30-5L86 41Z" },
  tiered: {
    body: "M38 32h44l4 12 8 26 8 4 5 32 7 4 4 26q-58 18-116 0l4-26 7-4 5-32 8-4 8-26Z",
    second: "M38 32h44l3 9H35ZM23 70q37 12 74 0l3 9q-40 12-80 0ZM11 106q49 14 98 0l4 9q-53 14-106 0Z",
  },
  wrap: {
    body: "M36 32h48l4 13q12 44 24 74l-13 20-12-13-12 20-15-16-15 18-12-18-16 12-9-22q16-38 24-75Z",
    second: "M36 32h48l3 9H33ZM35 62q30 8 62 36l14 22-12 19-12-13-12 20q-4-50-40-84Z",
  },
  pants: { body: "M36 32h48l5 30 9 82H70L60 72 50 144H22l9-82Z", second: "M36 32h48l1 8H35ZM60 72l10 72h28l-9-82-3-18q-4 22-26 28Z" },
  shorts: { body: "M36 32h48l12 56H66l-6-20-6 20H24Z", second: "M36 32h48l2 8H34ZM60 68l6 20h30L86 44q-6 18-26 24Z" },
  top: { body: "M43 27q17 16 34 0l16 7 17 48-15 6-12-29v62q-23 7-46 0V59L25 88l-15-6 17-48Z", second: "M62 40v82q12 0 21-3V59l12 29 15-6-17-48-16-7q-6 10-15 13Z" },
  sleeveless: { body: "M43 27q17 20 34 0l9 5q-5 18 2 32v57q-28 8-56 0V64q7-14 2-32Z", second: "M62 42v82q14 0 26-3V64q-7-14-2-32l-9-5q-6 11-15 15Z" },
  cardigan: { body: "M44 27 60 62l16-35 17 7 17 72-15 4-11-42v62q-11 3-22 3V70h-4v63q-11 0-22-3V68l-11 42-15-4 17-72Z", second: "M76 27 62 66v67q11 0 22-3V68l11 42 15-4-17-72Z" },
  other: { body: "M34 33h52l14 104q-40 14-80 0Z", second: "M62 33h24l14 104q-16 6-34 7Z" },
};
const MARKS = [[38, 52], [62, 48], [82, 60], [30, 80], [52, 74], [74, 88], [42, 104], [64, 112], [92, 108], [24, 124], [50, 130], [80, 130], [100, 130], [96, 74], [18, 100]];

/** 옷 이름과 색상에 맞춘 그림. 이름이 옆에 항상 함께 나오므로 화면 낭독기에는 읽히지 않는다. */
export default function Garment({ name, color, className = "h-36" }: { name?: string; color?: string; className?: string }) {
  const clip = useId();
  const shape = SHAPES[garmentShape(name)];
  const [main = "#cdbfc0", other] = garmentColors(color);
  const print = garmentPrint(color);
  const mark = main === "#2c2529" || print === "shine" ? "#f3dcae" : "#2c2529";
  return (
    <svg aria-hidden="true" viewBox="0 0 120 150" className={`block w-auto shrink-0 ${className}`}>
      <g fill="none" stroke="#8a7a74" strokeLinecap="round" strokeLinejoin="round">
        <path d="M60 20v-5c0-4 6-4 6-8s-7-5-8-1" strokeWidth="2.4" />
        <path d="M30 31 60 20l30 11" strokeWidth="3" />
      </g>
      <clipPath id={clip}><path d={shape.body} /></clipPath>
      <path d={shape.body} fill={main} />
      <path d={shape.second} fill={other ?? "#000"} fillOpacity={other ? 1 : 0.2} clipPath={`url(#${clip})`} />
      {print && (
        <g clipPath={`url(#${clip})`} fill={mark} opacity="0.75">
          {MARKS.map(([x, y]) => print === "shine"
            ? <path key={`${x}-${y}`} d={`M${x} ${y - 4}l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z`} />
            : <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="4" ry="2.8" transform={`rotate(${x * 7} ${x} ${y})`} />)}
        </g>
      )}
      <path d={shape.body} fill="none" stroke="#1f1719" strokeOpacity="0.25" />
    </svg>
  );
}
