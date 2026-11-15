# Auth

Signing in and out with Auth0, and the bearer token the server calls need.

Implements `AuthPort` (`@ports`). `createAuth0Port` builds the one port the app uses, once, at composition. It is async: it creates the Auth0 client, finishes a redirect callback if the URL is one, and reads the signed-in state before it returns. The state it keeps is a plain object and a set of listeners. It has no Solid in it. `useAuth` in application turns that into signals.

## Where to look

- `createAuth0Port` — the port: `getState`, `subscribe`, `getAccessToken`, `login`, `logout`
- `auth0Config` — domain, client id, audience, redirect URI, and scope, read from `VITE_AUTH0_*`
- `isTerminalAuthError` — whether an Auth0 error means the session is dead (`login_required`, `invalid_grant`, and the others) or only the network failed

## Where faults become values

- A missing domain or client id throws when the port is built.
- A token request that fails is retried once with the cache off. If it fails again the answer is `undefined`. If the error is terminal, the state turns to signed out.
- Parallel `getAccessToken` calls share one request. A call with `refresh: true` does not join it.
- The HTTP layer turns an `undefined` token into a 401 `RouteResponseError`, so a call never goes out without a bearer.

## What stays out

- Game logic and Solid.
- Deciding who may do what. The port returns a token; the server checks it.

## As it is now

- `getAccessToken` ignores the permissions it is given.
- `authUser.roles` is always `[]`.
- A failed state refresh and a failed token request are logged with `console.error`. The caller of `getAccessToken` sees only `undefined`, whatever the cause.
