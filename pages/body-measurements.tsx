import Link from "next/link";
import { SitePage } from "../components/site/SiteShell";

// 색은 그림 속 줄자 색과 같다.
const PARTS = [
  { title: "상의", items: [
    ["어깨", "좌우 어깨 끝점 사이를 곧게 잽니다.", "#7a5bd0"], ["가슴", "가장 나온 곳을 수평으로 한 바퀴 잽니다.", "#e8507f"],
    ["허리", "허리의 가장 가는 곳을 한 바퀴 잽니다.", "#f2b21b"], ["소매길이", "어깨 끝에서 손목까지 잽니다.", "#3bbcc8"],
    ["상의길이", "어깨에서 원하는 길이까지 잽니다.", "#f07d12"],
  ] },
  { title: "하의", items: [
    ["엉덩이", "가장 나온 곳을 수평으로 한 바퀴 잽니다.", "#3f8ae6"], ["허벅지", "허벅지의 가장 굵은 곳을 한 바퀴 잽니다.", "#6fb53a"],
    ["밑위", "허리에서 가랑이까지 잽니다.", "#6fb53a"], ["바지길이", "허리에서 발목까지 잽니다.", "#2385dc"],
    ["치마길이", "허리에서 원하는 길이까지 잽니다.", "#ee5f86"],
  ] },
];

export default function BodyMeasurementsPage() {
  return (
    <SitePage title="치수 재는 법" intro="부드러운 줄자(cm)와 거울을 준비하고, 얇은 옷을 입은 채 편하게 서서 재주세요.">
      <div className="grid gap-12 md:grid-cols-[.85fr_1.15fr] md:items-start">
        <img src="/body-measurement-guide.webp" width={900} height={1350} alt="어깨, 가슴, 허리, 엉덩이, 소매, 길이를 재는 위치를 색 줄자로 표시한 그림" className="w-full border border-line md:sticky md:top-24" />
        <div className="space-y-12">
          {PARTS.map((part) => (
            <section key={part.title}>
              <h2 className="font-display text-3xl font-semibold">{part.title}</h2>
              <dl className="mt-4 border-t-2 border-ink">
                {part.items.map(([name, text, color]) => (
                  <div key={name} className="grid grid-cols-[7.5rem_1fr] gap-4 border-b border-line py-4 text-lg">
                    <dt className="flex items-baseline gap-3 font-bold"><span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-full" style={{ background: color }} />{name}</dt>
                    <dd className="text-muted">{text}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
          <section>
            <h2 className="font-display text-3xl font-semibold">잘 재는 요령</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-lg text-muted">
              <li>줄자는 몸에 가볍게 닿을 정도로만 대고, 숨은 편하게 쉬세요.</li>
              <li>거울을 보며 줄자가 수평인지 확인하세요.</li>
              <li>두 번 재서 같은 값이 나오면 바로 적어 두세요.</li>
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/my-info?tab=measures" className="inline-flex min-h-14 items-center rounded-md bg-ink px-7 text-lg font-medium text-white hover:bg-black">내 치수 적기</Link>
              <Link href="/consultation" className="inline-flex min-h-14 items-center rounded-md border border-ink px-7 text-lg font-medium hover:bg-surface">제작 문의</Link>
            </div>
          </section>
        </div>
      </div>
    </SitePage>
  );
}
