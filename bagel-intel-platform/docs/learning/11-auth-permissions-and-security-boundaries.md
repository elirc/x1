# Auth, Permissions, And Security Boundaries

Open while reading:

- `src/lib/auth.ts`
- `src/app/actions.ts`
- `src/app/favorites/page.tsx`
- admin pages

Many junior engineers understand login before they understand authorization.

That gap matters a lot.

## Authentication Versus Authorization

Authentication asks:

- who are you?

Authorization asks:

- what are you allowed to do?

This project contains both.

Examples:

- `getCurrentUser` is about identity resolution
- `requireUser` enforces authenticated access
- `requireAdmin` enforces privileged access

Confusing those concepts is a classic junior mistake.

## User Versus Admin Flows

Normal user flows:

- submit review
- toggle favorite
- report review

Admin flows:

- moderate review
- trigger import
- dismiss or merge duplicates
- recalculate ranking
- toggle featured state

These are not equal risk.

Admin flows are more dangerous because they can affect many users and many records.

## Why Permission Boundaries Matter

If boundaries are weak:

- normal users could trigger destructive operations
- hidden admin buttons would be mistaken for real security
- business integrity could be compromised

The correct rule is:

- sensitive operations must be guarded server-side

This project does that in server actions by calling `requireAdmin`.

## Common Junior Mistakes

### Mistake 1: Trusting the UI

Bad assumption:

- “if the admin button is hidden, the user cannot do it”

Why it is wrong:

- users can still craft requests or forms

### Mistake 2: Checking only login, not role

Bad assumption:

- “logged in means authorized”

Why it is wrong:

- many writes are role-sensitive

### Mistake 3: Spreading permission logic everywhere

Why it is bad:

- creates inconsistency
- harder to audit

Better pattern:

- centralized auth helpers and action-level enforcement

## Where Privilege Escalation Bugs Often Appear

Look for places where:

- an action assumes only admins can reach it because of routing
- a mutation function is callable without an action-level guard
- role checks happen in the UI but not on the server

The admin actions themselves are guarded: each one calls `requireAdmin()` (`src/lib/auth.ts:98-102`) before touching data. But the guard is only as strong as the way admin sessions are created, and here there is a hole:

- `demoAdminLoginAction` (`src/app/actions.ts:189-200`) signs the caller in as the seeded admin `eva.ross@example.com` using a hard-coded password.
- The public home page renders a form bound to it (`src/app/page.tsx:24`).
- So any visitor becomes an admin with one click, and every `requireAdmin()` check then passes.

Every seeded user also shares a single bcrypt hash (`src/lib/data.ts:113`). This is acceptable for a local demo and must be removed before the app is reachable by anyone else. It is a good example of the rule above: the server-side check exists, but the identity it trusts was handed out for free.

The ownership side is cleaner. `submitReviewAction` takes the user id from the session (`src/app/actions.ts:92`, `:106`), never from the form, so a user can only create or edit their own review. Since the review-moderation fix, editing a review no longer resets `is_hidden` (`src/lib/data.ts:555-558`), so an author cannot undo a moderator's decision by saving.

## Sensitive Operations In This Project

The most sensitive operations include:

- `adminMergeDuplicateAction`
- `adminTriggerImportAction`
- `adminModerateReviewAction`
- `adminRecalculateRankingAction`

Why they are sensitive:

- they have large side effects
- they alter trust or visibility
- they may affect many users indirectly

## How To Review This Code For Security Issues

Ask:

1. Is the mutation server-side only?
2. Is the user identity resolved from trusted session state?
3. Is the role checked at the mutation boundary?
4. Is input validated?
5. Could a malicious user call this action directly?

Those five questions catch a lot.

## What A Stronger Engineer Notices

A stronger engineer looks beyond login mechanics and asks:

- which writes are dangerous?
- where is authority checked?
- where could hidden assumptions lead to escalation?

That is the beginning of real security thinking.

## Security Mindset For Juniors

Do not try to become a security expert overnight.

Do start building this habit:

- every sensitive write should make you ask “why is this allowed for this actor?”

If you build that reflex, you will catch many issues earlier.

Next:

- Read [12-admin-system-and-operational-thinking.md](./12-admin-system-and-operational-thinking.md)
