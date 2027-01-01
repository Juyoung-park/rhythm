import Link from "next/link";
import { BackFigure, FrontFigure, SideFigure } from "../components/site/MeasureFigure";
import { SitePage } from "../components/site/SiteShell";
import { GUIDE, guideNumber } from "../lib/measureGuide";

export default function BodyMeasurementsPage() {
  return (
    <SitePage title="치수 재는 법" intro="부드러운 줄자(cm)와 거울을 준비하고, 얇은 옷을 입은 채 편하게 서서 재주세요. 그림의 번호를 아래 설명에서 찾으면 됩니다.">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <FrontFigure /><BackFigure /><SideFigure />
      </div>
      <p className="mt-4 text-base text-muted">SP 어깨 끝점 · FNP 목 앞점 · BNP 목 뒤 중심점 · BP 가슴점 · WL 허리선 · MHL 중간 엉덩이선 · HL 엉덩이선</p>

      <div className="mt-14 gap-12 md:columns-2">
        {GUIDE.map((group) => (
          <section key={group.title} className="mb-12 break-inside-avoid">
            <h2 className="font-display text-3xl font-semibold">{group.title}</h2>
            <dl className="mt-4 border-t-2 border-ink">
              {group.items.map(([key, name, text]) => (
                <div key={key} className="grid grid-cols-[2.25rem_1fr] gap-x-3 border-b border-line py-3 text-lg">
                  <span className="row-span-2 mt-0.5 flex h-8 w-8 items-center justify-center rounded-full text-base font-bold text-white" style={{ background: group.color }}>{guideNumber(key)}</span>
                  <dt className="font-bold">{name}</dt>
                  <dd className="text-muted">{text}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
        <section className="break-inside-avoid">
          <h2 className="font-display text-3xl font-semibold">잘 재는 요령</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-lg text-muted">
            <li>줄자는 몸에 가볍게 닿을 정도로만 대고, 숨은 편하게 쉬세요.</li>
            <li>거울을 보며 줄자가 수평인지 확인하세요.</li>
            <li>두 번 재서 같은 값이 나오면 바로 적어 두세요.</li>
            <li>모두 재지 않아도 됩니다. 만들 옷에 필요한 곳만 재주세요.</li>
            <li>상의와 치마는 어깨나 허리에서 원하는 길이까지 재면 됩니다.</li>
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/my-info?tab=measures" className="inline-flex min-h-14 items-center rounded-md bg-ink px-7 text-lg font-medium text-white hover:bg-black">내 치수 적기</Link>
            <Link href="/consultation" className="inline-flex min-h-14 items-center rounded-md border border-ink px-7 text-lg font-medium hover:bg-surface">제작 문의</Link>
          </div>
        </section>
      </div>
    </SitePage>
  );
}
