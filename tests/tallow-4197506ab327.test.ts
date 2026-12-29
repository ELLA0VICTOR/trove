import test from "node:test";
import assert from "node:assert/strict";
import { shares } from "../shared/model.ts";

test("shares displays the smallest holding and preserves larger formats", () => {
  assert.equal(shares(1n), "0.00000001");
  assert.equal(shares("1"), "0.00000001");
  assert.equal(shares(0n), "0");
  assert.equal(shares(1_234_567n), "0.01235");
  assert.equal(shares(123_456_789_000n), "1,234.56789");
});
