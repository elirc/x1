# Concepts: content versus moderation state

## 1. Two owners on one row

A `reviews` row (`bagel-intel-platform/src/lib/db.ts:91-106`) carries two kinds of data:

| Field | Owner | Written by |
| --- | --- | --- |
| rating, title, body, visit_date | the author | `upsertReview` |
| is_hidden | moderators | `moderateReview` |
| helpful_count | nobody yet | seed only |
| updated_at | whoever wrote last | both |

An author update must not change a moderator decision. The old UPDATE mixed the two by resetting
`is_hidden` while replacing content.

## 2. Create defaults are not update assignments

The INSERT establishes initial state (visible). The UPDATE should assign only what the author
supplies. Writing a default on update turns "initialise once" into "reset on every edit".

| Field | Create | Edit |
| --- | --- | --- |
| rating / title / body / visit date | supplied | replaced |
| updated_at | now | now |
| is_hidden | 0 | preserved |
| helpful_count | 0 | preserved |

The same reasoning applies to `helpful_count`, which the UPDATE also (correctly) leaves alone.

## 3. Identity of an edit

`upsertReview` decides create vs edit with `WHERE user_id = ? AND shop_id = ?`
(`bagel-intel-platform/src/lib/data.ts:551`). The `userId` comes from the session
(`bagel-intel-platform/src/app/actions.ts:92`, `:106`), so an author can only ever reach their own
row; there is no review id in the form to tamper with. The unique constraint
(`db.ts:105`) is the database-side guarantee that the lookup finds at most one row.

## 4. Side effects that depend on visibility

Hidden reviews are excluded from scoring (`data.ts:655`). Because `upsertReview` recalculates
rankings after every write (`data.ts:583`), the old bug did more than make text reappear: an
author could restore a hidden low (or high) rating into the shop's average and overall score.

## 5. What "moderation" also does

`moderateReview` resolves every open flag on the review (`data.ts:1123`) whether hiding or
restoring. An author edit leaves flags untouched. So after the fix, a hidden-then-edited review is
still hidden and its flags are still resolved; a reviewer looking at the admin queue sees the new
text with no new flag. Whether edits to a hidden review should re-open moderation is a product
decision this change does not make.

## Exercise

**Goal:** apply the create/update rule to another table.
**Check:** look at `toggleFavorite` (`data.ts:625-646`) and say which fields its UPDATE changes and
whether any create-time default is reassigned (answer: only `type`; no).
