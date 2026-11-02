import assert from "node:assert/strict";
import test from "node:test";
import { Accounts } from "../server/auth.ts";
import { DemoStore } from "../server/store.ts";
import { judgeCredentials, seedJudges } from "../scripts/seed-judges.ts";

test("judge accounts sign in as a linked family and setup preserves their activity", async () => {
  const store = new DemoStore(":memory:");
  try {
    const seeded = await seedJudges(store);
    const accounts = new Accounts(store);
    const parent = await accounts.login(judgeCredentials.parent);
    const learner = await accounts.login(judgeCredentials.learner);
    assert.equal(parent.member.role, "parent");
    assert.equal(learner.member.role, "learner");
    assert.equal(parent.member.family, learner.member.family);
    assert.equal(
      (await accounts.resolve(learner.token))?.id,
      learner.member.id,
    );
    const state = await store.get(seeded.family);
    state.policy.perTrade = "25000000";
    await store.set(state);
    const repeated = await seedJudges(store);
    assert.equal(repeated.created, false);
    assert.equal(repeated.family, seeded.family);
    assert.equal((await store.get(seeded.family)).policy.perTrade, "25000000");
    assert.equal((await accounts.resolve(parent.token))?.id, parent.member.id);
  } finally {
    await store.db.close();
  }
});

test("judge setup refuses a username collision without creating accounts or resetting passwords", async () => {
  const store = new DemoStore(":memory:");
  try {
    const accounts = new Accounts(store);
    await accounts.register({
      ...judgeCredentials.learner,
      password: "AnExistingAccount2026!",
    });
    await assert.rejects(() => seedJudges(store), /another family/);
    assert.equal(
      await store.db
        .prepare("SELECT 1 FROM account_members WHERE username=?")
        .get(judgeCredentials.parent.username),
      undefined,
    );
    assert.equal(
      (
        await accounts.login({
          ...judgeCredentials.learner,
          password: "AnExistingAccount2026!",
        })
      ).member.role,
      "parent",
    );
  } finally {
    await store.db.close();
  }
});
