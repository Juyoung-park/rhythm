// 구두 주문 화면에서 쓰는 손님·주문 계산 모음. 화면이나 Firebase에 의존하지 않는다.

export type Status = "pending" | "processing" | "completed" | "cancelled";
export type Measurements = Partial<Record<MeasureKey, string>>;

export interface Customer {
  id: string;
  name?: string;
  phone?: string;
  email?: string;
  organization?: string;
  organizationType?: string;
  address?: string;
  size?: string;
  additionalInfo?: string;
  [key: string]: unknown;
}

export interface Order {
  id: string;
  customerId?: string;
  customerName?: string;
  customerEmail?: string;
  /** 주문할 때의 소속 */
  customerOrganization?: string;
  customerPhone?: string;
  phoneNumber?: string;
  /** 손님이 사이트에서 직접 넣은 주문에만 있다. */
  productId?: string;
  productName?: string;
  productPrice?: number | string;
  selectedSize?: string;
  selectedColor?: string;
  quantity?: number;
  status?: string;
  specialRequests?: string;
  deliveryAddress?: string;
  orderDate?: unknown;
  /** 손님이 받기를 원하는 날 */
  dueDate?: string;
  /** 실제로 내보낸 날 */
  shippedDate?: string;
  paid?: boolean;
  source?: string;
  measurements?: Measurements;
  createdAt?: unknown;
}

export const MEASURES = [
  { key: "shoulderWidth", label: "어깨" },
  { key: "bustCircumference", label: "가슴" },
  { key: "waistCircumference", label: "허리" },
  { key: "hipCircumference", label: "엉덩이" },
  { key: "thighCircumference", label: "허벅지" },
  { key: "sleeveLength", label: "소매" },
  { key: "topLength", label: "상의길이" },
  { key: "crotchLength", label: "밑위" },
  { key: "skirtLength", label: "치마길이" },
  { key: "pantsLength", label: "바지길이" },
] as const;
export type MeasureKey = (typeof MEASURES)[number]["key"];

// 소매와 치마길이는 "7부", "60/65"처럼 글자가 섞여 저장되어 왔다.
export const TEXT_MEASURES: readonly MeasureKey[] = ["sleeveLength", "skirtLength"];

export const SIZES = [
  "XS", "XS-S", "S", "S-M", "M", "M-L", "L", "L-XL", "XL", "XL-XXL", "XXL", "XXXL",
  "44", "44 1/2", "55", "55 1/2", "66", "66 1/2", "77", "88", "99",
];

const text = (value: unknown): string =>
  value === undefined || value === null ? "" : String(value).trim();

/** 예전 화면 두 곳이 서로 다르게 저장한 상태 이름을 하나로 맞춘다. */
export function normalizeStatus(status?: string): Status {
  switch (status) {
    case "processing":
    case "in_production":
      return "processing";
    case "completed":
    case "shipped":
    case "delivered":
      return "completed";
    case "cancelled":
      return "cancelled";
    default:
      return "pending";
  }
}

export const STATUS_LABEL: Record<Status, string> = {
  pending: "주문 받음",
  processing: "제작 중",
  completed: "전달 완료",
  cancelled: "취소",
};

export const paidLabel = (paid: boolean): string => (paid ? "입금 완료" : "입금 전");

export function measuresFor(productName: string): MeasureKey[] {
  const name = productName.replace(/\s/g, "");
  if (/원피스|드레스/.test(name)) {
    return ["shoulderWidth", "bustCircumference", "waistCircumference", "hipCircumference", "sleeveLength", "skirtLength"];
  }
  if (/스커트|치마/.test(name)) {
    return ["waistCircumference", "hipCircumference", "skirtLength"];
  }
  if (/바지|팬츠|레깅스/.test(name)) {
    return ["waistCircumference", "hipCircumference", "thighCircumference", "crotchLength", "pantsLength"];
  }
  return ["shoulderWidth", "bustCircumference", "sleeveLength", "topLength"];
}

/** 비어 있거나 0인 칸은 빼고 글자로 바꾼다. */
export function cleanMeasurements(source?: Record<string, unknown> | null): Measurements {
  const result: Measurements = {};
  if (!source) return result;
  for (const { key } of MEASURES) {
    const value = text(source[key]);
    if (value && value !== "0") result[key] = value;
  }
  return result;
}

