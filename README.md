# Hifadhi

A low-bandwidth produce ledger for smallholder farmer cooperatives in Kenya. Cooperative officers record produce deliveries (each gets a receipt number), log post-harvest losses and their causes, and report market prices. Farmers can see their own deliveries. A loss dashboard shows how much produce is being lost and why.

Built solo as my Week 6 capstone, aimed at UN SDG 2 (Zero Hunger) and SDG target 12.3 (reducing food loss). **All cooperatives, farmers and data in the live app are fictional demo data.**

## Live app

| Part           | URL                                   |
| -------------- | ------------------------------------- |
| Client (React) | https://hifadhi-zpde.onrender.com     |
| API (NestJS)   | https://hifadhi-api-k5ya.onrender.com |
| Repository     | https://github.com/Wycliffe-M/hifadhi |

**Cold start:** the API runs on a free Render instance that sleeps when idle. The first request after a quiet period can take about 50 seconds. Open the API URL once (it answers "Hello World!") and then the client.

## Try it

Demo accounts (all in the fictional "Kiambu Green Growers Cooperative"):

| Role    | Name          | Phone      | PIN    |
| ------- | ------------- | ---------- | ------ |
| Officer | Grace Wanjiku | 0700000002 | `1234` |
| Farmer  | John Kamau    | 0700000011 | `1234` |
| Farmer  | Mary Njeri    | 0700000012 | `1234` |
| Farmer  | Peter Mwangi  | 0700000013 | `1234` |

Suggested path:

1. Log in as the officer. Record a delivery, then open Stock, Log loss, Dashboard and Prices.
2. Try logging a loss bigger than the stock. It is refused.
3. Log out and log in as a farmer. Open My deliveries and Prices.
4. As a farmer, type `/stock` or `/dashboard` in the address bar. You are sent back to your own page.

## Screenshots

|                                                                                                      |                                                                                              |
| ---------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| ![Login](docs/screenshots/login.png) **Login**                                                       | ![Officer landing](docs/screenshots/officer-landing.png) **Officer home: record a delivery** |
| ![Delivery form](docs/screenshots/record-delivery-form.png) **Delivery form**                        | ![Receipt](docs/screenshots/record-delivery-receipt.png) **Receipt number after saving**     |
| ![Stock](docs/screenshots/stock.png) **Stock per crop**                                              | ![Loss recorded](docs/screenshots/log-loss-recorded.png) **Loss recorded**                   |
| ![Loss refused](docs/screenshots/log-loss-exceeds-stock.png) **A loss larger than stock is refused** | ![Dashboard](docs/screenshots/dashboard.png) **Loss dashboard**                              |
| ![Officer prices](docs/screenshots/prices-officer.png) **Price board (officer)**                     | ![Farmer deliveries](docs/screenshots/farmer-deliveries.png) **Farmer: my deliveries**       |
| ![Farmer prices](docs/screenshots/farmer-prices.png) **Farmer: price board (read-only)**             | ![Mobile](docs/screenshots/mobile-farmer.png) **Mobile width (360 px)**                      |

## Features

**Accounts and roles**

- Phone number and PIN login with a signed token (JWT, 1 hour).
- Three roles: FARMER, OFFICER, ADMIN. Public registration creates farmers only. Officers and the admin come from the seed, and no one can choose their own role.

**Officer**

- Record a delivery for a farmer in the officer's cooperative: crop, quantity, grade (A, B, C or REJECTED), optional moisture. Each delivery gets a receipt number like `HF-20261205-CF4A19`.
- Stock per crop, worked out from accepted deliveries minus recorded losses.
- Log a loss with a cause (pests, mould, poor drying, spoilage, theft, transport damage, other). A loss larger than current stock is refused.
- Report market prices per crop.
- **Loss dashboard (advanced feature):** kilograms received, kilograms lost, loss rate, losses by cause, and loss rate per crop.

**Farmer**

- See their own deliveries, newest first, with receipt numbers.
- See the price board (read-only).

## SDG alignment

