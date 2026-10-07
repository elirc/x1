# Testing and debugging

Run from `bagel-intel-platform/`:

```
node --experimental-vm-modules --test tests/runtime-review-moderation.test.mjs
```

The project has no `test` script (`bagel-intel-platform/package.json:5-10`) and no other test files.

## What the adapter models

`bagel-intel-platform/tests/runtime-review-moderation.test.mjs:10` defines `db`:

| Method | Behaviour | Why |
| --- | --- | --- |
| `transaction(fn)` | returns `fn` unchanged | `recalculateRankings` builds a transaction and calls it (`src/lib/data.ts:716-748`) |
| `prepare(sql).get()` for `COUNT(*) AS count FROM cities` | `{ count: 1 }` | makes `ensureAppData` skip seeding (`data.ts:87-97`) |
| `prepare(sql).get()` for `SELECT id FROM reviews` | `{ id: 'review-1' }` or `undefined`, and records the arguments | chooses edit vs create |
| any other `get()` | a generic aggregate row | placeholder |
| `all()` | `[]` | — |
| `run(params)` | records `{ sql, params }` | the captured statements the cases assert on |

Stubs (line 11): `date-fns` (fixed functions), `@/lib/db` (returns the adapter), and `@/lib/seed`
(empty arrays). `@/lib/utils` is the real module, so ids really come from `createId` — the insert
case checks the `rev_` prefix.

Because `all()` returns `[]`, `recalculateRankings` loads **zero shops** (`data.ts:715`) and its loop
does nothing. The ranking side effect is called but not exercised; nothing about scores is tested.

## The two cases

1. **Edit** (lines 13-19): `existing` is true; asserts an UPDATE was captured, its SQL lacks
   `is_hidden = 0`, it targets `review-1`, the lookup used `['u1','s1']`, and the title, rating and
   `visitDate: null` parameters.
2. **Create** (lines 22-25): `existing = false`; asserts an INSERT whose SQL contains
   `@visitDate, 0, 0,`, with author `u2`, shop `s2`, the supplied visit date, a `rev_` id, and no
   UPDATE.

Both cases share module-level `calls`; the second resets it with `calls.length = 0` before running.
If you add a case, reset it too, or later assertions will see earlier statements.

## Debugging

- `TypeError ... transaction` — the adapter lost its `transaction` method; ranking still runs.
  Model it; do not delete the recalculation call to make the test pass.
- Seeding output or `SEED_*` errors — the city-count branch no longer returns 1.
- `Unstubbed external dependency` — `data.ts` gained an import outside the stub list.

## What is not tested

Real SQLite (constraints, the column default), the server action, sessions and `requireUser`,
`moderateReview`, flag resolution, and ranking results. A live follow-up should seed a hidden
review, submit an edit as its author through `submitReviewAction`, and assert the row stays hidden
and absent from the shop page query (`data.ts:491`).

## Exercise

**Goal:** make the ranking side effect real in the harness.
**Check:** describe the `all()` change needed so `recalculateRankings` iterates one shop, and list
the additional `get()` shapes `computeScores` would then need (`data.ts:650-673`: rating stats,
favourites count, weighted mentions, shop meta).
