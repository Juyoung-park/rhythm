import assert from "node:assert/strict";
import { test } from "node:test";
import { swatches, toList } from "../lib/products.ts";

test("여러 모양으로 저장된 사이즈와 색을 목록으로 만든다", () => {
  assert.deepEqual(toList(["44, 55, 66"]), ["44", "55", "66"]);
  assert.deepEqual(toList(["빨강", "파랑"], "파랑, 검정"), ["빨강", "파랑", "검정"]);
  assert.deepEqual(toList(undefined, null, ""), []);
});

test("색 이름을 견본 색으로 바꾸고 모르는 이름은 비운다", () => {
  assert.equal(swatches("블랙-베이지 리본").length, 2);
  assert.deepEqual(swatches("레드"), swatches("빨강"));
  assert.deepEqual(swatches("꽃무늬"), []);
});
