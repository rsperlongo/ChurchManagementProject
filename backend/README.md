<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Finance module

The finance API is available under `/api/v1/finance` and requires an authenticated
`ADMIN` user. It provides CRUD operations for accounts, categories, cost centers,
transactions, and budgets. Catalog and transaction deletion is non-destructive:
catalog records are deactivated and transactions are cancelled. Reconciled
transactions cannot be edited or cancelled.

Budget periods use start/end dates, require a cost center, and may optionally
target an expense category. The API returns each active budget's realized amount
from completed expenses in that period.

Apply the budget-table migration after the initial schema:

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f ../migrations/004_create_finance_budgets.sql
```

## Authentication and API usage

The API uses JWT bearer authentication. New accounts are created only after an
ADMIN invites a person by email. Invitations are restricted to people with an
active, current appointment as senior/assistant pastor, elder, or deacon. The
invited person creates an ADMIN account using a unique username and password;
the invitation is single-use and expires after 48 hours. Visitors,
congregants, and non-communing members cannot access the system.

Production has no seeded administrator or credential bypass. Its first
administrator must be provisioned through a controlled, one-time operation
and linked to an eligible person with a current leadership appointment. No
public account registration endpoint is available.

After importing the initial real person and eligible leadership record, run
`npm run build && npm run bootstrap:admin` from `backend/` in a trusted
environment. The command prompts for identity and a hidden password, verifies
the current leadership appointment, and refuses to run if an active
administrator already exists. Existing databases may still contain the
historical seed account; deactivate it before bootstrapping a linked
administrator. Resetting that account's password alone does not make it
eligible.

For local development/testing only, the unlinked `admin` account can be
enabled explicitly with `ALLOW_TEST_ADMIN=true`. In `backend/`, run
`npm run build && npm run seed:test-admin` and enter the test password through
the hidden terminal prompt. The command resets or creates `admin@church.com`,
clears existing refresh tokens, and refuses to run unless
`NODE_ENV=development` or `test` and `ALLOW_TEST_ADMIN=true`. Production
startup rejects this flag, and production auth does not allow this account.

## Production configuration

Use `.env.production.example` only as a variable-name reference. Supply the
values through the hosting platform's secret store; do not copy secrets into
the repository or a production `.env` file. Production startup requires
`DB_HOST`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`, both JWT secrets,
`DB_SSL=true`, `CORS_ORIGIN`, and `REDIS_URL` when the cache is enabled.
Use independently generated JWT secrets of at least 32 characters.
PostgreSQL certificate verification is enabled; mount a provider CA bundle
and set `DB_SSL_CA_PATH` when the provider requires one.
`DB_SYNCHRONIZE=true` is rejected in production, and Swagger is disabled unless
explicitly enabled.

The backend image runs as a non-root user. The frontend image serves the SPA
on port 8080 and proxies `/api/` to `API_UPSTREAM` (defaults to
`http://backend:8080`). For a different platform, configure that runtime
upstream and the frontend build's public `VITE_API_URL` accordingly.

GitHub Actions validates migrations against a new PostgreSQL database and
publishes `ghcr.io/rsperlongo/church-management-backend` and
`ghcr.io/rsperlongo/church-management-frontend` after successful CI on the
default branch. These are the current interim registry images; the selected
AWS ECS target will use ECR after the AWS deployment workflow is configured.
Migration `002` contains development/demo data and is not applied by the
production migration check.

Authenticated leaders may view people records. Creating, updating, and
soft-deleting people are restricted to `ADMIN`; deletion marks a record as
inactive to preserve its history.

Event listing, creation, updates, participant management, and cancellation
require `ADMIN`. `DELETE /api/v1/events/:id` cancels the event by setting its
status to `CANCELLED`, preserving the event and participant history.

The ADMIN access screen lists current eligible leaders through
`GET /api/v1/auth/invitations/leaders`.
`PATCH /api/v1/auth/invitations/:personId/access` enables or revokes an account:
enabling a leader without an account sends an invitation; disabling cancels
pending invitations or marks an existing account inactive and clears its
refresh token. Account status is checked on every authenticated request, so
revocation invalidates existing access tokens as well.

1. An ADMIN sends an invitation with
   `POST /api/v1/auth/invitations` and a leader's `personId`.
2. The recipient follows the emailed link and submits their username and
   password to `POST /api/v1/auth/invitations/accept`.
3. The new user logs in with `POST /api/v1/auth/login`.
4. Send the returned access token in `Authorization: Bearer <accessToken>`.
5. Use `POST /api/v1/auth/refresh` with the returned `userId` and
   `refreshToken` to rotate the token pair.
6. Call `POST /api/v1/auth/logout` with the access token to invalidate the
   stored refresh token.

Example:

```bash
curl -X POST http://localhost:8080/api/v1/auth/invitations \
  -H 'Authorization: Bearer <adminAccessToken>' \
  -H 'Content-Type: application/json' \
  -d '{"personId":"<eligible-leader-person-id>"}'

curl -X POST http://localhost:8080/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"<username>","password":"<password>"}'

curl http://localhost:8080/api/v1/core/persons \
  -H 'Authorization: Bearer <accessToken>'

curl -X POST http://localhost:8080/api/v1/auth/refresh \
  -H 'Content-Type: application/json' \
  -d '{"userId":"<userId>","refreshToken":"<refreshToken>"}'

curl -X POST http://localhost:8080/api/v1/auth/logout \
  -H 'Authorization: Bearer <accessToken>'
```

Apply the invitations migration after the existing migrations:

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f ../migrations/006_create_user_invitations.sql
```

For local development, `docker compose up -d mailpit` starts a local SMTP
sink. The backend template points to `localhost:1025` without authentication;
view captured invitations at http://localhost:8025. These messages are not
delivered to recipients. Set `MAIL_ENABLED=true` and `FRONTEND_URL` to the
frontend origin.

Production invitations require `MAIL_ENABLED=true` and SMTP credentials
(`MAIL_HOST`, `MAIL_PORT`, `MAIL_SECURE`, `MAIL_USER`, `MAIL_PASSWORD`,
`MAIL_FROM`) from the hosting platform's secret store. Keep
`MAIL_AUTH_REQUIRED=true`; configure `FRONTEND_URL` as the deployed frontend
origin. Never commit SMTP credentials.

Never put production credentials or tokens in source control or logs. Configure
distinct `JWT_SECRET` and `JWT_REFRESH_SECRET` values through the backend
environment; the application fails to start if a required signing key is absent.

## Errors, logs, caching and metrics

HTTP errors use a consistent JSON shape:

```json
{
  "statusCode": 400,
  "timestamp": "2026-12-14T12:00:00.000Z",
  "path": "/api/v1/example",
  "message": "Invalid request",
  "error": "Bad Request"
}
```

Unexpected server errors return a generic message; the underlying exception is
written to the server log. Successful requests are logged as structured JSON
with method, route template, response status and duration. Query strings and
authorization headers are not logged.

Redis caches the membership statistics response. Configure Redis
using `REDIS_URL` or `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`, and
`REDIS_DB`; `CACHE_TTL` sets the cache lifetime in seconds and
`CACHE_ENABLED=false` disables caching. A Redis outage is logged and the API
continues by querying PostgreSQL directly.

Prometheus metrics are exposed at `http://localhost:8080/metrics`, outside the
versioned API prefix. The endpoint includes Node.js process metrics and API
request totals/latency. Prometheus scrapes it using the `church-api` job in
`../docker/prometheus/prometheus.yml`.

## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
