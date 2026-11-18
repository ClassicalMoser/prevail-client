# Server

Everything that talks to the Prevail server: HTTP for armies, cards, and games, and the two WebSockets for a seat and for a bot-vs-bot watch.

Implements `ServerPorts` (`@ports`): `armies`, `games`, `commandCards`, `unitCards`, `gameSeat`, `gameBotVsBot`. `createServerPorts` builds all six once, from a token getter. The URLs come from `VITE_SERVER_URL` and `VITE_WS_URL`.

The stack, outside in: adapters, resources, callers, `RouteFetch`. Each layer has one job. The routes and their schemas are from `@classicalmoser/prevail-contracts`.

## Where to look

- `createServerPorts` — builds every port
- `adapters/` — one per port; strips the envelope and hands back plain values. Has its own README.
- `resources/` — one function per contract route: `createArmyResources`, `createCardResources` (over `unitCardRoutes` or `commandCardRoutes`), `createGameResources`
- `callers/` — one per HTTP verb: `createCallers` builds the URL from a route and its arguments
- `http/` — `createRouteFetch` (the only `fetch`, the bearer header, the 401 retry, response validation), `buildRequestUrl`, `unwrapRouteResponsePromise` and its two siblings

## Where faults become values

- A non-2xx response becomes an `ErrorResponse` with the server's message, then `unwrapRouteResponsePromise` throws it as a `RouteResponseError`.
- A 2xx body that fails the route's schema is logged by `logSchemaParseFailure` and the parse error is thrown.
- A missing token throws a 401 `RouteResponseError` before the request leaves.
- A socket frame that cannot be read becomes a `streamFault` message with its reason. It is never dropped. See `adapters/`.

## What stays out

- Game logic. The server decides; this layer carries.
- Signals, queries, and caching. Application owns those.
- Auth0. It receives a token getter and knows nothing else about sign-in.

## As it is now

- `logSchemaParseFailure` has card-specific debug fields (`modifiers`) in a general logger.
- `parseErrorMessage` throws a plain `Error` when an error body has no message. A body that is not JSON throws from `response.json()`.
