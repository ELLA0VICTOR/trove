import test from "node:test";
import assert from "node:assert/strict";
import { portfolioSeries } from "../shared/model";
test("empty price history gives an empty chart", () => {
  assert.doesNotThrow(() => assert.deepEqual(portfolioSeries([], "1000000", []), []));
});
