# Verification

The changed production file is [src/lib/data.ts](../bagel-intel-platform/src/lib/data.ts), with exact original bytes at [src-lib-data.ts.before](../bagel-intel-platform/astraupskill/snapshots/src-lib-data.ts.before). Runtime coverage is [runtime-review-moderation.test.mjs](../bagel-intel-platform/tests/runtime-review-moderation.test.mjs), loaded through [load-typescript.mjs](../bagel-intel-platform/tests/helpers/load-typescript.mjs), with TAP at [1754dbb384b1-runtime-review-moderation.tap.txt](evidence/crud-b07-astra-runtime.log).

Executed command:

```text
node --experimental-vm-modules --test tests/runtime-review-moderation.test.mjs
```

Result: 2 tests passed, 0 failed. The test executes actual `upsertReview` on the existing-row path, captures the UPDATE SQL, confirms the hidden reset is absent, and checks the target review ID. The adapter models initialization and ranking transaction calls but is not SQLite.

Limits are explicit: no live database, server action, session auth, admin moderation route, or ranking correctness run. The fix targets preservation of moderation state during author edits. A follow-up integration test should seed hidden content and perform an authenticated edit, then exercise explicit admin hide/show.


The extended lab also executes INSERT and checks visible initial state, supplied author/shop identity and visit date. Real utility functions generate identifiers and timestamps. Only SQLite, seed inputs and date-fns formatting/ranking helpers are adapted; ranking results remain unverified.

## Astra execution evidence

The captured focused production-source suite executed 2 tests: all passed, zero failed and zero skipped. Read the [captured output](evidence/crud-b07-astra-runtime.log) and [exact command and limits](evidence/results.json). Earlier check records remain preserved in the workspace.
