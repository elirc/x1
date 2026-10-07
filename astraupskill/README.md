# Review moderation course

This course sits beside `bagel-intel-platform/`, a Next.js 16 app (`bagel-intel-platform/package.json:16`)
that ranks bagel shops by city from reviews, editorial mentions and import data. It stores
everything in SQLite through `better-sqlite3` (`bagel-intel-platform/src/lib/db.ts`) and writes
through plain functions in `bagel-intel-platform/src/lib/data.ts`, called from server actions in
`bagel-intel-platform/src/app/actions.ts`.

## The change

`upsertReview` (`bagel-intel-platform/src/lib/data.ts:548-584`) creates or edits a user's single
review for a shop. Its UPDATE used to include `is_hidden = 0`, so an author editing a review an
admin had hidden would silently make it visible again. The fix removes that assignment from the
UPDATE (lines 555-558); the INSERT still writes `is_hidden` as `0` (line 570). The pre-fix file is
kept byte-for-byte at `bagel-intel-platform/astraupskill/snapshots/src-lib-data.ts.before`;
`git diff --no-index` between it and the current file shows a one-line change (1 insertion,
2 deletions).

## The test

[runtime-review-moderation.test.mjs](../bagel-intel-platform/tests/runtime-review-moderation.test.mjs)
loads the real `data.ts` through `bagel-intel-platform/tests/helpers/load-typescript.mjs` with a
hand-written SQLite-shaped adapter and two cases: the edit path (asserts the UPDATE text no longer
contains `is_hidden = 0` and targets `review-1`) and the insert path (asserts the INSERT supplies
`0, 0` for `is_hidden` and `helpful_count`, the author and shop ids, and a `rev_` id). It does not
run SQLite, a server action, sessions, or ranking maths.

## Chapters

1. [01-CODEBASE-MAP](01-CODEBASE-MAP.md) — the review write path and where visibility is read.
2. [02-CONCEPTS](02-CONCEPTS.md) — content vs moderation state; create defaults vs update assignments.
3. [03-WORKED-CHANGE](03-WORKED-CHANGE.md) — the diff and why it is enough.
4. [04-TESTING-AND-DEBUGGING](04-TESTING-AND-DEBUGGING.md) — what the adapter models and what it skips.
5. [05-PRACTICE](05-PRACTICE.md) then [06-SOLUTIONS-AND-REVIEW](06-SOLUTIONS-AND-REVIEW.md).
6. [07-TRACE-LAB](07-TRACE-LAB.md).
7. [VERIFICATION](VERIFICATION.md).

The deeper project documentation lives in `bagel-intel-platform/docs/learning/` (18 chapters).
This pack is deliberately narrow: one invariant — **an author edit cannot undo a moderator's hide**
— and the code around it. 06 also lists unrelated issues found while reading, the most serious
being a one-click "demo admin" login on the public home page.
