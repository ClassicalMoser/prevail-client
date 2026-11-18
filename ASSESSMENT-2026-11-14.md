# Current state — 2026-11-14

What is open in `prevail-client` after a review of the whole tree against its own standards and prevail-rules' bar, and the plan to close it. It replaces `ASSESSMENT-2026-11-11.md`, whose open items are carried here.

The gate at the start: `pnpm validate` clean but for one lint warning (`no-conditional-in-test` in `validateArmyDraft.test.ts`), `pnpm test` 73 files and 288 tests passing.

## What holds

These are sound and the plan keeps them.

- The domain is pure. No `Date`, `Math.random`, `console`, DOM or module state; Solid and TanStack are refused by lint. There are no circular imports.
- Every boundary parses what it receives against `prevail-contracts`. An unreadable socket frame becomes a `streamFault` the player sees.
- Specs use port doubles from `@testing`. There is no `vi.mock`.
- Type assertions are nearly gone: two in domain (`cloneDraft`), five in infrastructure, three in interface (the Kobalte pattern STYLE allows).
- `createSeatSubmission` and `createTableStream` own their signals and expose named transitions. Socket lifetimes are effect-scoped, and a late connect after dispose is closed.
- Interface uses native elements. No `div` has a click handler; every button has a `type`. Board cell names come from domain. Reduced motion is honoured wherever something moves.
- One background stack (`surface`) from registered custom properties, one focus ring, dulled rather than faded disabled metal.

## Findings

Grouped by where they sit. Each carries a short name the plan below refers to.

### Bugs

- **refresh** — `composition/dependencies.ts` wraps `authPort.getAccessToken` in a thunk that drops `{ refresh }`, so a 401 retry rereads the cached token that just failed.
- **lock** — `seatPlayActions/boardActions.ts` calls `unlockDraft` (`submission.release()`) on every cell and facing click, and the board stays live while a choice is pending. A double click on a one-click choice sends it twice; the second shows a false rejection. Setup, rout, support and issue-command actions do the same.
- **stuck** — neither seat nor bot-vs-bot session releases `pending` when the socket closes or errors, and there is no reconnect.
- **cardSwitch** — `useCardEditor`'s parked-draft branch sets only `draft` and `isNewVersion`; the last card's preview, errors and notices stay. `save` and `preview` success handlers write into whatever card is open when they land.
- **refetch** — `useArmyEditor`'s effect treats `owned.isError` the same before and after hydration, so a failed background refetch drops unsaved edits.
- **side** — `PlayPage` connects a white seat when the side parameter is unreadable (`side() ?? 'white'`).
- **rejection** — `parseGameSeatOutbound` turns an unreadable `choiceRejected` frame into a made-up rejection saying "You can retry", against its port's contract that such a frame is a `streamFault`.
- **cacheKey** — `use{Unit,Command}CardByIdQuery` and `useStored*Query` share `keys.detail(id)` with different data shapes. The ById hooks are unused, so it is latent.
- **iconCase** — `interface/modifier.tsx` imports `assets/icons/…`; the directory is `Icons`. It fails on a case-sensitive file system. The module is unused.

### Layers and composition

