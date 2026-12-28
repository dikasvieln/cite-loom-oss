# Shop data

This package contains the Angular data services and RealWorld-backed auth facade. Call
`provideShopAuth()` in the shop application's environment providers in place of its regular
`provideHttpClient()` provider to enable the bearer-token interceptor. `AuthFacade` exposes
the provider-neutral `AuthSession` and `AuthenticatedPrincipal` from
`@org/shared/auth-contracts`; HTTP, token storage, interceptors, and signal state remain inside
this Angular package.

The auth adapter logs in and registers through the RealWorld API and maps its `{ user }`
response to the shared contract. `AuthFacade.refresh()` rotates the refresh token and updates
stored access/refresh tokens; `logout()` revokes the stored refresh session. The adapter can
also load the current user without replacing the stored refresh token.
`ProductsService.setProductFavorite()` uses the authenticated product favorite endpoint.

Run focused checks with `npm exec nx -- lint data`, `npm exec nx -- typecheck data`, and
`npm exec nx -- test data`.