Hifadhi supports measurement. It does not by itself reduce losses or raise incomes.

- **Target 12.3** (strongest link): by 2030, halve per-capita food waste at retail and consumer level and reduce food losses along production and supply chains, including post-harvest losses. The loss log and dashboard let a cooperative record how much it loses and from what cause.
- **Target 2.3**: double the productivity and incomes of small-scale food producers, including through access to markets. Delivery receipts give farmers a record of what they supplied. Hifadhi does not measure incomes or productivity.
- **Target 2.c**: help markets work properly and give timely access to market information, to limit extreme price volatility. The price board is a very small, unverified, single-cooperative step in that direction.

Official target text: https://sdgs.un.org/goals/goal2 and https://sdgs.un.org/goals/goal12

**Evidence.** A household survey of 460 smallholder farmers (plus 25 key informant interviews) in Kiambu County horticultural value chains found that 96% of farmers take no post-harvest management measures. Market-related problems were the most-cited cause of loss (85%), followed by pests and disease (56%). The same paper repeats an estimate from other authors that post-harvest losses in Kenyan fruit and vegetable chains with cold-chain gaps reach 40% up to 80% "in some instances". That range is an estimate from the literature, not a Kiambu measurement.

> Kilelu, C. W., Musyoka, D. M. and Kalele, D. N. (2024). Unraveling smallholder food loss and value for sustainable cold chain investments: a case of horticultural value chains in Kiambu County, Kenya. _Frontiers in Horticulture_, 3:1474056. https://doi.org/10.3389/fhort.2024.1474056

**Local planning context.** County Government of Kiambu (2023). _Kiambu County Integrated Development Plan 2023-2027._ https://repository.kippra.or.ke/handle/123456789/4431 . This is the county's five-year plan that guides spending. I have not checked whether it names post-harvest loss, so I make no claim about its content.

**The gap, in my own words.** My understanding is that a smallholder's first step in the chain is often paper or messaging apps, so there is no delivery proof, no loss data and no price visibility. This is my framing of the problem, not a measured finding. I did not complete a competitor comparison and could not verify what data other products collect, so I make no claims about them.

## Tech stack

| Part    | Technology                                                                                    |
| ------- | --------------------------------------------------------------------------------------------- |
| API     | NestJS 12, TypeScript 6, Prisma 6.19.3 (pinned), PostgreSQL                                   |
| Auth    | passport-jwt, JWT, bcrypt, class-validator                                                    |
| Client  | Vite 8, React 19 (**JavaScript, not TypeScript**), Tailwind CSS v4, react-router-dom 7, axios |
| Tests   | Jest 30, ts-jest, Supertest, @nestjs/testing                                                  |
| Lint    | oxlint                                                                                        |
| Hosting | Neon (PostgreSQL), Render Web Service (API), Render Static Site (client)                      |

## Project structure

```
hifadhi/
├── api/        NestJS backend (src/, prisma/, test/)
├── client/     React frontend (src/pages, src/components, src/context)
├── docs/       screenshots
├── README.md
├── DEPLOYMENT.md
└── CONTRIBUTIONS.md
```

## Run locally

Requirements: Node 24 (what it was built and tested with) and a local PostgreSQL database.

```bash
git clone https://github.com/Wycliffe-M/hifadhi.git
cd hifadhi/api
npm install
cp .env.example .env
```

Edit `api/.env` and set the values listed in `api/.env.example` (database URL, JWT secret, and the seed admin and demo PINs). Create an empty PostgreSQL database first, then:

```bash
npx prisma migrate dev
npx prisma db seed
npm run start:dev
```

In a second terminal:

```bash
cd hifadhi/client
npm install
cp .env.example .env
npm run dev
```

The client runs at http://localhost:5173 and the API at http://localhost:3000.

Use `npx prisma migrate dev` only on a local database. Production uses `prisma migrate deploy`.

## Tests

From `api/`:

```bash
npm test
npm run test:e2e
```

Use these npm scripts rather than `npx jest`, which fails with this setup.

