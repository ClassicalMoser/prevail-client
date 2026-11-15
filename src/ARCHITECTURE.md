# Architecture

This document describes the **target** layering for Prevail client code. It also states plainly where the repo **does not yet** match that target.

Design principles are [`DESIGN.md`](../DESIGN.md). What the interface must do for a player is [`UI.md`](../UI.md). Layers are [`LAYERS.md`](../LAYERS.md). Import edges are [`boundaries.ts`](../boundaries.ts). Code shape is [`STYLE.md`](../STYLE.md).

## Target principles

### 1. Interface stays dumb

Components receive **signals** (`Accessor<T>`) and **callbacks** (or small config objects). They render and forward user intent; they do not own application state or orchestrate the rules engine.

**Idiomatic Solid is encouraged here:** control flow such as `<Show>` and `<For>` belongs in the interface when it is purely presentational (conditional layout, lists). That is not the same as embedding domain logic or new reactive sources of truth.

Presentation-only derivation (sorting keys for a grid, CSS variables from props) may live in the interface; **domain-shaped** derivation and anything that feeds the engine should not.

### 2. Domain stays pure

Schemas, types, and **pure** functions—no `solid-js`, no browser assumptions. The rules package and shared domain code remain testable and portable without the UI runtime. The client's domain is split into inner layers ([`domain/README.md`](./domain/README.md)); lint forbids Solid and TanStack there and enforces the layer order.

### 3. Application manages state

All **signal composition and derivation** that reflects game/application state is coordinated under `src/application` (bootstrap, contexts, sessions, subscribers). Application calls out only through `@ports`; it never imports an adapter, and composition hands each adapter in. The domain is invoked with plain values; the application layer turns engine and storage behavior into reactive values the UI can read.

The local engine's storage is an adapter (`infrastructure/engineStorage`). Composition builds it once and passes it to `CoreProvider`; `createCore` builds the runner and the game-state store on it, once, so there is one source of truth.

### 4. Composition stays readable

Wiring is easy to find: either a thin root that only passes props/handlers into the interface, or an explicit **composition** module (bootstrap / `createCore` / context) that builds the stack once and exposes a narrow surface. Avoid scattering `createSignal` and engine wiring across many interface files.

### 5. Solid reactivity and TanStack Solid Query

The rules are [`STYLE.md`](../STYLE.md).

## Layer map

[`LAYERS.md`](../LAYERS.md).

## Provider stack

The async auth port is resolved once at startup in `composition/dependencies.ts` (`initializeAppDependencies`), invoked from the entry (`src/index.tsx`) before the app renders. The resulting port singletons are session-stable, so `AppShell` mounts the contexts with **constant** values:

`AuthContext.Provider` → `QueryClientProvider` → `ServerPortsContext.Provider` → `CoreProvider` → router

Contexts are defined (with their consumer hooks) in `src/application`; `AppShell` mounts the providers with the singletons. Because the values are constants (not reactive props), the provider boundary carries no implied reactivity—auth state reactivity lives inside the port via `subscribe()`. Server and auth ports must be consumed via their context hooks under this tree. Query hooks resolve ports inside their reactive factory; mutation hooks resolve ports/client once at hook setup and close over them in `mutationFn` / `onSuccess`.

## Current status

**Aligned:** Dependencies are built once at startup, outside the reactive system, and provided as constant values. The core stack is created once in `CoreProvider`; `useCore()` reads that instance. `GameStateStore` holds the snapshot, and `core.game.*` exposes projections of it. Authoring query and mutation hooks resolve ports synchronously under the provider tree. Seat play presentation is contracted at `@ports/play`, except the board cell, which domain builds (`@gameState`, `@board`) and the interface draws. Each remaining port value holds a rules object (`LegalPlayerChoiceOptions`, `CommandCard`, `Command`, `UnitType`, `PlayerChoiceEvent`) and required UI traits. Idle UI state is a value (`'none'`, `false`, `''`, or `[]`). The interface reads `options.choiceType`.

**Not yet aligned.** Each is named in [`ASSESSMENT-2026-11-14.md`](../ASSESSMENT-2026-11-14.md) and most carry a mark in the code.

- A seat's server state lives in the store built for the local engine, filed under a stand-in game mode (`useSeatPlaySession`), and nothing clears it when the player leaves the table.
- A bot-vs-bot watch keeps its own game-state signal and derives its own board cells, phase and outcome, beside the store.
- Composition keeps its dependencies in a module global that `AppShell` reads back, rather than passing them in. `queryClient` is a second module singleton.
- Application picks the local engine's random source and imports the rules package's starter armies itself (`bootstrap.ts`).
- `infrastructure/engineStorage` re-implements the in-memory storage the rules package already publishes.
- The seat's staged draft is written through a raw setter handed to every `seatPlayActions` module.
- `Core.handlePlayerChoiceSubmission` has no caller: a seat sends its choices over its socket.

**Still evolving:** `BoardComponent` draws the chips it is given. Coordinate order lives in `boardGridLayout`; the component still turns that into grid CSS variables. Further features should extend the `Core` API or dedicated application modules rather than re-calling engine services from the UI.

When touching features, prefer nudging code toward the target boundaries rather than widening new exceptions.
