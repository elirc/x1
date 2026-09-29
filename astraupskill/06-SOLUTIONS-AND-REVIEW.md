# Solutions and review

Exercise one preserves hidden state because UPDATE omits the flag. Exercise two uses INSERT’s explicit zero. Exercise three recognizes authority separation. Exercise four describes one review per user/shop at the application lookup boundary. Exercise five requires author edit plus admin moderation with a live adapter. Exercise six keeps ranking recalculation in production and models it in the adapter.

Review [data.ts](../bagel-intel-platform/src/lib/data.ts) with five points: existing-row lookup, content-only update, visible insert default, preserved admin moderation, and ranking side effect. Compare [the exact snapshot](../bagel-intel-platform/astraupskill/snapshots/src-lib-data.ts.before) and the captured SQL evidence. A weak review checks only the final text and misses state visibility. Another moves moderation logic into the author action, widening scope.

This patch does not prove a full authorization model. `requireUser` belongs to [actions.ts](../bagel-intel-platform/src/app/actions.ts), and admin controls are separate functions. The source review supports one concrete invariant: author content edits cannot implicitly unhide a moderated row.


