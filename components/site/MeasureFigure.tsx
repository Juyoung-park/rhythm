import type { ReactNode } from "react";
import { guideColor, guideNumber, type GuideKey } from "../../lib/measureGuide";

// 좌표는 그림 원본(900x1350)을 기준으로 하고, 몸 그림은 x 200~700, y 200~1340 자리에 놓인다.
const WL = 490, MHL = 535, HL = 582, CROTCH = 677, KNEE = 905, CALF = 1010, ANKLE = 1205, FLOOR = 1300;

/** 몸 위에서도 보이도록 흰 테두리를 두른 선. */
function Line({ k, d, arrows }: { k: GuideKey; d: string; arrows?: boolean }) {
  const color = guideColor(k);
  const ends = arrows ? { markerStart: `url(#arrow-${color.slice(1)})`, markerEnd: `url(#arrow-${color.slice(1)})` } : {};
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke="#fff" strokeWidth={8} />
      <path d={d} stroke={color} strokeWidth={4} {...ends} />
    </g>
  );
}

const Guide = ({ y, from, to }: { y: number; from: number; to: number }) => (
  <path d={`M${from} ${y}H${to}`} stroke="#938a8c" strokeWidth={2} strokeDasharray="6 6" />
);

function Num({ k, x, y }: { k: GuideKey; x: number; y: number }) {
  const n = guideNumber(k);
  return (
    <g>
      <circle cx={x} cy={y} r={18} fill={guideColor(k)} stroke="#fff" strokeWidth={3} />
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
    <Figure title="앞모습" src="/measure-front.webp" viewBox="212 190 600 1150" alt="앞모습에 앞 목선 둘레와 V넥 선, 소매 길이, 팔 둘레, 앞 암홀둘레, 가슴둘레, 앞 상의 길이, 허리와 엉덩이 둘레, 허리부터 재는 길이를 번호로 표시한 그림">
      <Guide y={WL} from={535} to={790} /><Guide y={HL} from={566} to={672} /><Guide y={KNEE} from={528} to={712} />
      <Guide y={ANKLE} from={495} to={752} /><Guide y={FLOOR} from={515} to={790} />
      <Line k="topFront" d={`M446 266V${MHL + 4}`} /><Line k="neckFront" d="M403 245Q446 287 489 245" />
      {/* V넥 상의의 목선. 재는 항목이 아니라 모양만 보여 주므로 번호가 없다. */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M403 245L446 329L489 245" stroke="#fff" strokeWidth={7} />
        <path d="M403 245L446 329L489 245" stroke={guideColor("neckFront")} strokeWidth={3.5} strokeDasharray="10 8" />
      </g>
      <Line k="sleeve" d="M322 272C286 292 284 400 272 490C264 560 258 600 256 652" />
      <Line k="elbowLength" d="M322 272C300 300 302 400 297 470" />
      <Line k="upperArm" d="M304 378H342" /><Line k="elbow" d="M293 470H334" /><Line k="wrist" d="M256 652H312" />
      <Line k="bust" d="M347 376Q446 390 545 376" />
      <Line k="armholeFront" d="M571 272C548 290 534 330 548 362" />
      <Line k="waist" d={`M363 ${WL}Q446 ${WL + 10} 530 ${WL}`} /><Line k="midHip" d={`M343 ${MHL}Q446 ${MHL + 12} 549 ${MHL}`} /><Line k="hip" d={`M327 ${HL}Q446 ${HL + 14} 565 ${HL}`} />
      <Line k="hipLength" d={`M658 ${WL + 3}V${HL - 3}`} arrows /><Line k="kneeLength" d={`M698 ${WL + 3}V${KNEE - 3}`} arrows />
      <Line k="pants" d={`M738 ${WL + 3}V${ANKLE - 3}`} arrows /><Line k="waistHeight" d={`M778 ${WL + 3}V${FLOOR - 3}`} arrows />
      <Point x={256} y={652} /><Point x={322} y={272} /><Point x={571} y={272} /><Point x={446} y={266} /><Point x={398} y={381} /><Point x={494} y={381} />
      <Label x={304} y={252}>SP</Label><Label x={589} y={252}>SP</Label><Label x={446} y={250}>FNP</Label>
      <Label x={398} y={362} onCloth>BP</Label><Label x={494} y={362} onCloth>BP</Label>
      <Label x={396} y={WL - 5} onCloth>WL</Label><Label x={385} y={MHL - 4} onCloth>MHL</Label><Label x={375} y={HL - 3} onCloth>HL</Label>
      <Num k="neckFront" x={507} y={229} /><Num k="sleeve" x={262} y={585} /><Num k="elbowLength" x={299} y={425} /><Num k="upperArm" x={326} y={348} /><Num k="elbow" x={318} y={500} /><Num k="wrist" x={298} y={682} />
      <Num k="bust" x={470} y={383} /><Num k="topFront" x={446} y={438} /><Num k="armholeFront" x={541} y={314} /><Num k="waist" x={506} y={WL + 5} /><Num k="midHip" x={506} y={MHL + 6} /><Num k="hip" x={506} y={HL + 7} />
      <Num k="hipLength" x={658} y={536} /><Num k="kneeLength" x={698} y={700} /><Num k="pants" x={738} y={850} /><Num k="waistHeight" x={778} y={1000} />
    </Figure>
  );
}

export function BackFigure() {
  return (
    <Figure title="뒷모습" src="/measure-back.webp" viewBox="212 190 600 1150" alt="뒷모습에 뒤 목선 둘레, 어깨너비, 등 너비, 등 길이, 뒤 상의 길이, 뒤 암홀둘레, 허리와 엉덩이 둘레, 다리 둘레, 밑 위와 밑 아래 길이를 번호로 표시한 그림">
      <Guide y={WL} from={535} to={700} /><Guide y={CROTCH} from={458} to={752} /><Guide y={ANKLE} from={495} to={752} />
      <Line k="shoulder" d="M320 272L446 246L572 272" /><Line k="topBack" d={`M474 244V${MHL + 4}`} /><Line k="neckBack" d="M403 237Q446 256 489 237" /><Line k="backLength" d={`M446 246V${WL}`} /><Line k="backWidth" d="M347 378Q446 388 545 378" />
      <Line k="armholeBack" d="M572 272C549 290 535 330 547 362" />
      <Line k="waist" d={`M363 ${WL}Q446 ${WL + 10} 530 ${WL}`} /><Line k="midHip" d={`M343 ${MHL}Q446 ${MHL + 12} 549 ${MHL}`} /><Line k="hip" d={`M327 ${HL}Q446 ${HL + 14} 565 ${HL}`} />
      <Line k="thigh" d="M453 738Q508 750 562 738" /><Line k="knee" d={`M459 ${KNEE}Q492 ${KNEE + 8} 524 ${KNEE}`} /><Line k="calf" d={`M455 ${CALF}Q490 ${CALF + 8} 524 ${CALF}`} /><Line k="ankle" d={`M453 ${ANKLE}Q471 ${ANKLE + 6} 489 ${ANKLE}`} />
      <Line k="rise" d={`M686 ${WL + 3}V${CROTCH - 3}`} arrows /><Line k="inseam" d={`M730 ${CROTCH + 3}V${ANKLE - 3}`} arrows />
      <Point x={320} y={272} /><Point x={572} y={272} /><Point x={446} y={246} />
      <Label x={302} y={252}>SP</Label><Label x={590} y={252}>SP</Label><Label x={446} y={228}>BNP</Label>
      <Label x={396} y={WL - 5} onCloth>WL</Label><Label x={385} y={MHL - 4} onCloth>MHL</Label><Label x={375} y={HL - 3} onCloth>HL</Label>
      <Num k="topBack" x={474} y={320} /><Num k="neckBack" x={507} y={225} /><Num k="shoulder" x={383} y={259} /><Num k="backLength" x={446} y={434} /><Num k="backWidth" x={398} y={383} /><Num k="armholeBack" x={542} y={314} />
      <Num k="waist" x={506} y={WL + 5} /><Num k="midHip" x={506} y={MHL + 6} /><Num k="hip" x={506} y={HL + 7} />
      <Num k="thigh" x={508} y={744} /><Num k="knee" x={492} y={KNEE + 4} /><Num k="calf" x={490} y={CALF + 4} /><Num k="ankle" x={520} y={ANKLE - 22} />
      <Num k="rise" x={686} y={584} /><Num k="inseam" x={730} y={940} />
    </Figure>
  );
}

export function SideFigure() {
  return (
    <Figure title="옆모습" src="/measure-side.webp" viewBox="140 190 600 1150" alt="옆모습에 앞뒤 암홀둘레, 밑 위 앞뒤 길이, 몸 두께, 발뒤꿈치 둘레를 번호로 표시한 그림">
      <path d="M342 460V760M512 460V760" stroke="#938a8c" strokeWidth={2} strokeDasharray="6 6" />
      <Line k="crotch" d={`M352 ${WL}C342 560 342 620 352 655C372 690 462 695 492 655C520 612 505 540 480 ${WL}`} />
      <Line k="armholeFront" d="M446 276C408 284 406 392 450 396" /><Line k="armholeBack" d="M446 276C488 284 494 390 450 396" />
      <Line k="depth" d={`M346 ${HL}H508`} arrows />
      <Line k="heel" d="M356 1245L448 1284" />
      <path d={`M354 ${WL}H478`} stroke="#fff" strokeWidth={2.5} />
      <Point x={395} y={256} /><Point x={468} y={256} /><Point x={446} y={276} /><Point x={325} y={368} />
      <Label x={385} y={246} anchor="end">FNP</Label><Label x={480} y={250} anchor="start">BNP</Label><Label x={498} y={288} anchor="start">SP</Label><Label x={312} y={375} anchor="end">BP</Label>
      <Label x={416} y={WL - 10} onCloth>WL</Label><Label x={334} y={WL + 7} anchor="end">앞</Label><Label x={524} y={WL - 18} anchor="start">뒤</Label>
      <Num k="armholeFront" x={417} y={338} /><Num k="armholeBack" x={481} y={338} />
      <Num k="depth" x={427} y={HL} /><Num k="crotch" x={422} y={684} /><Num k="heel" x={402} y={1264} />
    </Figure>
  );
}
