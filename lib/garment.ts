// 주문에 글자로 적힌 옷 이름과 색상을 그림 종류와 색으로 바꾼다.

export type GarmentShape = "dress" | "skirt" | "tiered" | "wrap" | "pants" | "shorts" | "top" | "sleeveless" | "cardigan" | "other";
export type GarmentPrint = "print" | "shine" | "";

export function garmentShape(name?: string): GarmentShape {
  // "1단 스커트 + 속바지"는 앞에 적힌 옷으로 그린다.
  const value = (name ?? "").replace(/\s/g, "").split("+")[0];
  if (/원피스|드레스/.test(value)) return "dress";
  if (/스커트|치마/.test(value)) {
    if (/랩|사선|언발|꼬리|고리/.test(value)) return "wrap";
    return /[2-9]단|캉캉|집시|술|프릴/.test(value) ? "tiered" : "skirt";
  }
  if (/속바지|반바지/.test(value)) return "shorts";
  if (/바지|팬츠|레깅스/.test(value)) return "pants";
  if (/가디건|자켓|재킷|조끼/.test(value)) return "cardigan";
  if (/나시|민소매|탑$/.test(value)) return "sleeveless";
  if (/티$|티셔츠|블라우스|셔츠|상의/.test(value)) return "top";
  return /랩/.test(value) ? "wrap" : "other";
}

// 긴 이름을 먼저 찾아야 "꽃분홍"이 "분홍"으로, "연보라"가 "보라"로 잡히지 않는다.
const COLORS: [string, string][] = [
  ["체리핑크", "#d42a63"], ["우유핑크", "#f2c6cf"], ["가지보라", "#4b2a5e"], ["붉은찐보라", "#5c1d49"], ["붉은보라", "#8a2f6b"], ["흑장미", "#4a1420"],
  ["꽃분홍", "#e0337f"], ["핫핑크", "#e0337f"], ["찐보라", "#4a2570"], ["연보라", "#b9a0d6"], ["찐파랑", "#1b2f78"], ["연파랑", "#8db4e0"], ["찐빨강", "#9c0f22"],
  ["찐노랑", "#e0a800"], ["연핑크", "#f2b9c6"], ["하늘", "#8cc4e8"], ["코발트", "#2145b8"], ["은갈치", "#aeb3bb"], ["고동", "#5a3825"], ["벽돌", "#a64b35"], ["커피", "#6b4a35"],
  ["검정", "#2c2529"], ["블랙", "#2c2529"], ["빨강", "#c9142c"], ["빨간", "#c9142c"], ["파랑", "#2b56b0"], ["파란", "#2b56b0"], ["남색", "#232f5a"], ["초록", "#1f7547"], ["연두", "#9cc43c"],
  ["보라", "#74429f"], ["은색", "#b8bcc4"], ["회색", "#8e8b90"], ["그레이", "#8e8b90"], ["갈색", "#7a4f33"], ["노랑", "#f0c419"], ["핑크", "#ee8fab"], ["분홍", "#ee8fab"],
  ["와인", "#7a1530"], ["자주", "#862a55"], ["금색", "#c9a24b"], ["골드", "#c9a24b"], ["민트", "#8fd3bd"], ["베이지", "#d9c3a0"], ["흰색", "#ffffff"], ["하양", "#ffffff"], ["주황", "#ea7a2c"],
  ["호피", "#c08a4a"], ["낙엽", "#a8642e"], ["얼룩말", "#f4f1ee"], ["수박", "#d8405a"],
];

/** 적힌 순서대로 두 색까지 찾는다. 모르는 색이면 빈 배열이다. */
export function garmentColors(color?: string): string[] {
  let rest = (color ?? "").replace(/\s/g, "");
  const found: [number, string][] = [];
  for (const [name, hex] of COLORS) {
    const at = rest.indexOf(name);
    if (at < 0) continue;
    found.push([at, hex]);
    rest = rest.replaceAll(name, "_".repeat(name.length));
  }
  return found.sort((a, b) => a[0] - b[0]).slice(0, 2).map(([, hex]) => hex);
}

export function garmentPrint(color?: string): GarmentPrint {
  const value = (color ?? "").replace(/\s/g, "");
  if (/무늬|도트|꽃무늬|호피|낙엽|얼룩|장미/.test(value)) return "print";
  return /반짝|글리터|펄|징|은갈치/.test(value) ? "shine" : "";
}
