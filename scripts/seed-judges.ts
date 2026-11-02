import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Accounts } from "../server/auth.ts";
import { configuredValue } from "../server/config.ts";
import { Database } from "../server/database.ts";
import { DemoStore } from "../server/store.ts";

// Intentionally public credentials for a separate, shared judging family.
export const judgeCredentials = {
  parent: { username: "trove_judge_parent", password: "TroveParent2026!" },
  learner: { username: "trove_judge_learner", password: "TroveLearner2026!" },
} as const;

export async function seedJudges(store: DemoStore) {
  const accounts = new Accounts(store);
  return store.atomic(async () => {
    await store.db.lock("judge-account-setup");
    const parentRow = await store.db
      .prepare("SELECT id,family,role FROM account_members WHERE username=?")
      .get(judgeCredentials.parent.username);
    const learnerRow = await store.db
      .prepare("SELECT id,family,role FROM account_members WHERE username=?")
      .get(judgeCredentials.learner.username);
    if (
      (parentRow && parentRow.role !== "parent") ||
      (learnerRow &&
        (!parentRow ||
          learnerRow.role !== "learner" ||
          learnerRow.family !== parentRow.family))
    )
      throw new Error(
        "Judge usernames are already assigned to another family. No accounts were changed.",
      );

    const parent = parentRow
      ? await accounts.login(judgeCredentials.parent)
      : await accounts.register(judgeCredentials.parent);
    const invitation = learnerRow
      ? undefined
      : await accounts.invite(parent.member);
    const learner = learnerRow
      ? await accounts.login(judgeCredentials.learner)
      : await accounts.join({
          ...judgeCredentials.learner,
          code: invitation!.code,
        });
    await accounts.logout(parent.token);
    await accounts.logout(learner.token);
    return {
      parent: parent.member.username,
      learner: learner.member.username,
      family: parent.member.family,
      created: !parentRow || !learnerRow,
    };
  });
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  const url = process.argv.includes("--local")
    ? undefined
    : configuredValue(process.env, "DATABASE_URL");
  const db = new Database({
    url,
    filename: resolve(
      configuredValue(process.env, "TROVE_DATA_DIR") ?? ".trove",
      "local.sqlite",
    ),
    chainNetwork: process.env.SUI_NETWORK === "mainnet" ? "mainnet" : "testnet",
  });
  try {
    await db.ready;
    const result = await seedJudges(new DemoStore(db));
    console.log(JSON.stringify({ database: db.kind, ...result }, null, 2));
  } catch {
    console.error(
      "Judge account setup failed. Check database access and whether the judge usernames already exist with different credentials. Existing passwords are never overwritten.",
    );
    process.exitCode = 1;
  } finally {
    await db.close();
  }
}
