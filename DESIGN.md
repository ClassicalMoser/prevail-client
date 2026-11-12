# Design

How the client is shaped. The layering target, the provider stack, and the current alignment are [`src/ARCHITECTURE.md`](./src/ARCHITECTURE.md). The layer index is [`LAYERS.md`](./LAYERS.md). Import edges are [`boundaries.ts`](./boundaries.ts). Code shape is [`STYLE.md`](./STYLE.md).

## The rules package

Game rules live in `@classicalmoser/prevail-rules`. This repository does not contain a second rules engine.

- Application builds a `GameRunner` from that package (`createCore`), on storage composition hands in through `@ports`
- Legality, validation of play, expected events, procedures, and state transitions stay in the rules package
- The client submits a player choice and ingests the snapshot the engine publishes
- The client does not apply an event, enumerate legal moves, or decide the next phase on its own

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

State changes go through the engine:

- A user action becomes a player-choice event
- `Core.handlePlayerChoiceSubmission` sends it
- The engine validates, applies or rejects, and publishes a snapshot
- `GameStateStore.ingest` is the only client write path for that snapshot

Ports are [`src/ports/README.md`](./src/ports/README.md). The local engine's storage adapter is [`src/infrastructure/engineStorage/README.md`](./src/infrastructure/engineStorage/README.md).
