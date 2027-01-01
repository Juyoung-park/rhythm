import type { ReactNode } from "react";
import { guideColor } from "../../lib/measureGuide";

// 좌표는 그림 원본(900x1350)을 기준으로 하고, 몸 그림은 x 200~700, y 200~1340 자리에 놓인다.
const WL = 490, MHL = 535, HL = 582, CROTCH = 677, KNEE = 905, CALF = 1010, ANKLE = 1205, FLOOR = 1300;

/** 몸 위에서도 보이도록 흰 테두리를 두른 선. */
function Line({ n, d, dashed, arrows }: { n: number; d: string; dashed?: boolean; arrows?: boolean }) {
  const color = guideColor(n);
  const ends = arrows ? { markerStart: `url(#arrow-${color.slice(1)})`, markerEnd: `url(#arrow-${color.slice(1)})` } : {};
  return (
    <g fill="none" strokeLinecap="round" strokeDasharray={dashed ? "7 7" : undefined}>
      <path d={d} stroke="#fff" strokeWidth={8} />
      <path d={d} stroke={color} strokeWidth={4} {...ends} />
    </g>
  );
}

const Guide = ({ y, from, to }: { y: number; from: number; to: number }) => (
  <path d={`M${from} ${y}H${to}`} stroke="#938a8c" strokeWidth={2} strokeDasharray="6 6" />
);

function Num({ n, x, y }: { n: number; x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={18} fill={guideColor(n)} stroke="#fff" strokeWidth={3} />
      <text x={x} y={y + 7.5} textAnchor="middle" fontSize={n > 9 ? 20 : 22} fontWeight={700} fill="#fff">{n}</text>
    </g>
  );
}

const Point = ({ x, y }: { x: number; y: number }) => <circle cx={x} cy={y} r={7} fill="#181314" stroke="#fff" strokeWidth={2.5} />;
const Label = ({ x, y, children, anchor = "middle", onCloth }: { x: number; y: number; children: ReactNode; anchor?: "start" | "middle" | "end"; onCloth?: boolean }) => (
  <text x={x} y={y} textAnchor={anchor} fontSize={20} fontWeight={700} fill={onCloth ? "#fff" : "#181314"} stroke={onCloth ? "none" : "#fefdfb"} strokeWidth={5} paintOrder="stroke">{children}</text>
);

function Figure({ title, src, viewBox, alt, children }: { title: string; src: string; viewBox: string; alt: string; children: ReactNode }) {
  return (
    <figure className="border border-line bg-[#fefdfb]">
      <figcaption className="px-5 pt-5 font-display text-2xl font-semibold">{title}</figcaption>
      <svg viewBox={viewBox} role="img" aria-label={alt} className="block w-full">
        <defs>
          {["#1f7a4d", "#b0122b", "#181314", "#1f5fae"].map((color) => (
            <marker key={color} id={`arrow-${color.slice(1)}`} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={4.5} markerHeight={4.5} orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" fill={color} />
            </marker>
          ))}
        </defs>
        <image href={src} x={200} y={200} width={500} height={1140} />
        {children}
      </svg>
    </figure>
  );
}

export function FrontFigure() {
  return (
    <Figure title="앞모습" src="/measure-front.webp" viewBox="212 190 600 1150" alt="앞모습에 1번 소매 길이부터 6번 가슴둘레, 9번 허리 높이부터 14번 무릎 길이, 23번 팬츠 길이를 표시한 그림">
      <Guide y={WL} from={535} to={790} /><Guide y={HL} from={566} to={672} /><Guide y={KNEE} from={528} to={712} />
      <Guide y={ANKLE} from={495} to={752} /><Guide y={FLOOR} from={515} to={790} />
      <Line n={1} d="M322 272C286 292 284 400 272 490C264 560 258 600 256 652" />
      <Line n={2} d="M322 272C300 300 302 400 297 470" />
      <Line n={3} d="M304 378H342" /><Line n={4} d="M293 470H334" /><Line n={5} d="M256 652H312" />
      <Line n={6} d="M347 376Q446 390 545 376" />
      <Line n={10} d={`M363 ${WL}Q446 ${WL + 10} 530 ${WL}`} /><Line n={11} d={`M343 ${MHL}Q446 ${MHL + 12} 549 ${MHL}`} /><Line n={12} d={`M327 ${HL}Q446 ${HL + 14} 565 ${HL}`} />
      <Line n={13} d={`M658 ${WL + 3}V${HL - 3}`} arrows /><Line n={14} d={`M698 ${WL + 3}V${KNEE - 3}`} arrows />
      <Line n={23} d={`M738 ${WL + 3}V${ANKLE - 3}`} arrows /><Line n={9} d={`M778 ${WL + 3}V${FLOOR - 3}`} arrows />
      <Point x={256} y={652} /><Point x={322} y={272} /><Point x={571} y={272} /><Point x={446} y={266} /><Point x={398} y={381} /><Point x={494} y={381} />
      <Label x={304} y={252}>SP</Label><Label x={589} y={252}>SP</Label><Label x={446} y={250}>FNP</Label>
      <Label x={398} y={362} onCloth>BP</Label><Label x={494} y={362} onCloth>BP</Label>
      <Label x={396} y={WL - 5} onCloth>WL</Label><Label x={385} y={MHL - 4} onCloth>MHL</Label><Label x={375} y={HL - 3} onCloth>HL</Label>
      <Num n={1} x={262} y={585} /><Num n={2} x={299} y={425} /><Num n={3} x={326} y={348} /><Num n={4} x={318} y={500} /><Num n={5} x={298} y={682} />
      <Num n={6} x={446} y={383} /><Num n={10} x={446} y={WL + 5} /><Num n={11} x={446} y={MHL + 6} /><Num n={12} x={446} y={HL + 7} />
      <Num n={13} x={658} y={536} /><Num n={14} x={698} y={700} /><Num n={23} x={738} y={850} /><Num n={9} x={778} y={1000} />
    </Figure>
  );
}

