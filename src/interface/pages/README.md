# Pages

One folder per route. A page is the smart edge of the interface: it calls the application hooks, reads their accessors, and hands plain values down to `../components` and `../board`.

Hooks read here: `useAuth`, `useCore`, the card and army queries, the three editor hooks (`useCommandCardEditor`, `useUnitCardEditor`, `useArmyEditor`), `useSeatPlaySession`, and `useBotVsBotTable`. Routes are wired in `../routes`.

## Where to look

- `HomePage`, `home/` — the front page. Its tutorial starts the local engine with `core.startNewGame('tutorial')` and draws `core.game` on a board.
- `cards/` — `CardBrowserPage` lists the current published cards by kind, with a filter bar. `CardBrowserAuthoring` adds, for a signed-in author, the unpublished list and the create, certify, and clean-up buttons. `CardBrowserRoute` is the lazy route.
- `command-cards/`, `unit-cards/` — one editor page each. They bind a card editor hook to `CardEditorPage` and the kind's form.
- `armies/` — `ArmiesPage` (armies by mode), `NewArmyPage` (make one, then open it), `ArmyEditorPage` (the builder).
- `play/` — the lobby, a seat, and a bot-vs-bot watch. Has its own README.

## What stays out

- Layout details of widgets. Those are in `../components`.
- Rules. A page reads views application built.
- Router set-up. That is `../routes`.

## As it is now

- `HomePage` and `PlayLobbyPage` handle a failed start with `console.error`; the lobby also shows the mutation's error, the home page shows nothing.
- `ArmiesPage` archives with a mutation and does not show its error.
- `ArmyEditorPage` imports a type by a deep path (`@interface/components/authoring/armies/army-card-actions`).