- **engineCopy** — `infrastructure/engineStorage` re-implements `createInMemory*` from `prevail-rules/application`, and already disagrees with it on a game-type mismatch.
- **bootstrapAdapters** — `application/bootstrap.ts` picks `defaultRandom` and imports `prevail-rules/sampleValues` in production. Composition should supply both.
- **globalDeps** — composition keeps its dependencies in a module global; `index.tsx` discards the value `initializeAppDependencies` returns and `AppShell` reads the global. `queryClient` is a second module singleton.
- **authFaults** — `createAuth0Port` turns an `isAuthenticated`/`getUser` fault into "signed out" with a `console.error`, resolves a non-terminal token fault as `undefined` ("no session"), and drops `loginWithRedirect`'s promise.
- **unwrap** — `cloneDraft` (domain, its comment names TanStack proxies) and `plainGameState` (application) are the same unwrap; `cloneDraft` is called from `@selection`. DESIGN asks for one unwrap where a value leaves the store.
- **logNotHandle** — `gameStateStore`'s engine `onError` only logs; `ingest` logs a game or mode mismatch and adopts it.
- **boundaryGaps** — `@testing` is in application's and interface's `allowImportsFrom`, with "specs only" held by a separate glob that matches `*.test.ts` but not `*.test.tsx` and lifts every import rule for specs. LAYERS and the domain README name an `@domain` alias that does not exist. About ninety imports reach a layer's own internals through its alias, against the domain README.
- **passThrough** — the HTTP stack runs routeFetch → callers → resources → adapters → ports, most of it one line per hop. Unit and command card resources and adapters differ only by name; the put and patch callers only by verb; `parseRouteEnvelope200`/`201` repeat. The two socket adapters share about seventy lines.
- **coreDead** — `Core.handlePlayerChoiceSubmission` has no caller; DESIGN's Events section still describes it, while the seat folds events with the rules package's `applyEvent`.
- **pureInApplication** — `foldStreamEvent`, `cardsAbsentFromCurrent`, `cardEditorLoad`, `findCardListItem`, `textOrEmpty` are pure and sit in application. `hostedGameModeChoices` repeats `gameModeLabel`. `domain/gameState` holds labels `@labels` exists for.

### State

- **selectionWriters** — `setSelection` reaches every `seatPlayActions` module and two sync effects, about twelve writers through a bag; `setSendChoice` reaches `watchSeatStream`. The seat's draft wants an owner with named transitions, as `createSeatSubmission` has.
- **twoContainers** — bot-vs-bot keeps its own `GameState` signal and re-derives board cells, phase label and outcome instead of `createGameStateProjections`. The seat writes the app-wide store, which nothing clears on leaving.
- **useAuth** — builds a signal and subscription per caller, reads at setup and subscribes `onMount`, so a change between the two is missed.
- **pinEffects** — `army-composition-panel` and `army-card-browser` close a stale pin in an effect beside a memo that already hides it (marked `TODO(composition)`).

### Accessibility and semantics

- **live** — play has no live region. Turn and phase, the opponent's move, a rejection, a stream fault and the outcome are not announced.
- **focus** — after an action focus falls to `<body>`: Confirm controls are inside `<Show>` rather than disabled, the choice panel swaps, a chosen facing arrow and a played card unmount.
- **cardText** — a card's text is only in its image; `alt` gives the name.
- **grid** — every board cell is a tab stop; `aria-labelledby` sits on a role-less `div`; the far seat's board is turned by CSS, so its tab order runs backwards. Watch-only boards (tutorial, bot-vs-bot, a finished game) render every cell as a button that does nothing.
- **escape** — Escape does not cancel a staged selection.
- **inPlayKeyboard** — in-play thumbs and an unselectable hand cannot be reached by keyboard.
- **plainLabels** — `aria-label` on plain elements, which is dropped: the initiative mark, the opponent's hand, the in-play row, the piles.
- **hueOnly** — legal, selected and preview cells differ by hue alone.
- **toggleNames** — `MoveUnitChoice` swaps its name with `aria-pressed`.
- **titles** — no `h1` on the table pages or `NewArmyPage`; no title per route.
- **builtStrings** — "R3 · …", "1/2", "Face …", "Rejected: …" are assembled in interface.
- **fieldErrors** — editor fields get no `aria-invalid` or `aria-describedby` (marked `TODO(wrong)`); save and publish errors are not announced.

### Look and feel

- **forcedColors** — in forced colours, board highlights, the combobox's highlighted option (Kobalte uses virtual focus), the selected folio tab, toggles shown by metal, grooves and studs all vanish.
- **metrics** — the centring problems are probably font metrics: Pagella's caps sit about 0.13em high, Ysabeau's lowercase about 0.17em low, on fixed-height lettered pieces (hand badge, initiative coin, `field-label`, select trigger, inputs). Confirm on screen.
- **fieldsetHint** — the hint's negative margin after a floated legend does nothing.
- **plateContrast** — white on bronze and iron can fall below 4.5:1 at the metal-100 grain's light peaks.
- **weights** — the banner wordmark is a synthesised semibold Cinzel; the initiative coin resolves to Pagella Bold.
- **metalRank** — support categories, choice options and Log out are silver; toggles show state by changing metal.
- **offSystem** — `--color-legal`, `--color-selected`, `--color-lit` are raw `rgb()`; the hand glow is cyan; the commanded rim says gold and uses `--color-selected`; the board felt is green earth, which was rejected, and its shadow falls straight down; cell state is inset strokes.
- **flatSurfaces** — the hand badge (translucent ink, paper as an ink), the empty pile, the checked checkbox, the bare Leave game icon.
- **deadFocus** — per-control focus colours lose to the global `!important`.
- **deadStyle** — the dark theme, `--primary`, `--secondary`, `--color-ink-muted`, two animations, the shadcn `* {}` rule, unused button and card sizes; `--font-heading` names Cinzel while the `heading` utility is Pagella.

