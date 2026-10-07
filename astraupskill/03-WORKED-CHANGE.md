# Worked change

## The diff

The snapshot `bagel-intel-platform/astraupskill/snapshots/src-lib-data.ts.before` holds the
original UPDATE, which assigned `is_hidden = 0` alongside the content fields. The current
`bagel-intel-platform/src/lib/data.ts:555-558`:

```sql
UPDATE reviews
SET rating = @rating, title = @title, body = @body, visit_date = @visitDate, updated_at = @updatedAt
WHERE id = @id
```

The parameter object (lines 559-566) is unchanged apart from no longer needing a hidden value. The
INSERT (lines 568-581) still writes `0` for `is_hidden`.

## Why this is the whole fix

- The only author write path is `upsertReview`; there is no separate "edit review" action
  (`bagel-intel-platform/src/app/actions.ts:91-118` is the only caller).
- Moderation keeps its own explicit writer (`data.ts:1119-1125`) behind `requireAdmin()`.
- The schema already defaults the column (`bagel-intel-platform/src/lib/db.ts:99`), so even a
  future INSERT that omitted it would start visible.

## What the fix does not do

- It does not add ownership checks — none are needed, because the user id comes from the session.
- It does not change moderation, flag resolution, or ranking.
- It does not decide whether an edit to a hidden review should re-enter the moderation queue
  (02, section 5).

## Why test the source function rather than the SQL string

`runtime-review-moderation.test.mjs` calls the real `upsertReview`. The function chooses the
branch from the lookup result, builds the parameters, and calls ranking recalculation; the test
captures whatever `run()` receives. A test that only grepped the SQL constant would still pass if
someone, for example, routed edits through the INSERT branch with `INSERT OR REPLACE`, which would
reset the flag through the default. The first case asserts both the branch (UPDATE present, id
`review-1`, lookup arguments `['u1','s1']`) and the text.

## Exercise

**Goal:** see the reset come back.
**Check:** in a scratch copy, replace the edit branch with `INSERT OR REPLACE INTO reviews ...`
using the INSERT's column list. Explain why `is_hidden` returns to `0` (REPLACE deletes and
re-inserts the row with the literal `0`) and which assertion in the test's first case catches it
(`calls.find(c => c.sql.includes('UPDATE reviews'))` returns undefined, so `assert.ok(update)` fails).
