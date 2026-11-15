# Routes

Which address shows which page, and the frame around them.

`router` is made once here and handed to `AppShell`. `routeTree` is the tree. Reads from application: `useAuth`, in `AdminLayout`.

## Where to look

- `routeTree` — every route, and its parent
- `router` — `createRouter` with `RouteError` as the default error view
- `RootLayout` — the frame: a stone-textured, full-height scroller with the nav on top. It hides the nav on a seat or a bot-vs-bot watch so the table fills the window.
- `AdminLayout` — a gate. Shows "checking sign-in", a sign-in prompt, or the page, by `useAuth`.
- `RouteError` — what a page shows when something under it threw: the fault's own message and a Retry

Public: `/` and `/cards`. Signed-in: armies, card editors, `/play`, a seat at `/play/$gameId/$side`, and a watch at `/play/bot-vs-bot/$gameId`. `/command-cards` and `/unit-cards` redirect to `/cards`.

## What stays out

- Page content. The pages are in `../pages`.
- Fetching. A route has no loader here; pages call hooks.

## As it is now

- The seat route's `$side` is a free string; `PlayPage` reads it with `parseSide`, not the route.