export function BackFigure() {
  return (
    <Figure title="뒷모습" src="/measure-back.webp" viewBox="212 190 600 1150" alt="뒷모습에 7번 등 길이, 8번 어깨너비, 10번부터 12번 허리와 엉덩이 둘레, 15번부터 18번 다리 둘레, 20번 밑 위 길이, 21번 밑 아래 길이를 표시한 그림">
      <Guide y={WL} from={535} to={700} /><Guide y={CROTCH} from={458} to={752} /><Guide y={ANKLE} from={495} to={752} />
      <Line n={8} d="M320 272L446 246L572 272" /><Line n={7} d={`M446 246V${WL}`} />
      <Line n={10} d={`M363 ${WL}Q446 ${WL + 10} 530 ${WL}`} /><Line n={11} d={`M343 ${MHL}Q446 ${MHL + 12} 549 ${MHL}`} /><Line n={12} d={`M327 ${HL}Q446 ${HL + 14} 565 ${HL}`} />
      <Line n={15} d="M453 738Q508 750 562 738" /><Line n={16} d={`M459 ${KNEE}Q492 ${KNEE + 8} 524 ${KNEE}`} /><Line n={17} d={`M455 ${CALF}Q490 ${CALF + 8} 524 ${CALF}`} /><Line n={18} d={`M453 ${ANKLE}Q471 ${ANKLE + 6} 489 ${ANKLE}`} />
      <Line n={20} d={`M686 ${WL + 3}V${CROTCH - 3}`} arrows /><Line n={21} d={`M730 ${CROTCH + 3}V${ANKLE - 3}`} arrows />
      <Point x={320} y={272} /><Point x={572} y={272} /><Point x={446} y={246} />
      <Label x={302} y={252}>SP</Label><Label x={590} y={252}>SP</Label><Label x={446} y={228}>BNP</Label>
      <Label x={396} y={WL - 5} onCloth>WL</Label><Label x={385} y={MHL - 4} onCloth>MHL</Label><Label x={375} y={HL - 3} onCloth>HL</Label>
      <Num n={8} x={383} y={259} /><Num n={7} x={446} y={380} />
      <Num n={10} x={446} y={WL + 5} /><Num n={11} x={446} y={MHL + 6} /><Num n={12} x={446} y={HL + 7} />
      <Num n={15} x={508} y={744} /><Num n={16} x={492} y={KNEE + 4} /><Num n={17} x={490} y={CALF + 4} /><Num n={18} x={520} y={ANKLE - 22} />
      <Num n={20} x={686} y={584} /><Num n={21} x={730} y={940} />
    </Figure>
  );
}

export function SideFigure() {
  return (
    <Figure title="옆모습" src="/measure-side.webp" viewBox="140 190 600 1150" alt="옆모습에 19번 발뒤꿈치 둘레, 22번 밑 위 앞뒤 길이, 24번 몸 두께를 표시한 그림">
      <path d="M342 460V760M512 460V760" stroke="#938a8c" strokeWidth={2} strokeDasharray="6 6" />
      <Line n={22} d={`M352 ${WL}C342 560 342 620 352 655C372 690 462 695 492 655C520 612 505 540 480 ${WL}`} />
      <Line n={24} d={`M346 ${HL}H508`} arrows />
      <Line n={19} d="M356 1245L448 1284" />
      <path d={`M354 ${WL}H478`} stroke="#fff" strokeWidth={2.5} />
      <Point x={395} y={256} /><Point x={468} y={256} /><Point x={446} y={276} /><Point x={325} y={368} />
      <Label x={385} y={246} anchor="end">FNP</Label><Label x={480} y={250} anchor="start">BNP</Label><Label x={462} y={298} anchor="start">SP</Label><Label x={312} y={375} anchor="end">BP</Label>
      <Label x={416} y={WL - 10} onCloth>WL</Label><Label x={334} y={WL + 7} anchor="end">앞</Label><Label x={524} y={WL - 18} anchor="start">뒤</Label>
      <Num n={24} x={427} y={HL} /><Num n={22} x={422} y={684} /><Num n={19} x={402} y={1264} />
    </Figure>
  );
}