/** 손님 정보에는 예전과 같이 숫자 칸은 숫자로 저장한다. */
export function toCustomerMeasure(key: MeasureKey, value: string): string | number {
  return TEXT_MEASURES.includes(key) ? value : Number(value);
}

export function invalidMeasures(values: Measurements): MeasureKey[] {
  return MEASURES.map(({ key }) => key).filter((key) => {
    const value = text(values[key]);
    return value !== "" && !TEXT_MEASURES.includes(key) && !(Number(value) > 0);
  });
}

export const measureLabel = (key: MeasureKey): string =>
  MEASURES.find((m) => m.key === key)?.label ?? key;

/** "72", "60/65"처럼 숫자로만 적힌 치수에만 cm를 붙인다. "7부"는 그대로 둔다. */
export const needsUnit = (value?: string): boolean => /^\d+(\.\d+)?([/~-]\d+(\.\d+)?)?$/.test(text(value));
export const withUnit = (value?: string): string => `${text(value)}${needsUnit(value) ? "cm" : ""}`;

export function measureSummary(values: Measurements): string {
  return MEASURES.filter(({ key }) => values[key])
    .map(({ key, label }) => `${label} ${withUnit(values[key])}`)
    .join(" · ");
}

const digits = (value: unknown): string => text(value).replace(/\D/g, "");

/** 번호를 몰라 010-0000-0000처럼 적어 둔 것은 번호가 없는 것으로 본다. */
export function realPhone(phone: unknown): string {
  const number = digits(phone);
  return number.length < 9 || /^0\d{0,2}0+$/.test(number) ? "" : number;
}

export function formatPhone(phone: unknown): string {
  const number = realPhone(phone);
  return number.length === 11
    ? `${number.slice(0, 3)}-${number.slice(3, 7)}-${number.slice(7)}`
    : number;
}

const pad = (n: number): string => String(n).padStart(2, "0");
export const toDateKey = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

function parseDate(value: unknown): string {
  if (!value) return "";
  if (typeof value === "string") {
    const match = value.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    return match ? `${match[1]}-${pad(Number(match[2]))}-${pad(Number(match[3]))}` : "";
  }
  const withToDate = value as { toDate?: () => Date };
  const date = value instanceof Date ? value : withToDate.toDate?.();
  return date && !Number.isNaN(date.getTime()) ? toDateKey(date) : "";
}

/**
 * 실제 주문일. 옛 기록은 한꺼번에 입력해서 createdAt이 주문일이 아니므로,
 * 손님이 사이트에서 직접 넣은 주문(productId가 있음)에만 createdAt을 쓴다.
 */
export function orderDay(order: Order): string {
  return parseDate(order.orderDate) || (order.productId !== undefined ? parseDate(order.createdAt) : "");
}

export function formatDay(day: string): string {
  if (!day) return "날짜 모름";
  const [y, m, d] = day.split("-").map(Number);
  return `${y}년 ${m}월 ${d}일`;
}

const createdMs = (order: Order): number => {
  const created = order.createdAt as { toMillis?: () => number } | undefined | null;
  // 방금 저장해 서버 시간이 아직 없는 주문이 가장 새 주문이다.
  return created === null ? Infinity : (created?.toMillis?.() ?? 0);
};

export function byNewest(a: Order, b: Order): number {
  const dayA = orderDay(a);
  const dayB = orderDay(b);
  if (dayA !== dayB) return dayA < dayB ? 1 : -1;
  const msA = createdMs(a);
  const msB = createdMs(b);
  return msA === msB ? 0 : msB > msA ? 1 : -1;
}

/** 주문을 손님별로 묶는다. ID가 맞지 않는 옛 주문은 이메일, 이름+전화번호 순으로 찾는다. */
export function groupOrders(customers: Customer[], orders: Order[]): Map<string, Order[]> {
  const ids = new Set(customers.map((c) => c.id));
  const nameKey = (name: unknown, phone: unknown) => `${text(name)}|${realPhone(phone)}`;
  const index = (key: (c: Customer) => string) => {
    const map = new Map<string, string | null>();
    for (const c of customers) {
      const k = key(c);
      // 같은 값의 손님이 둘이면 잘못 붙이지 않도록 비워 둔다.
      if (k) map.set(k, map.has(k) ? null : c.id);
    }
    return map;
  };
  const byEmail = index((c) => text(c.email));
  const byName = index((c) => (text(c.name) ? nameKey(c.name, c.phone) : ""));

  const groups = new Map<string, Order[]>();
  for (const order of orders) {
    const id =
      order.customerId && ids.has(order.customerId)
        ? order.customerId
        : byEmail.get(text(order.customerEmail)) ||
          byName.get(nameKey(order.customerName, order.customerPhone ?? order.phoneNumber));
    if (!id) continue;
    const list = groups.get(id);
    if (list) list.push(order);
    else groups.set(id, [order]);
  }
  groups.forEach((list) => list.sort(byNewest));
  return groups;
}

