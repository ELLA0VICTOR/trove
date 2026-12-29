import test from "node:test";
import assert from "node:assert/strict";
import { applyMemoryProgress } from "../src/lib/memory-progress.ts";

test("preserves a saved blob ID when confirmed progress omits it", () => {
  const state = {
    memories: [
      { id: "memory-1", active: true, origin: "local", syncStatus: "confirmed", blobId: "blob-1" },
    ],
  };
  const result = applyMemoryProgress(state, {
    records: [{ id: "memory-1", status: "confirmed", withdrawn: false }],
  });
  assert.equal(result.memories[0].blobId, "blob-1");
});
