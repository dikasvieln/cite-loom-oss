# Products API

The API exposes the in-memory product catalog and authenticated product favorites at
`POST /api/products/:id/favorite`, `DELETE /api/products/:id/favorite`, and
`GET /api/products/favorites`. Favorite records are persisted in the RealWorld PostgreSQL
database and keyed by the authenticated RealWorld user ID. The API validates the same
`JWT_SECRET` and HS256 bearer tokens used by RealWorld; clients must not send a user ID in
favorite requests.

Set `DATABASE_URL` and `JWT_SECRET` for the API. Set `REDIS_URL` to enable the BullMQ
`product-api-events` queue; favorite changes are published as `product-favorite-changed`
events. RealWorld refresh-session handling also requires `REDIS_URL`.

Run focused checks with `npm exec nx -- lint products`, `npm exec nx -- typecheck products`,
and `npm exec nx -- test products`.
