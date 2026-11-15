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

refresh, lock, stuck, cardSwitch, refetch, side, rejection, cacheKey, iconCase. Each with a failing spec where one can be written, each in its own commit.

Done 2026-11-14: refresh, rejection (seat), iconCase, cacheKey, refetch (with `armyDraftLoadStep` pulled out and specced), cardSwitch, side.

Open, each needing a decision because it changes what the player can do:

- **lock** — `unlockDraft` releases the seat's lock on every board click, on purpose ("a fresh click is the player's answer"), and that is what lets a double click send twice. Either the board is disabled while a choice is pending (the hand and setup strips already are), or a click releases the lock only when it changes the draft.
- **stuck** — a closed or failed socket leaves `pending` set and nothing reconnects. Either the session releases `pending` and shows the closed status, or it reconnects and asks for a snapshot.
- **rejection (bot-vs-bot)** — the same made-up refusal for an unreadable `stepRejected`. Turning it into a stream fault would hide it mid-game, because a watch shows faults only before its first snapshot (twoContainers, phase 3), so it waits for that.

### 2. Layers and composition

engineCopy, bootstrapAdapters, globalDeps, authFaults, unwrap, logNotHandle, boundaryGaps, coreDead, pureInApplication; then passThrough and byKind together.

### 3. State

selectionWriters (a `createSeatDraft` owner), twoContainers, useAuth, pinEffects; the silent guards in `seatPlayActions` and domain, each decided.

### 4. Accessibility

live, focus, grid, escape first: they block keyboard and screen-reader play. Then cardText, inPlayKeyboard, plainLabels, hueOnly, toggleNames, titles, builtStrings, fieldErrors.

### 5. Look and feel

forcedColors, metrics, fieldsetHint, plateContrast, weights, metalRank, offSystem, flatSurfaces, deadFocus, deadStyle. Visual choices that are the author's (the felt, the metal for toggles) are proposed, not made.

### 6. Rigor

specs for `@selection` first; dead code with an unused-export check in `validate`; `noUncheckedIndexedAccess`; largeModules.

## Progress

- [x] 0.1 Standards
- [x] 0.2 Measure
- [x] 0.3 Stale docs
- [x] 0.4 READMEs
- [x] 0.5 Commentary pass
- [ ] 1 Bugs
- [ ] 2 Layers and composition
- [ ] 3 State
- [ ] 4 Accessibility
- [ ] 5 Look and feel
- [ ] 6 Rigor
