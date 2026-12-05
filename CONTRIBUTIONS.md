# Contributions

## Who worked on this

Hifadhi was built solo by **Wycliffe** (GitHub: Wycliffe-M) as the Week 6 capstone in December 2026. My instructor approved working alone. There is one human contributor, so the commit history has one author. I have not faked a multi-contributor history.

## How AI was used

I used **Claude (Anthropic) as a pair-programming assistant** throughout the project. In practice:

- **Implementation:** I defined the features, data flow, and edge cases, and Claude helped draft code and explanations. I integrated the files into the project, ran database migrations, and verified every endpoint and screen in the terminal, Postman, and the browser before committing.
- **Debugging:** When builds, tests, or API requests failed, I reproduced the issue, isolated the error logs, worked through root causes with Claude, and re-tested until the behavior matched the business rules.
- **Learning & verification:** I asked Claude to walk through key files and checked my own understanding by answering "explain it back" questions before moving on.
- **Version control & deployment:** I managed all Git workflows (branches, commits, pull requests, merges) and handled all deployment setup across Neon, Render, and GitHub.

I am a few weeks into programming, so I could not have built a full-stack system of this scope unaided in six weeks. Using AI bridged syntax gaps while I focused on product design, business rules, testing, and shipping a working app, and this log documents that honestly on purpose.

## Decisions that were mine

- **The project idea:** A low-bandwidth produce ledger for smallholder cooperatives, aimed at SDG 2 and SDG 12.3.
- **Scope cuts** to finish a working, deployed app: No offline sync, no buyer bids, no Kiswahili, no refresh tokens, and no admin screens. These are listed as V2 in the README.
- **Business rules:**
  - Rejected deliveries do not count as stock.
  - Loss % = kilograms lost divided by kilograms received (accepted deliveries only).
  - Roles are never self-assigned. Officers and the admin come from the seed, and public registration creates farmers only.
- **UI choices:** The green colour theme, role-based navigation, and phone-first layouts.
- **Workflow:** Every piece went through a feature branch and a pull request, with small commits and an environment-file check before each push.

## What I built

| Area                       | What                                                                                                                                                                                                                                   |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Database                   | PostgreSQL schema with Prisma 6.19.3, a seed, and migrations.                                                                                                                                                                          |
| API (NestJS, TypeScript)   | Phone and PIN login, JWT, FARMER / OFFICER / ADMIN roles, deliveries with receipt numbers, crops and members lookups, loss log with a stock check, derived stock (deliveries minus losses), price board, and loss dashboard.           |
| Client (React, JavaScript) | Login and register, officer screens (record delivery, stock, log loss, dashboard, prices), and farmer screens (my deliveries, prices).                                                                                                   |
| Tests                      | 33 tests in total (31 written for this project plus 2 stock scaffold tests): unit tests for the role guard, receipt numbers, deliveries, and losses; e2e tests for role checks and validation.                                         |
| Deployment                 | Neon database, Render Web Service for the API, and Render Static Site for the client.                                                                                                                                                   |
| Documentation              | README, DEPLOYMENT.md, and this file.                                                                                                                                                                                                  |

## Review

All 14+ pull requests were opened and merged by me. There was no second reviewer. Before each merge, I reviewed the `Files changed` tab on GitHub to verify the diff and ensure no `.env` file was included.