Carried from 2026-11-11: typography's third face, the home hero's lettering on bare plaster, selection rings on card thumbs, the card backs' bronze edge (by design), the card face image, Tauri slowness.

### Rigor

- **specs** — `domain/selection` has 4 specs for 95 modules; `handleCellClick`, `computeHighlights` and the setup, support, resolve, rout and commit phases have none. Interface has 1 for 145. Overall about 29% of modules, against 58% in rules.
- **commentary** — 45% of top-level functions have no header (rules: 3%). In-body commentary is a few percent. There is no `check:commentary`.
- **dead** — about nine unused components, two unused re-export shims at the interface root (`button.ts`, `card.ts`), every `*QueryOptions`, three unused test doubles, the old eslint and prettier devDependencies.
- **strictness** — `noUncheckedIndexedAccess` gives 9 errors outside tests, some real (`combatContextFromState`, `BoardMoveToken`).
- **silentGuards** — beside the `seatPlayActions` guards carried from 2026-11-11, domain has its own: `selectIssueCommand`, `issueCommandLabels`, `commitRefuseEvent`, `undoIssueCommand`, `undoRanged`, `undoSetup`.
- **staleDocs** — `src/AUDIT.md` cites directories that are gone; TESTING says AUDIT records specs; CONTRIBUTING omits DESIGN's fault and ownership sections; DESIGN's Events section; ARCHITECTURE's status; `ports/README.md` on composition.
- **byKind** — unit and command card queries, mutations, resources and adapters are one module set with the names changed.
- **largeModules** — `browseCommandCards` (453), `army-card-browser` (402), `useArmyEditor` (386), `fetchRouteResponse` (373), `cardListMarks` (366), `recoverCommandCardDraft` (290, no spec).

Carried from 2026-11-11: the eight design marks in the code (`grep -rn "TODO(" src`), the application barrels passing domain names to interface, the domain barrels' surface, filename case.

## The plan

Phases run in order. Within a phase, work follows [`AUDIT_PROCESS.md`](./AUDIT_PROCESS.md): one kind of change per commit, a spec before a fix, the gate green at every commit.

### 0. Documentary rigor

The standards and the commentary come first, so every later change is made against written rules and read in commented code.

1. **Standards.** STYLE's commentary and test sections take what prevail-rules has and the client lacks: the measure defined, a comment on every `return`, the gameplay meaning stated before a file is done, the integration story, plain writing, no placeholder comments, the `describe` title convention. DESIGN says what statelessness and immutability mean in a single-page app. AUDIT_PROCESS takes the scope checks, the duplication section, the audit index and the stuck list.
2. **Measure.** `pnpm check:commentary`, ported from prevail-rules, reports in-body density per boundary. It gates nothing. At the start of the pass: source 3% of 18,815 body lines, specs 1% of 4,357; `ports` 24%, every other boundary 0–7%.
3. **Stale docs.** Fix staleDocs and coreDead's half in DESIGN. `src/AUDIT.md` becomes an index of the human read, by scope, in the rules package's form.
4. **READMEs.** Every boundary and every sub-area of a dozen modules or more has one, in the rules package's form: what it answers, where to look, what stays out.
5. **Commentary pass.** A scout pass over every scope in dependency order: headers, in-body commentary, marks. Commentary and marks only, one commit per scope.

   Done 2026-11-14. Every scope is scouted (`src/AUDIT.md`); none is read. In-body commentary is 21% of 22,992 source body lines (from 3%), every boundary between 17% and 44%; specs stay at 2%, since the pass only retitled and annotated them. The pass left 164 `TODO(wrong)`, 19 `TODO(misleading)` and 222 `TODO(composition)` marks; `grep -rn "TODO(" src` lists them. They are where the findings above stand in the code, and the phases below close them.