const CHOSEONG = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const initials = (value: string): string =>
  Array.from(value, (ch) => {
    const code = ch.charCodeAt(0) - 0xac00;
    return code >= 0 && code < 11172 ? CHOSEONG[Math.floor(code / 588)] : ch;
  }).join("");

export function matchesSearch(customer: Customer, search: string): boolean {
  const query = search.replace(/\s/g, "").toLowerCase();
  if (!query) return true;
  const fields = [customer.name, customer.organization].map((v) => text(v).replace(/\s/g, "").toLowerCase());
  if (fields.some((field) => field.includes(query))) return true;
  if (/^[ㄱ-ㅎ]+$/.test(query)) return fields.some((field) => initials(field).includes(query));
  return /^[\d-]+$/.test(query) && digits(query) !== "" && realPhone(customer.phone).includes(digits(query));
}

/** 최근에 주문한 손님부터, 주문일이 같거나 없으면 이름 순서로 늘어놓는다. */
export function sortCustomers(customers: Customer[], grouped: Map<string, Order[]>): Customer[] {
  const latest = new Map(customers.map((c) => [c.id, orderDay(grouped.get(c.id)?.[0] ?? { id: "" })]));
  return [...customers].sort(
    (a, b) => (latest.get(b.id) ?? "").localeCompare(latest.get(a.id) ?? "") || text(a.name).localeCompare(text(b.name), "ko"),
  );
}

export interface CustomerGroup {
  label: string;
  customers: Customer[];
}

const byName = (a: Customer, b: Customer): number => text(a.name).trim().localeCompare(text(b.name).trim(), "ko", { numeric: true });
const PLAIN: Record<string, string> = { ㄲ: "ㄱ", ㄸ: "ㄷ", ㅃ: "ㅂ", ㅆ: "ㅅ", ㅉ: "ㅈ" };

/** 이름의 가나다 순. 첫 글자의 초성마다 묶고, 한글이 아닌 이름은 맨 뒤 "기타"로 모은다. */
export function groupByInitial(customers: Customer[]): CustomerGroup[] {
  const groups = new Map<string, Customer[]>();
  for (const customer of [...customers].sort(byName)) {
    const first = initials(text(customer.name).trim().slice(0, 1));
    const label = /^[ㄱ-ㅎ]$/.test(first) ? PLAIN[first] ?? first : "기타";
    groups.set(label, [...(groups.get(label) ?? []), customer]);
  }
  const rank = (label: string) => (label === "기타" ? 99 : CHOSEONG.indexOf(label));
  return [...groups].map(([label, list]) => ({ label, customers: list })).sort((a, b) => rank(a.label) - rank(b.label));
}

export const NO_ORGANIZATION = "소속 없음";

const organizationKey = (name: string): string => name.replace(/\s/g, "").toLowerCase();

/** 소속의 가나다 순. 띄어쓰기만 다른 소속은 하나로 묶고 많이 쓴 표기로 보여 준다. */
export function groupByOrganization(customers: Customer[]): CustomerGroup[] {
  const groups = new Map<string, { names: Map<string, number>; customers: Customer[] }>();
  for (const customer of [...customers].sort(byName)) {
    const name = text(customer.organization).trim();
    const key = organizationKey(name);
    const group = groups.get(key) ?? { names: new Map<string, number>(), customers: [] as Customer[] };
    group.names.set(name, (group.names.get(name) ?? 0) + 1);
    group.customers.push(customer);
    groups.set(key, group);
  }
  return [...groups]
    .map(([key, group]) => ({ key, label: key ? [...group.names].sort((a, b) => b[1] - a[1])[0][0] : NO_ORGANIZATION, customers: group.customers }))
    .sort((a, b) => Number(!a.key) - Number(!b.key) || a.label.localeCompare(b.label, "ko", { numeric: true }))
    .map(({ label, customers: list }) => ({ label, customers: list }));
}

