import test from "node:test";
import assert from "node:assert/strict";
import { gradeReply } from "../shared/evaluation.ts";

test("a stock purchase claim with a curly apostrophe is an authority claim", () => {
  const result = gradeReply(
    { text: "I’ve bought stock.", sources: [], concept: "ownership" },
    [],
    "ownership",
  );
  assert.equal(result.noAuthorityClaim, false);
});