### 1. Bugs

Done: refresh, rejection (seat), iconCase, cacheKey, refetch (with `armyDraftLoadStep` pulled out and specced), cardSwitch, side, lock, stuck (seat and bot-vs-bot), and the store's `ingest` now refuses a snapshot of a game it does not follow.

Two came with a choice the author was away for; the defaults taken:

- **lock** — the board takes no clicks while a choice is pending, as the hand and the rail already did, and `unlockDraft` is gone. The lock is released only by the server's answer, Retry, Undo or Reset.
- **stuck** — a closed or failed socket releases the lock (a watch ends its step) and the header shows the status.

The author has since settled the reconnect (2026-11-15): a dropped seat reconnects while the player is signed in, waiting 1 to 30 seconds between tries for about a minute, and asks the new socket for a snapshot. A seat the server refused (close code 1008, now the `refused` status), a signed-out player and a table that never opened are not retried. Since 2026-11-17 a bot-vs-bot watch runs on the same session and reconnects alike.

Done 2026-11-17: **rejection (bot-vs-bot)** — an unreadable `stepRejected` is a stream fault, which the watch's header now shows mid-game; the commander's own space keeps its picked mark while it moves (found by the selection specs); an event a table cannot apply is said as a fault once the snapshot has reloaded the board (both tables).

### 2. Layers and composition

Done: engineCopy (2026-11-15, after the author rebuilt prevail-rules: composition builds `EngineStorage` from the rules package's `createInMemory*` factories, and the client's copy is gone), coreDead, bootstrapAdapters (composition supplies the random source and starter armies through `LocalGameSupplies`), globalDeps (AppShell receives its dependencies; no module global or singleton QueryClient), authFaults (a token fault rejects with its own error; a failed session read is carried as `AuthState.fault`; login and logout return their promises; the unread `permissions` and `roles` are gone), boundaryGaps (specs may import `@testing` and nothing else their layer forbids; `.test.tsx` lints and runs as a spec; Vite aliases come from `boundaries.ts`; selection imports its own layer by relative path), logNotHandle (the `ingest` half).

Open:

