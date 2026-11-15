# Design

How the client is shaped. The layering target, the provider stack, and the current alignment are [`src/ARCHITECTURE.md`](./src/ARCHITECTURE.md). The layer index is [`LAYERS.md`](./LAYERS.md). Import edges are [`boundaries.ts`](./boundaries.ts). Code shape is [`STYLE.md`](./STYLE.md).

## The rules package

Game rules live in `@classicalmoser/prevail-rules`. This repository does not contain a second rules engine.

- Legality, validation of play, expected events, procedures, and state transitions stay in the rules package
- The client asks the rules for what a player may do (legal options), submits a player choice, and shows the state that results
- An event the server applied is folded onto the client's state with the rules package's own `applyEvent`, so a move can be replayed as it happened. The client never decides an event, enumerates legal moves itself, or decides the next phase
- Application also builds a local `GameRunner` from that package (`createCore`), on storage composition hands in through `@ports`. Today it only runs the home page's tutorial board

HTTP and auth payloads that are not game state come from `@classicalmoser/prevail-contracts`.

## Pure functions

Projection and selection code that turns plain values into plain values is pure:

- No I/O inside the function
- No reading or writing a signal, a store, or the DOM
- Same input always produces the same output

Solid reactivity stays in `src/application`: signals, stores, effects, query hooks, and context. The interface reads accessors the application built. The Solid rules are [`STYLE.md`](./STYLE.md).

## Immutability

Authoritative game state is an immutable snapshot from the rules engine.

- A transition returns a new state inside the rules package
- The client ingests that snapshot through `GameStateStore`
- Do not mutate a `GameState` in place
- Solid's store is the reactive projection of the snapshot, not a second rules engine

## State in a single-page app

The rules package holds no state at all. A page cannot work that way: a socket stays open, a draft is edited, a choice is in flight, a menu is open. The principle still stands. State is the exception, each piece of it has an owner and a lifetime, and everything else is a function of it.

- **State is a short list.** The game snapshot (`GameStateStore`). Server data (the TanStack Query cache). A table's socket view (`createTableStream`) and the choice in flight (`createSeatSubmission`). The seat's staged draft. An editor's draft. Local view state in a component (open, hovered, focused). A new signal is a new entry on this list, and it needs the same reason the others have: nothing else can answer it.
- **Derived is not stored.** What can be computed from the list is a memo or a pure function, never a second signal kept in step by an effect. An effect reaches outside: a socket, a timer, the DOM's focus, the document title. It cleans up what it started (`onCleanup`).
- **Server data has one home.** A query result stays in the cache and is read from there. Copying it into a signal makes a second source of truth that drifts. The one deliberate copy is a draft: the editor's working copy of a card or an army. A draft says when it is seeded, what replaces it, and when it is dropped.
- **A value held is replaced, never changed.** A signal is set to a new value. A store is written only by its owner, through `reconcile` or a named transition. A value read out of state is not mutated by its reader.
- **State lives as long as what it is for.** A table's signals belong to the route that shows the table and end with it. An editor's draft belongs to the card or army it edits. State that outlives a page, such as a parked draft or the app-wide store, is on the list above with a reason.
- **An answer belongs to the question.** An async result (a save, a preview, a socket reply) is written only if the state it was asked for is still the state on screen. A save of one card that lands after the player opened another does not touch the other.
- **Decisions are pure.** What a click does, what a snapshot clears, what the rail offers: each is a function of plain values with a spec. The reactive layer only calls it. "Who reads and who writes" below says how.

## Faults and absence

A fault is loud, and it is thrown where it is found.

- **`find` and `get`.** A `find*` is total: it answers `undefined` when what it names is absent and absence is an ordinary answer (no snapshot yet, not this seat's turn, not the melee phase). A `get*` insists and throws when the thing is not there. This is the rules package's convention, and the client keeps it in both directions: a client reader is named for what it does, and it calls the rules reader that matches the question it is asking.
- **Do not catch to ask a question.** A `try { get…() } catch { return undefined }` treats every fault the rules can raise as "not this phase". Ask with the `find*` instead. Where the rules package has no `find*` for a question the client fairly asks, that is a gap in the rules package: add the reader there, do not wrap the `get*` here.
- **A question that should not be asked throws.** When one layer owns a gate (the rail offers a control only while the choice is open), a function behind that gate throws if it is reached outside it, with a message naming what was missing. It does not return quietly. A soft second guard hides a fault in the first.
- **No belt and braces.** Check a thing once, where it is owned. A value already narrowed by its type is not checked again. A fallback that paints something plausible when the real value is missing (a structural guess at a snapshot, a default game mode) is a fault hidden as a feature.
- **Catch only at a boundary, and only to say what happened.** The boundaries are where the outside world enters: a socket frame, an HTTP response, a token fetch, an event handler the browser calls. There a fault becomes a value the player sees (a stream fault, a rejection, an error the page renders) with its message kept. A `console.error` is a log, not a handling: it does not stand in for one.

## Who reads and who writes

Application state is a few signals and one store. Each is written in one place.

- **One owner per signal.** The hook that creates a signal owns it. A module that changes it receives a named writer for that purpose (`onSnapshot`, `clearRejection`), not the raw setter. A bag of setters handed to a helper hides who changes what.
- **Pass the accessor.** An `Accessor<T>` is already a function. Pass it; do not wrap it in a new thunk (`() => core.game.state()`).
- **A module takes the narrowest interface it uses.** A function that reads two fields takes those two, not the whole session.
- **Pure first, reactive at the edge.** A decision (what a click does, what a snapshot clears, what the rail shows) is a pure function of plain values with a spec. The hook calls it inside a memo, an effect, or a handler. A decision written inside an effect cannot be tested without Solid.
- **Rules values are plain.** A value read from a store is unwrapped before it reaches the rules package, at the one place it leaves the store, not cloned at each call site.

## Validation

Play validation stays in the rules package. It returns `ValidationResult` and does not throw. The client does not reimplement it.

Authoring validation in this repo follows the same idea. `validateArmyShape` and `validateArmyForMode` return `ArmyDraftValidationResult` (`{ success: true, data }` or `{ success: false, messages }`). They do not throw. A caller renders `messages`.

## Events

State changes go through the engine. At a seat the engine is the server's:

- A click stages a draft (`@selection`). A finished draft becomes a player-choice event
- `submitPlayerChoice` sends it over the seat's socket and holds the seat until the server answers (`createSeatSubmission`)
- The server validates it, applies or rejects it, and sends each event it applied, or a snapshot
- The seat folds each event onto its state with the rules package's `applyEvent` (`foldStreamEvent`), or takes the snapshot whole
- `GameStateStore.ingest` is the client's only write path for a seat's state

A bot-vs-bot watch folds the same events with the same `foldStreamEvent`. The local engine (`createCore`) publishes its snapshots to the same store.

Ports are [`src/ports/README.md`](./src/ports/README.md). The local engine's storage adapter is [`src/infrastructure/engineStorage/README.md`](./src/infrastructure/engineStorage/README.md).
