# Trace lab

Paths are inside `bagel-intel-platform/`.

## Lab 1 — the two branches

| Checkpoint | Existing row (edit) | No row (create) |
|---|---|---|
| `ensureAppData` | city count 1 -> no seeding (`src/lib/data.ts:87-97`) | same |
| lookup (`data.ts:551`) | returns `{ id }` | returns undefined |
| statement | UPDATE (`:555-558`) | INSERT (`:568-570`) |
| parameters | id, rating, title, body, visitDate (or null), updatedAt | new `rev_` id, userId, shopId, content, visitDate, createdAt, updatedAt |
| hidden handling | not assigned — preserved | literal `0` |
| helpful count | not assigned | literal `0` |
| ranking | `recalculateRankings("review upsert")` | same |

Source for the harness values: `tests/runtime-review-moderation.test.mjs:10-25`.

## Lab 2 — hide, edit, restore (live app)

With the dev server and a fresh database (seeding runs on the first request):

| Step | Action | Expected |
| --- | --- | --- |
| 1 | Sign in as a seed user who has reviewed a shop | their review shows on the shop page |
| 2 | As an admin, Hide it on `/admin/reviews` | `is_hidden = 1`; flags resolved; shop average recalculated without it |
| 3 | As the author, edit the review from the shop page | content changes; still hidden; average still excludes it |
| 4 | As the admin, Restore | `is_hidden = 0`; review back on the page; average includes the new rating |

**Check:** for step 3, name the line that would have made the review reappear before the fix (the
snapshot's UPDATE `SET` clause) and the query that hides it from the public page (`data.ts:491`).
Record which of these steps the VM harness covers (only the SQL of step 3).

## Lab 3 — ranking dependency

Trace `recalculateRankings` (`data.ts:712-749`): load shop ids, then for each shop
`computeScores` (`:648-711`) reads visible-review stats, favourites, weighted mentions and shop
metadata, writes six score columns, and inserts a snapshot.
**Check:** say how many statements one review edit causes on a database with N shops
(1 lookup + 1 write + 1 shop list + N × (4 reads + 1 UPDATE + 1 INSERT)), and how many the harness
records (1 UPDATE, because its shop list is empty).
