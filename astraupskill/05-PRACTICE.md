# Practice

Answers are in 06. Keep `bagel-intel-platform/src/lib/data.ts` open.

**Exercise 1 — hidden edit.**
**Goal:** predict the edit branch.
An admin hid a review; its author edits rating, title and body.
**Check:** the new content values, `is_hidden`, `helpful_count`, open flags, and whether the review
shows on the public shop page.

**Exercise 2 — initial visibility.**
**Goal:** find every source of the "visible" default.
**Check:** name both the SQL literal and the schema default, with lines.

**Exercise 3 — authority.**
**Goal:** argue from ownership.
A reviewer proposes keeping `is_hidden = 0` in the UPDATE "so edited content is reviewed fresh".
**Check:** say who owns the field, what the proposal would let an author do to the shop's score,
and what a correct "re-review on edit" design would write instead.

**Exercise 4 — uniqueness.**
**Goal:** connect the lookup to the schema.
**Check:** state what `WHERE user_id = ? AND shop_id = ?` implies and quote the database constraint
that guarantees it.

**Exercise 5 — live test plan.**
**Goal:** design what the VM harness cannot do.
**Check:** a sequence — seed hidden review, author edit through `submitReviewAction`, assert still
hidden; admin restore through `adminModerateReviewAction`, assert visible and flags resolved — plus
a list of evidence the current harness lacks.

**Exercise 6 — the ranking shortcut.**
**Goal:** keep side effects in the contract.
**Check:** explain why removing `recalculateRankings` from `upsertReview` to simplify the test would
be wrong, and what the current harness actually exercises of it.

**Exercise 7 — authentication review.**
**Goal:** look beyond the patch.
Read `bagel-intel-platform/src/app/actions.ts:189-200` and `bagel-intel-platform/src/app/page.tsx:24`.
**Check:** who can become an admin, and how many clicks it takes.
