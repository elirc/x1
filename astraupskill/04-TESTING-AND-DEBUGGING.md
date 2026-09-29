# Testing and debugging

Run `node --experimental-vm-modules --test tests/runtime-review-moderation.test.mjs` from the bagel-intel-platform directory. [load-typescript.mjs](../bagel-intel-platform/tests/helpers/load-typescript.mjs) loads actual [data.ts](../bagel-intel-platform/src/lib/data.ts). The adapter returns an existing review ID, a nonempty city count, generic aggregate values, and captures every `run` call. It also supplies a transaction wrapper because ranking recalculation uses one. TAP evidence is [1754dbb384b1-runtime-review-moderation.tap.txt](evidence/crud-b07-astra-runtime.log).

The key assertion searches captured statements for UPDATE reviews and confirms `is_hidden = 0` is absent. A weaker test could pass while the wrong branch executes, so the existing review lookup and update ID are asserted too. If the test fails with `db.transaction`, the adapter is incomplete for the function’s ranking side effect; do not remove recalculation merely to simplify the test.

The harness does not execute real SQLite constraints, admin sessions, or HTTP form parsing. A live follow-up should seed a hidden row, invoke the server action as its author, and verify the row remains hidden. An admin moderation test should separately prove explicit hide/show still works.


