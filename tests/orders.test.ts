import { test } from "node:test";
import assert from "node:assert/strict";
import {
  byNewest, cleanMeasurements, formatPhone, groupOrders, invalidMeasures, matchesSearch,
  measureSummary, measuresFor, normalizeStatus, orderDay, parsePrice, realPhone,
  groupByInitial, groupByOrganization, inView, organizationNames, sameOrganization, sortCustomers,
} from "../lib/orders.ts";
import { garmentColors, garmentPrint, garmentShape } from "../lib/garment.ts";

const stamp = (iso: string) => ({ toDate: () => new Date(iso), toMillis: () => Date.parse(iso) });

test("임시 전화번호는 없는 번호로 본다", () => {
  for (const phone of ["01000000000", "010-0000-0000", "0100000000", "", undefined]) assert.equal(realPhone(phone), "");
  assert.equal(formatPhone("01012345678"), "010-1234-5678");
  assert.equal(realPhone("010-1000-0000"), "01010000000");
});

test("이름, 초성, 소속, 전화번호로 찾는다", () => {
  const c = { id: "1", name: "홍길동", organization: "가나다 팀", phone: "01012345678" };
  for (const q of ["길동", "ㅎㄱㄷ", "가나다팀", "5678", ""]) assert.ok(matchesSearch(c, q), q);
  for (const q of ["9999", "ㅋ", "-"]) assert.ok(!matchesSearch(c, q), q);
  assert.ok(!matchesSearch({ id: "2", name: "가", phone: "01000000000" }, "0000"));
});

test("옛 기록의 입력일을 주문일로 쓰지 않는다", () => {
  const created = stamp("2025-11-23T03:00:00Z");
  assert.equal(orderDay({ id: "a", createdAt: created }), "");
  assert.equal(orderDay({ id: "b", orderDate: "2025-3-2", createdAt: created }), "2025-03-02");
  assert.equal(orderDay({ id: "c", productId: "p", createdAt: created }), "2025-11-23");
  // 옛 기록에 배송주소를 나중에 적어도 입력한 날이 주문일이 되지 않는다.
  assert.equal(orderDay({ id: "d", deliveryAddress: "가상시 1", createdAt: created }), "");
});

test("최신 주문이 먼저, 날짜 모르는 주문은 뒤로", () => {
  const list = [
    { id: "unknown", createdAt: stamp("2025-11-23T00:00:00Z") },
    { id: "old", orderDate: "2024-05-01" },
    { id: "saved", orderDate: "2026-01-01", createdAt: stamp("2026-01-01T00:00:00Z") },
    { id: "justNow", orderDate: "2026-01-01", createdAt: null },
  ];
  assert.deepEqual(list.sort(byNewest).map((o) => o.id), ["justNow", "saved", "old", "unknown"]);
});

test("주문을 손님에게 붙이되 동명이인은 섞지 않는다", () => {
  const customers = [
    { id: "a", name: "홍길동", phone: "01011112222" },
    { id: "b", name: "김하나", phone: "01000000000" },
    { id: "c", name: "김하나", phone: "" },
  ];
  const groups = groupOrders(customers, [
    { id: "1", customerId: "a", customerName: "다른이름" },
    { id: "2", customerId: "gone", customerName: "홍길동", customerPhone: "010-1111-2222" },
    { id: "3", customerId: "gone", customerName: "홍길동", customerPhone: "01099998888" },
    { id: "4", customerName: "김하나", customerPhone: "01000000000" },
  ]);
  assert.deepEqual(groups.get("a")?.map((o) => o.id).sort(), ["1", "2"]);
  assert.equal(groups.get("b"), undefined);
  assert.equal(groups.get("c"), undefined);
});

test("치수와 금액, 상태", () => {
  assert.deepEqual(cleanMeasurements({ waistCircumference: 72, hipCircumference: 0, sleeveLength: "7부", etc: 1 }), { waistCircumference: "72", sleeveLength: "7부" });
  assert.deepEqual(invalidMeasures({ waistCircumference: "칠십", pantsLength: "92.5", sleeveLength: "7부" }), ["waistCircumference"]);
  assert.ok(measuresFor("통바지").includes("pantsLength"));
  assert.ok(measuresFor("1단 스커트 + 속바지").includes("skirtLength"));
  assert.ok(measuresFor("리본 티셔츠").includes("topLength"));
  assert.equal(parsePrice("30,000원"), 30000);
  assert.equal(parsePrice(""), undefined);
  assert.equal(normalizeStatus("delivered"), "completed");
  assert.equal(normalizeStatus("confirmed"), "pending");
});

test("주문 현황은 입금 여부를 모르는 옛 주문을 돈 받을 주문으로 세지 않는다", () => {
  assert.ok(inView({ id: "1", status: "completed", paid: false }, "unpaid"));
  assert.ok(!inView({ id: "2", status: "completed" }, "unpaid"));
  assert.ok(!inView({ id: "3", status: "cancelled", paid: false }, "unpaid"));
  assert.ok(inView({ id: "4", status: "confirmed" }, "pending"));
});

