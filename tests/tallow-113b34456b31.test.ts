import test from "node:test";
import assert from "node:assert/strict";
import { localGuide } from "../shared/learning.ts";

test("glossary receives the normal non-loss reply", () => {
  const state = { memories: [], holdings: [], attempts: [] };
  assert.equal(
    localGuide(state, [], "What is a glossary?").text,
    localGuide(state, [], "What is a term?").text,
  );
});
