# Codebase map

Paths are relative to the repository root; the app lives in `bagel-intel-platform/`.

## 1. Writing a review

| # | Hop | File:line | What happens |
| --- | --- | --- | --- |
| 1 | Form | `src/app/shops/[slug]/page.tsx:106-109` | the shop page posts to `submitReviewAction` with `shopId`, `shopSlug`, `citySlug` and the fields |
| 2 | Auth | `src/app/actions.ts:92` | `requireUser()` (`src/lib/auth.ts:92-96`) redirects to `/login` if there is no valid session |
| 3 | Validation | `actions.ts:93-103` with schema `:38-44` | rating 1-5 (coerced), title 4-120, body 20-2000, optional visit date; failure redirects back with `?error=invalid-review` |
| 4 | Data | `actions.ts:105-112` -> `src/lib/data.ts:548-584` | `upsertReview` with `userId` from the session, never from the form |
| 5 | Lookup | `data.ts:551-553` | `SELECT id FROM reviews WHERE user_id = ? AND shop_id = ?` |
| 6a | Edit | `data.ts:554-566` | UPDATE rating, title, body, visit date, `updated_at` — not `is_hidden` |
| 6b | Create | `data.ts:567-582` | INSERT with literal `0` for `is_hidden` and `helpful_count` |
| 7 | Side effect | `data.ts:583` -> `:712-749` | `recalculateRankings("review upsert")` rescoring every shop |
| 8 | Response | `actions.ts:114-117` | revalidate shop and city paths, redirect to the shop |

The `UNIQUE(user_id, shop_id)` constraint on `reviews` (`src/lib/db.ts:105`) backs step 5: there can
be at most one row to edit, and a race between two first-time submissions would fail the second
INSERT instead of creating a duplicate.

## 2. Where `is_hidden` is written

| Writer | File:line | Value |
| --- | --- | --- |
| schema default | `src/lib/db.ts:99` | `NOT NULL DEFAULT 0` |
| seed reviews | `data.ts:206-211` | `0` |
| author create | `data.ts:569-570` | `0` |
| author edit | `data.ts:555-558` | not written (the fix) |
| admin moderation | `data.ts:1119-1125` | `1` or `0`, then resolves every flag on the review and recalculates rankings |

`moderateReview` is reached only through `adminModerateReviewAction` (`actions.ts:151-157`), which
calls `requireAdmin()` first (`src/lib/auth.ts:98-102`); the admin queue button sends the opposite
of the current value (`src/app/admin/reviews/page.tsx:40-44`).

## 3. Where `is_hidden` is read

- Public shop page: `WHERE reviews.shop_id = ? AND reviews.is_hidden = 0` (`data.ts:491`).
- Ranking: `computeScores` averages only visible reviews (`data.ts:655`), so hiding a review
  changes a shop's `avg_rating`, `review_count` and `overall_score` on the next recalculation.
- Admin queue: shows every review with its flag count and hidden badge (`data.ts:1101-1117`,
  `src/app/admin/reviews/page.tsx:33`).
- `getMyReview` (`data.ts:540-546`) does not filter on `is_hidden`, so an author still sees and can
  edit their hidden review — which is exactly why the UPDATE must not touch the flag.

## Exercise

**Goal:** list every code path that can change review visibility.
**Check:** your list has exactly two runtime writers after seeding — author create (`0`) and admin
moderation — and names the line of each.
