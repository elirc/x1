# Trace lab

Trace existing review edit: `ensureAppData` sees a nonempty city count; SELECT by user and shop returns review-1; the UPDATE statement receives content parameters, visit date, timestamp, and ID; ranking recalculation runs. Crucially, no update parameter or SQL assignment resets `is_hidden`.

Trace a new review: SELECT returns undefined; INSERT receives generated ID, author/shop IDs, content, visit date, zero hidden flag, and timestamps; ranking recalculation follows. These branches intentionally differ in visibility handling.

| checkpoint | existing row | new row |
|---|---|---|
| lookup | ID found | no row |
| SQL | UPDATE | INSERT |
| hidden handling | preserve | initialize 0 |
| ranking | recalculate | recalculate |

If the adapter returns no city count, seeding begins and overwhelms the focused test; that is why the fixture returns count one. If ranking queries fail, the source function is still not fully exercised. Do not hide that dependency; model it explicitly or move to a real SQLite test.


