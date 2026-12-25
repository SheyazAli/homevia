# AI code review: identity-service

- **Reviewed:** pull request 1, branch `feat/sign-up`, on 25 December 2026
- **Reviewer:** Claude (AI), by reading the code
- **Decisions:** made by the developer
- **Fixes and tests:** written by Claude

An AI finding is only a suggestion. For findings 1 to 4 and 8, a test was
written first and failed on the old code, which proved the problem was real.
The tests for 5 and 6 were also written first, but they check new code
(`settings.ts`), so they did not prove the old problem.

| #   | Finding                                               | Decision  | Fix                                                        | Test                      |
| --- | ----------------------------------------------------- | --------- | ---------------------------------------------------------- | ------------------------- |
| 1   | Database failures were shown as "wrong login" errors  | Accepted  | Unexpected errors now give a plain 500                     | `edge-cases.e2e-spec.ts`  |
| 2   | Capital letters in an email made a second account     | Accepted  | Emails are trimmed and changed to lowercase                | `edge-cases.e2e-spec.ts`  |
| 3   | Any text was accepted as a phone number               | Accepted  | Spaces and dashes are removed, then the format is checked  | `sign-up.service.spec.ts` |
| 4   | A double-click on Sign Up showed a raw database error | Accepted  | The database's "already exists" error gets a clear message | `edge-cases.e2e-spec.ts`  |
| 5   | An empty `JWT_SECRET` was not noticed at startup      | Accepted  | The app refuses to start with fewer than 32 characters     | `settings.spec.ts`        |
| 6   | Tables were changed automatically, even in production | Accepted  | Turned off when `NODE_ENV` is `production`                 | `settings.spec.ts`        |
| 7   | Login speed shows which emails are registered         | Postponed | Not fixed yet                                              | None                      |
| 8   | No limit on password guesses                          | Accepted  | 5 login attempts a minute from one address                 | `login-limit.e2e-spec.ts` |
| 9   | Only the first 72 bytes of a password are checked     | Postponed | Not fixed yet                                              | None                      |

## Before going live

- Fix findings 7 and 9.
- Add database migrations, because tables are no longer updated in production.
- Set `NODE_ENV=production` on the server. Without it, fix 6 does nothing.
