# Testing

How to write a test. Code shape for a test is also [`STYLE.md`](./STYLE.md). The suite is run with the package scripts in [`CONTRIBUTING.md`](./CONTRIBUTING.md).

## Where tests live

A spec is colocated with the module it exercises: `foo.ts` and `foo.test.ts` in the same directory.

Vite runs tests in the `node` environment and includes `src/**/*.test.ts`, `src/**/*.test.tsx` and `scripts/**/*.test.ts`. A `.test.tsx` spec may run Solid in a `createRoot`; a component test that needs a DOM is not the current suite. Prefer extracting the pure function and testing that.

## What a test builds

Game state is built with the rules package.

- A factory builds a value from raw inputs (`createEmptyGameState`, `createUnitInstance`)
- A transform changes an existing state (`updatePhaseState`, and the other writes in `@classicalmoser/prevail-rules`)
- A fixture in this repo does what neither of those can

Do not give two of them the same job. If a factory or a transform can do it, there is no local fixture for it. Do not copy a rules-package helper into this repo to make a test easier.

The rules package publishes its own fixtures for packages built on it: `@classicalmoser/prevail-rules/testing` (`createGameState`, `createTestUnit`, `createTestCard`, the phase-state helpers) and `@classicalmoser/prevail-rules/sampleValues` (the catalogs). Reach for those before writing a fixture here. A fixture in this repo starts from one of them and overrides only what a spec varies.

Catalog entries are fungible. A test must not depend on a particular one: build the unit or card the case needs, or reach a row by the trait or stat the case needs. `tempUnits` and `tempCommandCards` are the stand-in catalogs until a real one is wired through. Do not invent a second catalog in a test file.

None of these supplies a value the rules compute, such as legal options. Run the function that computes it.

## Ports and test doubles

Application is tested against its ports, never against an adapter. [`src/testing`](./src/testing/README.md) (`@testing`) has a double for every port: stubs for the request ports, where any method a test did not pass in throws, naming itself; fakes for the two sockets, which the test plays as the server; a settable auth session; and the engine's in-memory storage itself. Only a spec may import `@testing`; lint refuses it elsewhere.

A double implements the port's interface, so a change to a port breaks its double at compile time. Do not hand-build a port object in a spec: extend the double instead.

## Shape

A test should be almost as easy to read as its name. The `it` title states the fact, in the game's or the player's terms. Build that fact with a few factories, transforms and fixtures. What remains in the body must be clear: the values this test chose, a comment on each step saying what it writes, and the assertion the title names. Setup that cannot be that clear belongs in one of those three. A stand-in value needs a comment saying why it is enough. Do not start a title with "given" or "should".

The `describe` title is a string, the subject's name and what it is: `'handleCellClick function'`, `'useCardEditor hook'`, `'BoardCell component'`. Do not pass the function itself; Vitest would title the suite with `function.name`. The name in the title is what a search for the subject finds.

Assert a value this test wrote. Do not assert a default some other helper filled in. The expected value is a literal: one built from the setup's fixture agrees with the fixture instead of checking the code.

A helper stays in a spec only when its meaning is limited to the module under test. That case is rare. Otherwise its job belongs to a factory, a transform, a rules-package fixture, or a shared testing module imported only by tests, even if one suite is its only caller today. Production code does not import it.

A new spec is written from these rules. The spec in the next file is not the pattern, and copying it repeats whatever it gets wrong. Before the first case, name the fact in the game's or the player's terms, then write the case to match. A passing run does not finish the file: each case has to be sayable as a rule or as something the player gets.

Type assertions follow [`STYLE.md`](./STYLE.md).

## What is worth a spec

Test a function that decides something:

- A projection from `GameState` to a view model
- A selection transition that returns the next plain selection
- Authoring validation
- A highlight or label derived from phase state

Do not wrap a component, a context hook, or an HTTP adapter in a unit test to prove a pure function. Pull the function out and test the function.

The rules engine's own coverage stays in `prevail-rules`. A client test that only re-asserts a rules-package result does not belong here.

## Commentary

Commentary follows [`STYLE.md`](./STYLE.md). A block comment on the first `describe` says what the file is proving when the title alone is not enough.

## Inventory

There is no coverage script in `package.json`. Do not treat a percentage in chat or in a report from another repo as this repo's number.

Which scopes have been read, and what is open in each, is [`src/AUDIT.md`](./src/AUDIT.md). Which modules lack a spec is found by looking, not recorded.
