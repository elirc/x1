# Practice

Exercise one: an existing hidden review is edited by its author. Predict rating/title/body and visibility.

Exercise two: a new review is inserted. Where does visible initial state come from?

Exercise three: a reviewer proposes keeping `is_hidden = 0` “so edited content is fresh.” Explain which authority owns this field.

Exercise four: inspect the existing lookup `WHERE user_id = ? AND shop_id = ?`. What uniqueness behavior does it imply? State the database assumption required.

Exercise five: design a live test with hidden row, author edit, and admin unhide. Expected sequence: hidden remains hidden after author edit; explicit admin operation changes it. Name missing pure-harness evidence: real SQL execution, session auth, and ranking output.

Exercise six: explain why removing ranking recalculation would be a bad test shortcut. Review content affects ranking aggregates, so the production side effect is part of the call contract even though this regression targets visibility.