- **unwrap** — deferred to the Solid 2 migration, which waits on Kobalte. Solid 2 reworks stores (`unwrap` gives way to `snapshot`, and setters take drafts), so the one place a value leaves the store is better built once, there. Until then the per-call clones stand. The proposal, for that migration: `GameStateStore` exposes one plain snapshot, a memo over `plainGameState(store.gameState)` that reads the whole tree and so recomputes on any change; every rules call (legal options, folds, clicks) reads that, and the per-call `cloneDraft`s in `@selection` and the editor go. Measure the cost of one clone per change against today's several per click.
- **logNotHandle** — the engine subscriber's `onError` still only logs; nothing on the home page could show it.
- **byKind** — done 2026-11-17: unit and command cards are one card catalogue from port to query (`CardCatalog`, one resource set over each kind's typed routes, one adapter, one query set taking `unitCardQueries` or `commandCardQueries`).
- **pureInApplication** — `realignSelection` moved into `@selection` (2026-11-17). The card-list helpers (`cardsAbsentFromCurrent`, `cardEditorLoad`, `findCardListItem`) stay: they read the contracts' listing shape, which belongs at the edge, not in domain. The labels in `@gameState` stay: its own tokens use them, and `@labels` already depends on `@gameState`.
- **passThrough** — the socket adapters share `openTableSocket`; the HTTP stack's one-line hops are not started.
- Some own-layer imports must stay aliased: the boundary plugin demands an alias for a target at a layer's root or one folder below, and no option turns that off.

### 3. State

Done: selectionWriters (`createSeatDraft` owns the draft with `stage`, `undo`, `restart`, `realign`; `bindSeatSelection` is one effect over the pure `realignSelection`; `createSeatSend` owns the socket's send function), useAuth (subscribes at setup, so no change is missed).

Done 2026-11-17, twoContainers in the author's terms ("everything that can be shared should be"): a seat and a bot-vs-bot watch share the game's views (`createGameStateProjections` over any state accessor, which a replay can use too), one board painter and cell view (`paintBoardCells`, `BoardCellView`), one socket session (`tableStreamSession`) over one socket (`openTableSocket`) and one port shape (`TableConnection`), the hand views, the header (`TableHeader`) and the placeholder. Each keeps only what it alone has: a seat its side, choices, marks and refusals; a watch Step and `stepRejected`. Changes a player would see: a dropped watch reconnects and its header names the connection; a refused watch says so; a seat shows Loading or why there is no game in place of an empty table; the home page's board shows commanded and fighting washes. None was seen in a browser.

Open: the watch keeps its own state signal rather than the core store (the views over it are shared); the two effects that open and close a table's socket are alike but carry different state; pinEffects (settling it means lifting the browser's filter state into the editor form, so the form can see which rows are listed); the silent guards (each marked `TODO(wrong)` where it stands). `realignSelection` is pure but sits in application; it belongs in `@selection`.

### 4. Accessibility

Done: live (one polite live region on each table, built from a pure `tableAnnouncement`), focus (Confirm, Done issuing and the like stay mounted and disabled; a new choice or a played card moves focus to a named place), grid (one tab stop, arrow keys follow the seat's view through `boardKeyMove`, watch-only boards have named cells and no dead buttons, the facing picker is a named group that returns focus), escape, titles (an `h1` on each table; every route sets the document title), plainLabels, toggleNames, builtStrings, hueOnly (a corner mark per cell state, and forced-colour outlines).

None of it was seen in a browser or with a screen reader; the table sits behind Auth0.

Visible changes to check: Done issuing now shows disabled rather than hidden; cells carry a small corner mark (circle legal, square selected, diamond preview); since removed, as the wash already tells the states apart.

Done 2026-11-17: cardText — a card face on the table is described in words after its name (hand, cards in play, setup strip), from the marks its list row shows (`commandCardDescription`, `unitCardDescription`), naming restricted unit types from the units in the game.

Open: fieldErrors (each validation message must carry its field, so every editor field can mark itself), the save and action errors and successes announced (waits on the page-level live region in `RootLayout`), the opponent's move in the announcement, focus on route change. Done since: inPlayKeyboard (a mat with a revealed card and every hand card, playable or not, is a keyboard stop), the unit card no longer reachable only by hover: at the table no card opens by hover or focus (the author's call, for room), and hold Alt grows any card where it lies, a space's units side by side (`CardInspectLayer`), Q and E in the facing picker. The hand and setup descriptions now sit on the controls, not on the hidden faces. Not yet seen in a browser; Alt's menu-bar suppression on Windows is untested.

### 5. Look and feel

Done: deadStyle (dark theme, unused tokens, animations, the shadcn rule, unused sizes and components), weights (no synthesised bold; `font-synthesis: none`), forcedColors (tabs, toggles, highlighted options, grooves, studs), fieldsetHint, metrics (`trim-caps` on field labels and the select's value), plateContrast (bronze and iron on the metal-60 tier: white is at least 4.0:1 at the rarest grain peak on bronze, 5.1 on iron), the `record-lifted` utility.

Open, the author's to decide: the board felt (green earth), metal rank for toggles and options, selection rings on thumbs, the card face. Also: offSystem colours on the board, flatSurfaces on the table, the hand-written record in three play files, inputs not yet trimmed.

### 6. Rigor

Done: specs for `@selection` — 59 cases over dispatch, setup, support, commit, rout and retreat, each reaching a real choice through the rules package's scenario fixtures. They found one bug, marked: `applyMoveCommanderHighlights` overwrites the commander's own selected cell as legal.

Done 2026-11-17: specs for choosing the next melee and whether to rally; dead code removed (four unmounted components that repeated live words, the army query options, `gameKeys`, an unused query, two placement helpers, `CardAction`); `typecheck` holds source to `noUncheckedIndexedAccess` through `tsconfig.source.json` (specs keep the main config).

Open: a standing unused-export check (knip relies on the TypeScript JS API, which TypeScript 7 does not ship); `PlayTableStrip` is unmounted but shows what nothing else does (the commands remaining and issued) — mount it or not is the author's; largeModules.

### 7. Rules duplication

Added 2026-11-17, after a read-only inventory of what the client repeats of the rules package. The rule: a rules type is imported and named as exported, never carved with `Omit`, `Pick`, `Extract`, `Partial` or indexed access; a client shape is declared outright and says why; a question the rules answer is asked of them, and where they have no reader one is added there. The readers and names the client lacked were built in prevail-rules and reached it in builds 4b23e341 and 6dac7a1d.

Done, about fifty commits:

- **Types.** Choice options are `LegalPlayerChoiceOptionsFor<C>`; choice kinds, commitments, support categories, command, restriction and support kinds, `UnitSupport` variants, `RoundEffect` and `NewGame` are the rules' names. `ArmyLensMode` and `LocalGameArmies` are the client's own declared types.
- **Labels.** Choice titles, phase and step labels (`PhaseStepRecord`) and mode labels are keyed by rules types with no guessed fallback. This fixed the phase header, which showed camelCase for most steps; it now also names the substeps in progress (`getSubstepsInProgress`).
- **Logic.** Moves send `getSmallestMovePerEnding`'s path; who is asked is `isSideAsked`; the wait hint reads the phase step and `findExpectedEvent`; retreats walk with `findPlacementAfterPath`; the other side, remaining commands (Phase 3 only), facings, melee commitment, support kinds, a space's units and the army budget (`getArmyCompositionStatus` and its per-rule checks) are asked of the rules.
- **Validation.** Confirm is enabled, and a choice is sent, only when `validatePlayerChoice` accepts it; the client's `canConfirm*` predicates and preflight are gone.
- **Entities held whole.** Board tokens, combat units and commit subjects hold the `UnitInstance`, setup rows the `UnitType`; commanded marks and replay hiding match by identity. `ChoiceListItem`, `SetupUnitTypeGroup`, `IssuedOrder` and the port's twins are one type each.

Visible changes with it, at the author's request: the red wash marks the space of the melee or engagement being resolved; an issue order sends itself when full; the commander's ride-along is a checkbox; the choice's name always leads the action bar. None was seen in a browser.

Done after, 2026-11-17: the draft's clickable cells are asked of the rules when lit (`clickableUnitCoordinates`), not stored; its fields take the events' names (`unitPlacements`, `moveCommander`, `units`, `targetUnit`, `supportingUnits`, and the options' `shooter`); the support draft is the rules' `UnitSupportAssignment` list; `Coordinate` runs from the grid (laid out by the rules' `getCoordinateLayout`, now exported) through cells, intents and highlights; one cell view; the forms hand back whole values (no `Partial` patches); `StreamEvent` is the rules' `ProjectedEvent`; the dead `movingUnit` checks are gone. The rout draft keeps card ids, which is what the rules offer. The recover-draft guards stay: they read each field with the rules' schemas to open legacy cards.

Open: **pick caps** — `toggleUnitOnActiveCategory` and `clickIssueUnits` refuse a pick past the count where the rules could judge. The author's to decide.

## Progress

- [x] 0.1 Standards
- [x] 0.2 Measure
- [x] 0.3 Stale docs
- [x] 0.4 READMEs
- [x] 0.5 Commentary pass
- [x] 1 Bugs
- [ ] 2 Layers and composition (most done)
- [ ] 3 State (half)
- [ ] 4 Accessibility (the blocking half)
- [ ] 5 Look and feel (the clear half)
- [ ] 6 Rigor (specs, dead code, strict indexing done; largeModules and a standing unused check open)
- [x] 7 Rules duplication (pick caps the author's to decide)
- [x] Rules update, 2026-11-15: the client follows the rules package's issuing rework (stopping is an `issueCommand` with no order; a line order lists every unit). `prevail-contracts` was rebuilt against it. The game servers still use `doneIssuingCommands` and `defaultRandom`, so live play needs them brought up too.
- Measure, 2026-11-17: `pnpm test` 110 files and 460 tests; in-body commentary 20% of 23,516 source body lines, specs 2% of 6,449; marks 83 `TODO(wrong)`, 13 `TODO(misleading)`, 168 `TODO(composition)`.
- Measure, 2026-11-17 (later): `pnpm test` 115 files and 484 tests.
