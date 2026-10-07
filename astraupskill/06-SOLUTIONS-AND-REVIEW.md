# Solutions and review

Paths below are inside `bagel-intel-platform/`.

## Answers

**1.** Content becomes the new values; `is_hidden` stays `1` (the UPDATE at `src/lib/data.ts:555-558`
does not assign it); `helpful_count` unchanged; flags stay resolved (moderation resolved them,
`data.ts:1123`); the review stays off the public page (`data.ts:491`).

**2.** The literal `0` in the INSERT (`data.ts:570`) and `is_hidden INTEGER NOT NULL DEFAULT 0`
(`src/lib/db.ts:99`).

**3.** Moderators own `is_hidden`. The proposal lets an author unhide their own content by saving
it, which also puts a hidden rating back into the shop's average on the immediate recalculation
(`data.ts:583`, `:655`). A correct re-review design would leave `is_hidden` alone and instead open a
new unresolved flag or set a separate "needs review" field.

**4.** At most one review per user per shop; `UNIQUE(user_id, shop_id)` at `src/lib/db.ts:105`. The
lookup decides branch; the constraint makes a concurrent double-create fail rather than duplicate.

**5.** Needs a real SQLite file, a session cookie for an author and one for an admin, and calls to
the server actions. The harness lacks real SQL execution, sessions, the moderation path and
ranking output.

**6.** Review content feeds ranking, so recalculation is part of `upsertReview`'s contract. The
harness calls it but its `all()` returns no shops, so no scoring code runs.

**7.** Anyone. The home page renders a form bound to `demoAdminLoginAction` (`src/app/page.tsx:24`),
which signs in the seeded admin `eva.ross@example.com` with a hard-coded password
(`src/app/actions.ts:194`; seed role at `src/lib/seed.ts:137`). One click.

## Review rubric for the patch

Check five things in `data.ts`: the existing-row lookup, a content-only UPDATE, the visible INSERT
default, unchanged admin moderation, and the ranking side effect. Compare with the snapshot.
A weak review checks only that the SQL string changed and misses the visibility behaviour; another
moves moderation logic into the author action and widens scope.

## Senior-review findings beyond the patch

Found by reading; none executed.

1. **Public one-click admin login.** See Exercise 7. Every seed user shares one bcrypt hash
   (`data.ts:113`), so the hard-coded password unlocks all seeded accounts.
2. **Fabricated ratings for empty shops.** `computeScores` uses `avg ?? 3.8` (`data.ts:675`) and
   writes it to `shops.avg_rating` (`:727`), so a shop with no visible reviews displays a 3.8 rating.
3. **Every review rescoring every shop.** `recalculateRankings` loops over all shops and inserts one
   `ranking_snapshots` row per shop per call (`data.ts:715-746`). Each review, moderation or
   ranking action therefore writes O(shops) rows, and the snapshot table grows without bound.
4. **Signup hides real errors.** `signupAction` maps any exception from `createUser` or
   `createSession` to `?error=email-in-use` (`src/app/actions.ts:57-62`).
5. **Flags are not validated.** `flagReview` inserts with `INSERT OR IGNORE` and does not check that
   the review exists or is visible, or that the flagger is not its author (`data.ts:586-599`).
6. **Database side files in Git.** `data/bagel.db-shm` and `data/bagel.db-wal` are committed while
   `data/bagel.db` is not; they are SQLite runtime files and should be ignored.

The patch supports one concrete invariant: an author's content edit cannot implicitly unhide a
moderated row. It does not prove the authorization model.
