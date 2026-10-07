# Verification

The changed production file is [src/lib/data.ts](../bagel-intel-platform/src/lib/data.ts); the
original bytes are at [src-lib-data.ts.before](../bagel-intel-platform/astraupskill/snapshots/src-lib-data.ts.before).
Runtime coverage is [runtime-review-moderation.test.mjs](../bagel-intel-platform/tests/runtime-review-moderation.test.mjs),
loaded through [load-typescript.mjs](../bagel-intel-platform/tests/helpers/load-typescript.mjs).

## What was executed (historical record)

```text
node --experimental-vm-modules --test tests/runtime-review-moderation.test.mjs
```

Run from `bagel-intel-platform/`. [evidence/results.json](evidence/results.json) records the run;
it reports 2 tests, both passed. The TAP log it refers to (`crud-b07-astra-runtime.log`) is not
committed to this repository, so earlier links to it are not reproduced here. Nothing was re-run
while this documentation was refined.

## What the two cases execute

The real `upsertReview` and the real `@/lib/utils` helpers, against a hand-written adapter and
stubbed `date-fns` and seed data. Case 1 takes the edit branch and checks the UPDATE text and
parameters; case 2 takes the create branch and checks the INSERT's visible default, author/shop
ids, visit date and generated id. Details are in 04.

## Limits

- No live SQLite: neither the `UNIQUE(user_id, shop_id)` constraint nor the column default ran.
- No server action, session, `requireUser`, or admin moderation path.
- Ranking recalculation is called but iterates zero shops, so no score was computed.
- The findings in 06 come from reading the code, not from tests.

## How to reproduce

From `bagel-intel-platform/`, on a Node version whose `node:module` exports `stripTypeScriptTypes`,
run the command above; no installed packages are needed.
**Check:** two passing tests. A follow-up integration test should seed a hidden review, edit it as
its author, and confirm it stays hidden, then exercise explicit admin hide/show.
