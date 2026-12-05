# Deployment

Hifadhi is deployed as three free-tier services: a PostgreSQL database on Neon, the NestJS API on Render (Web Service) and the React client on Render (Static Site).

| Part     | Host                                        | URL                                   |
| -------- | ------------------------------------------- | ------------------------------------- |
| Client   | Render Static Site `hifadhi`                | https://hifadhi-zpde.onrender.com     |
| API      | Render Web Service `hifadhi-api`            | https://hifadhi-api-k5ya.onrender.com |
| Database | Neon project `hifadhi`, branch `production` | not public                            |

The live API was last deployed from commit 45456e2. Later commits changed only documentation.

## 1. Database (Neon)

1. Created a Neon project `hifadhi` (AWS Europe Central 1, free plan, scale-to-zero).
2. Used the **pooled** connection string with `?sslmode=require`. The `channel_binding` parameter was removed, because it caused connection problems with Prisma.
3. Applied the migrations with `npx prisma migrate deploy` from `api/`, with `DATABASE_URL` exported in a single terminal tab only (never saved in `api/.env`).
4. Ran the idempotent seed once against Neon. It creates 6 crops, one cooperative, one admin, one officer and three farmers.

`prisma migrate dev` is used **only locally**. Production only ever receives `prisma migrate deploy`, which applies existing migrations without prompting or resetting data.

## 2. API (Render Web Service)

| Setting             | Value                                                 |
| ------------------- | ----------------------------------------------------- |
| Repository / branch | `Wycliffe-M/hifadhi`, `main`                          |
| Root Directory      | `api`                                                 |
| Build Command       | `npm install && npx prisma generate && npm run build` |
| Start Command       | `npx prisma migrate deploy && node dist/main.js`      |
| Instance            | Free, Frankfurt                                       |

Environment variables (values are set in the Render dashboard and are never committed):

| Key            | Purpose                                                                  |
| -------------- | ------------------------------------------------------------------------ |
| `DATABASE_URL` | Neon pooled connection string                                            |
| `JWT_SECRET`   | Signs login tokens (different from the local value)                      |
| `CORS_ORIGIN`  | Exact client URL, `https://hifadhi-zpde.onrender.com`, no trailing slash |
| `NODE_VERSION` | `24`                                                                     |

## 3. Client (Render Static Site)

| Setting             | Value                                                       |
| ------------------- | ----------------------------------------------------------- |
| Repository / branch | `Wycliffe-M/hifadhi`, `main`                                |
| Root Directory      | `client`                                                    |
| Build Command       | `npm install && npm run build`                              |
| Publish Directory   | `dist` (resolves to `client/dist`)                          |
| `VITE_API_URL`      | `https://hifadhi-api-k5ya.onrender.com` (no trailing slash) |
| `NODE_VERSION`      | `24`                                                        |

Redirects/Rewrites rule: source `/*`, destination `/index.html`, action **Rewrite**. Without it, refreshing a deep link such as `/stock` returns a 404, because the host looks for a file at that path instead of letting React Router handle it.

## 4. Order of deployment

1. Database and migrations.
2. API (with `CORS_ORIGIN` temporarily set to `http://localhost:5173`).
3. Client (needs the API URL at build time).
4. Set `CORS_ORIGIN` on the API to the real client URL and let it redeploy.
5. Log in on the live client to confirm the whole chain works.

## 5. Issues met and how they were resolved

| Issue                                                         | Cause                                                           | Fix                                                                                                   |
| ------------------------------------------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Database connection trouble with the Neon string              | `channel_binding` parameter in the copied URL                   | Removed it; kept `sslmode=require` and the pooled host                                                |
| Deployed API must not crash on start                          | The Prisma Client is generated code and is not committed        | `npx prisma generate` in the build command                                                            |
| Risk of data loss in production                               | `migrate dev` can reset a database                              | Start command uses `migrate deploy` only                                                              |
| Browser blocked client requests (CORS)                        | API only allowed `http://localhost:5173`                        | Set `CORS_ORIGIN` to the exact client URL; the API redeployed                                         |
| Deep links and refresh returned 404                           | Static host looked for a physical file                          | Rewrite rule `/*` to `/index.html`                                                                    |
| API URL missing in the built client                           | Vite bakes `VITE_API_URL` in at build time                      | Set it on Render before the build; changing it needs a redeploy                                       |
| Node version mismatch                                         | Render default may be older than the toolchain needs            | `NODE_VERSION=24` on both services                                                                    |
| Static site could not list the repo                           | Render's GitHub app could initially see only another repository | Connected the public repository by URL; also added the repo in GitHub, Settings, Applications, Render |
| `prisma: command not found` (if it ever appears in the build) | Prisma CLI in `devDependencies`                                 | Move `prisma` to `dependencies` in `api/package.json`                                                 |

## 6. Known deployment limitations

- **Auto-deploy of the API did not trigger** when PR #14 was merged, even though Auto-Deploy is set to On Commit. The API was deployed with Manual Deploy, "Deploy latest commit". The cause was not investigated. The client's static site also has Auto-Deploy set to On Commit, but a client-code merge has not been observed to trigger it either.
- **Cold starts.** The free API instance sleeps after inactivity, so the first request can take about 50 seconds. Neon also scales to zero. The login page warns about this.
- **Demo accounts** with a shared demo PIN exist on the public deployment.
- Prisma is pinned to 6.19.3 on purpose; do not upgrade it as part of deployment.
