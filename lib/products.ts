export interface Product {
  id: string;
  name?: string;
  description?: string;
  price?: number;
  category?: string;
  imageUrl?: string;
  sizes?: unknown;
  size?: unknown;
  colors?: unknown;
  color?: unknown;
  active?: boolean;
  createdAt?: { toMillis?: () => number } | null;
}

/** 배열로도, 쉼표로 이은 글자로도 저장되어 온 값을 목록으로 만든다. */
export function toList(...values: unknown[]): string[] {
  // 배열 한 칸에 "44, 55, 66"처럼 여러 값이 들어 있는 상품도 있다.
  const all = values.flatMap((value) => (Array.isArray(value) ? value : [value ?? ""])).flatMap((item) => String(item).split(","));
  return Array.from(new Set(all.map((item) => item.trim()).filter(Boolean)));
}

const COLORS: [RegExp, string][] = [
  [/^(빨강|빨간|레드|red)/i, "#c8163a"], [/^(파랑|파란|블루|blue)/i, "#2457b8"], [/^(노랑|노란|옐로)/, "#f0c02e"],
  [/^(검정|검은|블랙|black)/i, "#1b1718"], [/^(분홍|핑크)/, "#e27a9c"], [/^(보라|퍼플)/, "#6d3f96"], [/^연두/, "#9cc04b"],
  [/^(초록|녹색|그린)/, "#2f7d4f"], [/^(브라운|갈색|밤색)/, "#74492f"], [/^(흰|하양|화이트|아이보리)/, "#f7f5f0"], [/^베이지/, "#d9c4a5"],
  [/^(남색|네이비|곤색)/, "#1f2a52"], [/^(와인|버건디|자주)/, "#6d1230"], [/^(회색|그레이|은색|실버)/, "#a3a3a7"], [/^(하늘|소라)/, "#86bfe3"],
  [/^(주황|오렌지)/, "#e0712a"], [/^(금색|골드)/, "#bd9640"], [/^(청록|민트)/, "#3a9a95"],
];

/** 색 이름을 견본 색으로 바꾼다. "블랙-베이지 리본"처럼 둘이면 둘 다, 모르는 이름이면 빈 목록. */
export function swatches(name: string): string[] {
  return name.split(/[-/+]/).map((part) => COLORS.find(([pattern]) => pattern.test(part.trim()))?.[1]).filter((c): c is string => !!c).slice(0, 2);
}
