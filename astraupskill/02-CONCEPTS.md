# Concepts: content versus moderation state

A review has mutable content and a separate moderation flag. Rating, title, body, and visit date describe what the author submitted. `is_hidden` describes whether moderators currently expose it. An author update should not silently change a moderator decision. The old SQL mixed those concerns by resetting visibility during content UPDATE.

The fix preserves the state column on update and initializes it only on INSERT. This is a common CRUD distinction: create-time defaults are not necessarily update-time assignments. The uniqueness query by user and shop also means an edit targets one existing review rather than creating a second row.

| field | create | edit |
|---|---|---|
| rating/title/body/date | supplied | replaced |
| updated_at | now | now |
| is_hidden | 0 | preserved |

The runtime check captures actual SQL text to ensure the dangerous assignment disappeared. It does not model a real moderator or database row, so claims are limited to source query construction and branch behavior. Admin moderation can still change visibility explicitly. This preserves authority boundaries: authors own content edits; moderators own visibility.


