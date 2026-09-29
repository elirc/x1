# Worked change

The original UPDATE in [the snapshot](../bagel-intel-platform/astraupskill/snapshots/src-lib-data.ts.before) included `is_hidden = 0` alongside content fields. The current [data.ts](../bagel-intel-platform/src/lib/data.ts) removes that clause:

```sql
UPDATE reviews
SET rating = @rating, title = @title, body = @body,
    visit_date = @visitDate, updated_at = @updatedAt
WHERE id = @id
```

The INSERT path still supplies `is_hidden = 0`, so new reviews remain visible unless later moderated. The difference is intentional: create establishes initial state; update preserves moderation state.

The actual runtime [test](../bagel-intel-platform/tests/runtime-review-moderation.test.mjs) arranges an existing review ID, calls `upsertReview`, and lets the production function run ranking recalculation against a minimal adapter. It finds the captured UPDATE and asserts the SQL no longer contains the reset. This is stronger than testing a copied SQL string because the source function chooses the branch and performs its surrounding calls.

The fix does not add author ownership checks; the existing lookup already keys by user and shop. It also does not change admin moderation. Reviewers should keep those concerns separate when assessing the diff.


