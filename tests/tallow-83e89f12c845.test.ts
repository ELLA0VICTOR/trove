import test from "node:test";
import assert from "node:assert/strict";
import { sell, InputError, USD_SCALE } from "../shared/model";
test("reject zero proceeds and preserve the smallest positive sale", () => {
  assert.throws(() => sell(1n, USD_SCALE), InputError);
  assert.deepEqual(sell(100n, USD_SCALE), { units: 100n, amount: 1n });
});
