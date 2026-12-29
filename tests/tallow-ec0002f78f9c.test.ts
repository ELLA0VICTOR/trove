import test from "node:test";
import assert from "node:assert/strict";
import { replay } from "../shared/model.ts";

test("replay rejects negative starting capital with no allocations", () => {
  const instruments = [{
    symbol: "TEST",
    name: "Test instrument",
    description: "A valid instrument for replay",
    sector: "Test",
    color: "#000000",
    prices: [
      { date: "2024-01-01", price: "1000000" },
      { date: "2024-01-02", price: "1100000" },
    ],
  }];
  assert.throws(() => replay(instruments, {}, 0, 1, -1));
});
