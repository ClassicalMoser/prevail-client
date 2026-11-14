# Current state — 2026-11-11

What is open in `prevail-client` after a cleanup pass against the standards prevail-rules keeps. It lists what is known to be open, not everything that could be found. The work itself is in version control, one kind of change per commit.

The gate: `pnpm validate` clean and `pnpm test` passing. Both hold.

## The standards now written down

- [`DESIGN.md`](./DESIGN.md) gains **Faults and absence** (find/get, do not catch to ask a question, a question that should not be asked throws, no belt and braces, catch only at a boundary) and **Who reads and who writes** (one owner per signal, named writers, pass the accessor, pure first, rules values plain).
- [`STYLE.md`](./STYLE.md) gains prevail-rules' commentary practice, adapted: a comment says what a step is for in the game or for the player.
- [`AUDIT_PROCESS.md`](./AUDIT_PROCESS.md) is the rules package's audit workflow, adapted for the client: marks, what a pass may change, commit order.

`src/AUDIT.md` predates these. Its boxes record the earlier conventions walk, not these rules.

## What changed in the code

- **Faults are loud.** Every `try { get…() } catch { return nothing }` in application is gone. Each now asks with the rules package's `find*` (`findMeleeResolutionState`, `findOwnedPlayerCardState`, `findPositionOfUnit`) or lets a real fault throw (`legalOptionsForSeat`, `legalDestinationsForUnit`, off-board coordinates). A route that throws shows `RouteError` instead of a blank page.
- **The seat's state has owners.** The choice in flight (`createSeatSubmission`) and a table's socket view (`createTableStream`) each own their signals and expose named transitions. Raw setters are no longer handed between modules. The seat and the bot-vs-bot watch share the socket view, and they fold events in one place (`foldStreamEvent`).
- **Accessors are passed, not wrapped.** `readGameState: () => core.game.state()` is now `gameState: core.game.state`.
- **`@application` exports what other layers use.** 79 of its 197 exports were used only inside application.
- `format` checks and `format:fix` rewrites; they were swapped.

Reactivity is unchanged: the same signals, memos and effects. Behaviour is unchanged, except where a fault that was hidden now surfaces, and a new bot-vs-bot game resets its status to connecting.

## The layers

The tree now follows the hexagonal rule in [`LAYERS.md`](./LAYERS.md), and lint enforces it:

- **Domain** holds the client's pure logic in ten inner layers ([`src/domain/README.md`](./src/domain/README.md)). It imports only the rules package; Solid and TanStack are forbidden there. 167 modules moved here from application.
- **Application** keeps state and use cases: hooks, stores, sessions, seat actions, view memos, the presenters that build `@ports/play` values, and queries. It reaches the outside only through ports.
- **Infrastructure** now includes the local engine's in-memory storage (`engineStorage`), which application used to build itself. Composition builds it and hands it to `CoreProvider`.
- **Interface** may import application and port types only, with no exceptions. The authoring forms read labelled choices (`traitChoices`, `statModifierChoices`, …) from domain's `@authoring` through application, instead of rules-package lists shown as raw keys.
- **Infrastructure** may import ports only.

## Test doubles

Every port has a double in `src/testing` (`@testing`), importable by specs only. The seat and bot-vs-bot socket sessions are covered against the socket fakes. The hooks that wire those sessions into signals (`useSeatPlaySession`, `useBotVsBotTable`), the query hooks, and the authoring editors are not yet; they need a Solid root in the spec as well as the doubles.

## Look and feel

The visual standard is written down in [`MATERIALS.md`](./MATERIALS.md): every surface a material, a permanence order, the rule of tincture for letters, one light from the upper left, edges as shade, and metal plates ranked gold, silver, bronze, with iron for what destroys. The textures are baked tiers from `svglab/`. The whole site follows it: plaster walls, oak tables, pale hide records, dyed folios with fore-edge tabs, a madder banner, metal plates, cloth seat mats.

Open:

