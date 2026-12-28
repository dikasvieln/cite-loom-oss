# RealWorld API

All runtime database reads and writes use Drizzle ORM through the shared schema in
`src/lib/shared/schema.ts`. The startup migration remains transactional PostgreSQL DDL to
preserve the existing schema, legacy profile/role conversion, and seeded roles. It also
creates `product_favorite`, which references the same RealWorld user identity used to validate
product API bearer tokens.

Configure `DATABASE_URL` and a `JWT_SECRET` of at least 32 bytes. RealWorld issues HS256 tokens
that are also accepted by the Products API when both services use the same secret. Configure
`REDIS_URL` for the opaque 30-day refresh sessions: registration and login issue refresh tokens,
`POST /users/refresh` atomically rotates them, and `POST /users/logout` revokes them. Only a
SHA-256 digest of each refresh token is stored in Redis.
