# Codebase map

[actions.ts](../bagel-intel-platform/src/app/actions.ts) parses review input, requires a user, and calls `upsertReview`. The data boundary [data.ts](../bagel-intel-platform/src/lib/data.ts) first ensures application data, then queries by user and shop. Existing rows use UPDATE; absent rows use INSERT. After either path it calls `recalculateRankings`.

The corrected UPDATE changes rating, title, body, visit date, and timestamp, but leaves `is_hidden` untouched. INSERT still explicitly writes `is_hidden = 0`. Moderation functions later use [moderateReview](../bagel-intel-platform/src/lib/data.ts) to hide or show content under admin action.

| branch | visibility behavior |
|---|---|
| new review | visible by insert default |
| edit visible review | remains visible |
| edit hidden review | remains hidden |
| admin moderation | explicit hide/show |

The test loads actual data source and supplies a database-shaped adapter whose SQL calls are captured. It does not prove the full form schema, authorization, or ranking SQL correctness. That separation keeps the course focused on one state-preservation invariant.