- **The army budget can't tell a shortfall from an excess.** `projectArmyBudget` reports met or not, so an unmet count shows in full ink but never red. An excess, which is a real breach, should be red. That needs the budget to report short or over.
- **Centering.** The pile labels are fixed. Other centring problems were reported and not yet located.
- **Typography.** Pagella small caps carry the small lettering. A flared or handmade sans may serve better; trying one means fetching a face.
- **Selection rings on card thumbs** (`published-card-thumb`, `face-down-card-thumb`) are strokes that carry state. They stay until selection has a material form.
- **The card backs' bronze edge** (`CardBackPile`, `useCardFlights`) is a stroke by design: a gilt edge on the printed back.
- **The card face** (the image from `cardSvgUrl`) is its own design object, with flat pills and its own palette. It has not been brought into the standard.
- **The home hero hand-rolls its plates** (`ctaPlay`, `ctaBrowse` in `HomeHero.tsx`) instead of using `Button` with `gold` and `bronze`.
- **The play bars spell their dyed hide by hand** in three files (`PlayHeader`, `PlayActionBar`, `BotVsBotHeader`), identically. A named bar surface would hold it once, as `Card` does.
- **`public/textures/`** still holds the old SVGs. Nothing uses them, but they are the only tracked copy of the texture sources; `svglab/` is ignored.
- **Tauri slowness.** The live filters were the likely cause. Per `svglab/BAKED.md`, confirm by repeating the slow interaction in the Tauri build.

## Open: marks in the code

Eight `TODO(…)` marks, each where the question sits. `grep -rn "TODO(" src` lists them.

1. **A failed fold on a socket.** Both sessions catch a fold that throws and ask for a snapshot. On a seat that covers events a seat's view cannot fold, but it also hides a real fault (`seatStreamSession`). On a bot-vs-bot watch, which holds the authoritative state, a failed fold is always a fault (`botVsBotSession`, marked `wrong`).
2. **A failed connect** keeps its reason in the console; the page says "not available". Both sessions.
3. **Store values reaching the rules.** Each call clones on its own (`cloneDraft`, `plainGameState`) because Solid store proxies break rules equality. DESIGN asks for one unwrap where state leaves the store. `cloneDraft` also lives in `authoring` and is used by play.
4. **The seat's game mode** is a stand-in `'mini'`. It is half of the key `GameStateStore` files the seat under, and nothing reads it back. This is part of a larger question: the seat's server state lives in the store built for the local engine (`TEMP_STUB_GAME_ID` in `bootstrap.ts`).
5. **The issue-commands phase** has no `find` reader in the rules package, so `remainingCommandsBySide` reads the phase slot itself.
6. **The editor session map** holds every card kind, so reading a draft back asserts its type.

## Open: not yet walked

These were seen but not worked, and are where the next pass should look.

- **Silent guards in `seatPlayActions`.** `if (options === undefined) return;` sits in most handlers. On the board and the hand that is a fair absence (a click when it is not the seat's turn). On a rail control that only shows during a choice it is a soft second guard. Each one needs deciding.
- **A stream fault on a bot-vs-bot watch** shows only before the first snapshot (`useBotVsBotTable`'s placeholder). Every unreadable frame is now a fault rather than a dropped message, so a fault mid-game on a watch reaches the table and is not shown. The seat page shows its faults.
- **Type assertions in the interface**, mostly `event.currentTarget.value as X` in the authoring forms (the labelled choices now give each form a list to read the value back against) and `props as XProps` around Kobalte. The form ones would become parses. `fetchRouteResponse` asserts its media payloads.
- **Large modules.** `browseCommandCards.ts` (428 lines), `army-card-browser.tsx` (379), `fetchRouteResponse.ts` (373), `useArmyEditor.ts` (372), `useSeatPlaySession.ts`, `useBotVsBotTable.ts`.
- **Application barrels re-export domain names for interface.** `application/index.ts`, `play/index.ts`, `gameState/index.ts` and `authoring/index.ts` pass pure functions through to interface (labels, accessible names). Interface may only import application, so this is the route; whether interface should receive the finished strings from application hooks instead is open.
- **The domain barrels** were generated from what other layers import. Each is a layer's public surface now, and wants a read for what belongs in it.
- **The three authoring editors** (`useArmyEditor`, `useCommandCardEditor`, `useUnitCardEditor`) each hold their own signals in their own way.
- **Filename case** is mixed: kebab-case under `interface/components`, PascalCase pages, camelCase elsewhere. STYLE names PascalCase components and camelCase modules; the lint rule is off.
- **Specs.** `interface` has one spec for 136 modules, `application/queries` none, `infrastructure` two. TESTING asks for the pure function to be pulled out and tested, so a spec here usually starts as an extraction.
