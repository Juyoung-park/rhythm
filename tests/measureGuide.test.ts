import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { GUIDE, guideNumber } from "../lib/measureGuide.ts";

test("목록의 모든 치수가 번호 순서대로 그림에도 표시된다", () => {
  const figure = readFileSync(new URL("../components/site/MeasureFigure.tsx", import.meta.url), "utf8");
  const keys = GUIDE.flatMap((group) => group.items.map(([key]) => key));
  assert.deepEqual(keys.map(guideNumber), keys.map((_, i) => i + 1));
  for (const key of keys) {
    assert.ok(figure.includes(`<Line k="${key}"`), `${key} 선`);
    assert.ok(figure.includes(`<Num k="${key}"`), `${key} 번호`);
  }
});