test("최근 주문한 손님이 먼저, 주문이 없으면 이름 순서", () => {
  const customers = [{ id: "a", name: "나" }, { id: "b", name: "가" }, { id: "c", name: "다" }];
  const grouped = new Map([["c", [{ id: "1", orderDate: "2026-01-02" }]]]);
  assert.deepEqual(sortCustomers(customers, grouped).map((c) => c.id), ["c", "b", "a"]);
});

test("손님을 가나다 순으로 초성마다 묶는다", () => {
  const groups = groupByInitial(["하나", "나리", "까치", "Amy", "강물", "", "박2", "박10"].map((name, i) => ({ id: String(i), name })));
  assert.deepEqual(groups.map((g) => [g.label, g.customers.map((c) => c.name)]), [
    ["ㄱ", ["강물", "까치"]], ["ㄴ", ["나리"]], ["ㅂ", ["박2", "박10"]], ["ㅎ", ["하나"]], ["기타", ["", "Amy"]],
  ]);
});

test("손님을 소속별로 묶고 소속 없는 손님은 맨 뒤에 둔다", () => {
  const groups = groupByOrganization([
    { id: "1", name: "다", organization: "하늘팀" }, { id: "2", name: "나", organization: "가람 팀" }, { id: "3", name: "가" },
    { id: "4", name: "가", organization: "가람팀" }, { id: "5", name: "라", organization: " 가람팀 " },
  ]);
  assert.deepEqual(groups.map((g) => [g.label, g.customers.map((c) => c.id)]), [["가람팀", ["4", "2", "5"]], ["하늘팀", ["1"]], ["소속 없음", ["3"]]]);
});

test("소속 목록은 중복 없이 나오고 띄어쓰기만 다른 새 소속은 있는 이름을 쓴다", () => {
  const names = organizationNames([{ id: "1", organization: "하늘팀" }, { id: "2", organization: "가람 팀" }, { id: "3", organization: "가람 팀" }, { id: "4", organization: "가람팀" }, { id: "5" }]);
  assert.deepEqual(names.general, ["가람 팀", "하늘팀"]);
  assert.equal(sameOrganization(names.general, " 가람팀 "), "가람 팀");
  assert.equal(sameOrganization(names.general, "바다팀"), undefined);
});

test("숫자로 적힌 치수에만 cm를 붙인다", () => {
  assert.equal(measureSummary({ waistCircumference: "72.5", sleeveLength: "7부", skirtLength: "60/65" }), "허리 72.5cm · 소매 7부 · 치마길이 60/65cm");
});

test("옷 이름과 색상을 그림 종류와 색으로 바꾼다", () => {
  const shapes = { "1단 스커트 + 속바지": "skirt", "2단 사선 랩 스커트": "wrap", "3단 캉캉 스커트": "tiered", 속바지: "shorts", 통바지: "pants", "라운드 티": "top", "리본 티셔츠": "top", "스트랩 가디건": "cardigan", "레이스 원피스": "dress", 나시: "sleeveless", neko: "other" };
  for (const [name, shape] of Object.entries(shapes)) assert.equal(garmentShape(name), shape, name);
  assert.deepEqual(garmentColors("검정, 빨강"), ["#2c2529", "#c9142c"]);
  assert.deepEqual(garmentColors("연보라"), ["#b9a0d6"]);
  assert.deepEqual(garmentColors("체리 핑크"), ["#d42a63"]);
  assert.deepEqual(garmentColors("모름"), []);
  assert.equal(garmentPrint("검정 장미무늬"), "print");
  assert.equal(garmentPrint("파랑 반짝이"), "shine");
});

test("소속을 컨트리클럽과 일반으로 나누고 저장된 묶음을 먼저 따른다", () => {
  const names = organizationNames([
    { id: "1", organization: "논현동" }, { id: "2", organization: "수원 지부" }, { id: "3", organization: "하늘팀" },
    { id: "4", organization: "바다팀", organizationType: "country" }, { id: "5", organization: "바다팀" }, { id: "6", organization: "과천", organizationType: "general" },
  ]);
  assert.deepEqual(names.general, ["과천", "하늘팀"]);
  for (const name of ["논현동", "수원 지부", "바다팀", "인천지부"]) assert.ok(names.country.includes(name), name);
  for (const name of ["수원지부", "과천"]) assert.ok(!names.country.includes(name), name);
});

test("미리 넣은 모임은 손님이 없어도 고를 수 있고 있는 소속과 겹치지 않는다", () => {
  const names = organizationNames([{ id: "1", organization: "하늘팀" }], ["나무팀", "하늘 팀", "수원지부"]);
  assert.deepEqual(names.general, ["나무팀", "하늘팀"]);
  assert.equal(names.country.filter((name) => name === "수원지부").length, 1);
});