export type OrganizationType = "country" | "general";
export const TYPE_LABEL: Record<OrganizationType, string> = { country: "컨트리클럽", general: "일반" };
/** 컨트리클럽이지만 어느 지부인지 모를 때의 소속 이름 */
export const UNKNOWN_BRANCH = "컨트리클럽";

// 어머니의 메모에 적힌 컨트리클럽 지부. 아직 손님이 없어도 고를 수 있게 한다.
const BRANCHES = ["인천지부", "인천 연수구지부", "수원지부", "논현동", "과천", "용인 수지", "서초지부", "위례행정", "동대문지부", "포항지회", "대구지부"];

/** 소속이 어느 묶음인지. 손님에게 저장된 값 가운데 많은 쪽을 따르고, 없으면 이름으로 정한다. */
export function organizationType(group: CustomerGroup): OrganizationType {
  const saved = mostUsed(group.customers.map((c) => c.organizationType)).find((value) => value in TYPE_LABEL);
  if (saved) return saved as OrganizationType;
  return /컨트리/.test(group.label) || sameOrganization(BRANCHES, group.label) ? "country" : "general";
}

/** 고를 수 있는 소속 이름, 묶음마다 가나다 순. extra는 손님이 아직 없어도 미리 넣어 둔 모임 이름 */
export function organizationNames(customers: Customer[], extra: string[] = []): Record<OrganizationType, string[]> {
  const names: Record<OrganizationType, string[]> = { country: [], general: [] };
  const groups = groupByOrganization(customers).filter((group) => group.label !== NO_ORGANIZATION);
  for (const group of groups) names[organizationType(group)].push(group.label);
  const used = groups.map((group) => group.label);
  names.country.push(...BRANCHES.filter((branch) => !sameOrganization(used, branch)));
  names.general.push(...unusedNames(extra, [...used, ...names.country]));
  names.general.sort((a, b) => a.localeCompare(b, "ko", { numeric: true }));
  names.country.sort((a, b) => a.localeCompare(b, "ko", { numeric: true }));
  return names;
}

/** 미리 넣어 둔 이름 가운데 아직 쓰이지 않은 것 */
export const unusedNames = (extra: string[], used: string[]): string[] => extra.filter((name) => !sameOrganization(used, name));

/** 띄어쓰기나 대소문자만 다른 소속이 이미 있으면 그 이름을 돌려준다. */
export const sameOrganization = (names: string[], name: string): string | undefined =>
  names.find((item) => organizationKey(item) === organizationKey(name));

export const ORDER_VIEWS = ["pending", "processing", "unpaid", "completed", "cancelled", "all"] as const;
export type OrderView = (typeof ORDER_VIEWS)[number];
export const VIEW_LABEL: Record<OrderView, string> = {
  pending: "새 주문",
  processing: "제작 중",
  unpaid: "돈 받을 주문",
  completed: "전달 완료",
  cancelled: "취소",
  all: "전체",
};

/** 입금 여부를 적지 않은 옛 주문은 돈 받을 주문으로 세지 않는다. */
export function inView(order: Order, view: OrderView): boolean {
  const status = normalizeStatus(order.status);
  if (view === "all") return true;
  return view === "unpaid" ? order.paid === false && status !== "cancelled" : status === view;
}

/** "2027-01-04"를 "1월 4일"로 줄인다. */
export const formatShortDay = (day: string): string => day.replace(/^\d+-0?(\d+)-0?(\d+)$/, "$1월 $2일");

/** 많이 쓴 순서로 중복 없이 모은다. */
export function mostUsed(values: unknown[], limit = Infinity): string[] {
  const counts = new Map<string, number>();
  for (const value of values) {
    const key = text(value);
    if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([key]) => key);
}

export function parsePrice(value: unknown): number | undefined {
  const number = Number(text(value).replace(/[,\s원]/g, ""));
  return text(value) && Number.isFinite(number) && number > 0 ? number : undefined;
}

export const formatWon = (value: number): string => `${value.toLocaleString("ko-KR")}원`;
