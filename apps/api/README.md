# API

The Express app keeps startup, shared middleware, and route modules separate:

- `src/main.ts` starts the HTTP server and loads `.env.local` first, then `.env`.
- `src/app.ts` configures Express and mounts the API router.
- `src/api/products.routes.ts` contains the existing products API.
- `packages/api/realworld/src/lib/` groups Conduit code by feature: `users/`,
  `articles/`, `comments/`, `profiles/`, and `tags/`. Shared authentication,
  database, and HTTP helpers live in its `shared/` folder. The app mounts this
  package through `@org/api/realworld`.

## Authentication and roles

The API implements these RealWorld-style endpoints:

- `POST /api/users` registers a user.
- `GET /api/users?limit=20&offset=0` returns public user profiles without email
  addresses or roles.
- `POST /api/users/login` returns a JWT.
- `GET /api/user` returns the authenticated user.
- `GET /api/profiles/:username` returns a public profile.
- `POST` and `DELETE /api/profiles/:username/follow` manage profile follows.
- `PUT /api/user` updates account fields in `"user"` and `bio`/`image` in
  `"profile"`.
- `PUT /api/admin/users/:id/role` lets an administrator set a user's role to
  `user` or `admin`.
- `GET /api/articles` supports tag, author, favorited, limit, and offset
  filters; `GET /api/articles/feed` lists followed authors' articles.
- `POST /api/articles`, `GET`/`PUT`/`DELETE /api/articles/:slug`, and
  `POST`/`DELETE /api/articles/:slug/favorite` manage articles and favorites.
- `GET`/`POST /api/articles/:slug/comments` and
  `DELETE /api/articles/:slug/comments/:id` manage article comments.
- `GET /api/tags` lists available tags.

Registration is public: visitors do not need a JWT or an existing account to
register. Send JWTs in `Authorization: Bearer <token>`. New users always receive
the `user` role (the registered/member role). The `"user"` table contains login
and account fields, `"profile"` contains `bio` and `image`, and `"role"` contains
the `user` and `admin` role definitions. The account's `role_id` references
`"role".id`.

### Register and validate an account

Registration is public; do not send an `Authorization` header. Start the API,
then post a JSON body in the RealWorld envelope:

```sh
curl -i -X POST http://localhost:3333/api/users \
  -H 'Content-Type: application/json' \
  -d '{"user":{"username":"alice","email":"alice@example.com","password":"ValidPassword123"}}'
```

A valid new account returns HTTP `201` with a JWT and `role: "user"`. The API
requires a 1-50 character username, valid email, and password of 8-72 UTF-8
bytes. Invalid input or a duplicate username/email returns HTTP `422`.

You can verify login using the same credentials:

```sh
curl -i -X POST http://localhost:3333/api/users/login \
  -H 'Content-Type: application/json' \
  -d '{"user":{"email":"alice@example.com","password":"ValidPassword123"}}'
```

To inspect how account, profile, and role data join:

```sql
SELECT account.id, account.username, account.email, roles.name AS role,
       profile.bio, profile.image
FROM "user" AS account
JOIN "role" AS roles ON roles.id = account.role_id
LEFT JOIN "profile" AS profile ON profile.user_id = account.id;
```

To bootstrap the first administrator, register an account, then run:

```sql
UPDATE "user" AS account
SET role_id = roles.id
FROM "role" AS roles
WHERE roles.name = 'admin' AND account.email = 'admin@example.com';
```

Administrators cannot change their own role through the API.

## Local API, PostgreSQL, and Redis

Use the root `.env.local` for local settings. It is git-ignored; replace its
`JWT_SECRET` with a fresh value from `openssl rand -hex 32` before use. Start
all services in Docker:

```sh
docker compose --env-file .env.local up -d db redis api
```

This builds and starts the API container on port `3333`, PostgreSQL on `5432`,
and Redis on `6379`. The Compose API requires `JWT_SECRET` in `.env.local`.
Do not also run `api:serve` on the host while the API container is using port
`3333`.

For host-based API development, start only the dependencies and run the API
with Nx instead:

```sh
docker compose --env-file .env.local up -d db redis
npm exec nx run api:serve
```

In this mode, configure the host API's `DATABASE_URL` to connect to
`localhost:5432` and `REDIS_URL` to `redis://localhost:6379`.

The API creates or upgrades the account, profile, role, article, tag, comment,
favorite, and follow tables during startup, before it begins listening.
PostgreSQL treats some table names as special identifiers, so SQL references
quote them.

### Register and promote an administrator

Create application users through `POST /api/users` so passwords are hashed
before storage. After registering the account to promote, run:

```sh
docker compose --env-file .env.local exec db \
  psql -U realworld -d realworld
```

At the `psql` prompt, promote the registered account and verify its role:

```sql
UPDATE "user" AS account
SET role_id = roles.id
FROM "role" AS roles
WHERE roles.name = 'admin' AND account.email = 'admin@example.com';
SELECT account.id, account.username, account.email, roles.name AS role
FROM "user" AS account
JOIN "role" AS roles ON roles.id = account.role_id
WHERE account.email = 'admin@example.com';
\q
```

You can also list accounts with
`docker compose --env-file .env.local exec db psql -U realworld -d realworld -c 'SELECT id, username, email, role_id FROM "user";'`.
Do not insert users with plaintext passwords directly into PostgreSQL.

To inspect tables and columns:

```sh
docker compose --env-file .env.local exec db psql -U realworld -d realworld -c '\dt'
docker compose --env-file .env.local exec db psql -U realworld -d realworld -c '\d "user"'
docker compose --env-file .env.local exec db psql -U realworld -d realworld -c '\d "profile"'
docker compose --env-file .env.local exec db psql -U realworld -d realworld -c '\d "role"'
```

## AWS RDS

Set `DATABASE_URL` in the deployment environment (or `.env.local` when running
locally) to the RDS connection string. For example:

```env
DATABASE_URL=postgresql://USER:PASSWORD@RDS_HOST:5432/DATABASE?sslmode=verify-full&sslrootcert=/path/to/global-bundle.pem
JWT_SECRET=<a-random-secret-of-at-least-32-bytes>
```

Do not commit real credentials. The application uses the same `DATABASE_URL`
for local PostgreSQL and RDS; no code changes are needed when switching.
