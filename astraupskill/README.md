# Review moderation course

This course follows `upsertReview` in [data.ts](../bagel-intel-platform/src/lib/data.ts) and the server action [actions.ts](../bagel-intel-platform/src/app/actions.ts). An authenticated user may create or edit one review per shop. The previous UPDATE statement set `is_hidden = 0`, so editing a review could reverse an administrator’s moderation decision. The bounded correction removes that assignment; edits preserve the existing hidden state while new rows still begin visible.

The runtime [runtime-review-moderation.test.mjs](../bagel-intel-platform/tests/runtime-review-moderation.test.mjs) loads the actual data module with [load-typescript.mjs](../bagel-intel-platform/tests/helpers/load-typescript.mjs) and a SQLite-shaped adapter. It takes the existing-review branch, captures the real SQL, and verifies the hidden reset is absent. It does not run a live SQLite database or server action.

The chapters examine ownership, update versus insert semantics, moderation state, ranking side effects, and test limits. A review edit is a CRUD update with policy history attached; preserving `is_hidden` means the author can change content without self-unhiding it. Admin moderation remains the authority for visibility.