| Suite                                       | Tests | What it covers                                                                                                                                                 |
| ------------------------------------------- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/auth/roles.guard.spec.ts`              | 6     | Role allowed or blocked, route without `@Roles()`, request with no user                                                                                        |
| `src/deliveries/deliveries.service.spec.ts` | 8     | Receipt number format, no cooperative, unknown or non-farmer, other cooperative, unknown crop, officer and cooperative taken from the token                    |
| `src/losses/losses.service.spec.ts`         | 9     | Loss over stock refused, exact stock allowed, REJECTED excluded, serialization conflict mapped to 409, stock derivation                                        |
| `src/app.controller.spec.ts`                | 1     | Stock scaffold test                                                                                                                                            |
| `test/roles.e2e-spec.ts`                    | 8     | No or invalid token gives 401, farmer or admin on `POST /deliveries` gives 403 and saves nothing, officer gives 201, invalid body gives 400, farmer-only route |
| `test/app.e2e-spec.ts`                      | 1     | Stock scaffold test (starts the real app and needs the local database)                                                                                         |

**33 tests in total: 24 unit and 9 e2e.** The role e2e tests replace the database with a mock, so they need no database.

**Not covered:** the auth service, the dashboard calculation, prices and members have no unit tests yet, and the client has no tests. The live regression of those flows was done by hand on the deployed app.

## Design decisions

- **Stock is derived, not stored.** It is accepted deliveries minus recorded losses, so it cannot drift out of step with the records. The cost is that it cannot say where produce is stored.
- **REJECTED deliveries do not count as stock or as received produce.**
- **Loss rate = kilograms lost / kilograms received (accepted deliveries only) x 100**, to one decimal place.
- **The loss check runs in a Serializable transaction**, so two officers cannot together log more loss than exists. A conflict returns 409 "Please try again".
- **Identity comes from the token.** The officer, farmer and cooperative used by the API come from the signed token, never from the request body. Officers can only act on their own cooperative.
- **Receipt numbers** are `HF-YYYYMMDD-XXXXXX` with a random suffix.
- **PINs** are stored as bcrypt hashes.

## Known limitations

- 4-digit PINs are weak. bcrypt slows guessing, but there is no rate limiting on login.
- Login timing differs slightly between an unknown phone and a wrong PIN, and a duplicate registration under heavy concurrency returns 500 instead of 409.
- A token is trusted for 1 hour, so role or cooperative changes apply after it expires. The client reads the token only to choose screens. The API enforces roles.
- Demo accounts with a public demo PIN exist on the live deployment.
- A newly registered farmer is not linked to a cooperative, so officers cannot record deliveries for them in this version. Cooperative membership comes from the seed.
- The dashboard is only as accurate as the losses officers record. Under-reporting lowers the loss rate.
- Prices are reported by officers and are not verified or moderated.
- Receipt numbers use the UTC date, so a delivery between 00:00 and 03:00 East Africa Time shows the previous day in its number. Screens show local time.
- Stored quantities come back from record endpoints as strings, such as "20.25". The client converts them for display.
- The ADMIN role can log in but has no screens in this version.
- Test coverage is partial (see Tests). One accepted lint warning remains in the client (React fast-refresh).
- `npm audit` reported 27 findings in the API at the time of writing, mostly in development dependencies. I did not run `npm audit fix --force`.
- The Render free instance sleeps, and Neon scales to zero. See DEPLOYMENT.md for the auto-deploy note.

## Roadmap (version 2)

Offline use with sync and idempotent uploads, M-Pesa, SMS or USSD for feature phones, warehouse-receipt and registry integration, storage locations and stock lots, buyer offers, Kiswahili, refresh tokens, and admin screens.

## More documentation

- [DEPLOYMENT.md](DEPLOYMENT.md): how it was deployed, and the problems met.
- [CONTRIBUTIONS.md](CONTRIBUTIONS.md): who built what, and how AI was used.

## AI use

I worked alone and used Claude as a coding assistant, as the course allows. See [CONTRIBUTIONS.md](CONTRIBUTIONS.md) for the honest breakdown.
