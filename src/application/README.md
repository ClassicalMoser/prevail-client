# Application

Import as `@application`.

State and use cases: Solid signals and stores, query hooks, the play session, and the authoring editors. Application calls the pure logic in the domain layers (`@selection`, `@stateViews`, `@authoring`, …) with plain values and owns the state that results. It reaches the outside only through `@ports`, and never names an adapter. Game rules are not written here.

| Area           | Role                                                                                                                                                                                                                           |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `gameState/`   | `GameStateStore` and the projections of the subscribed game.                                                                                                                                                                   |
| `play/`        | Seat session, socket sessions, seat actions, view memos, and the presenters that build `@ports/play` values. Its barrel also passes domain names (`@selection`, `@board`, `@stateViews`, `@hints`, `@labels`) on to interface. |
| `cards/`       | `cardsAbsentFromCurrent`: authoring-catalog rows with no current published card, which the editor recovers from storage.                                                                                                       |
| `queries/`     | TanStack Solid Query hooks and options for armies, cards, and games.                                                                                                                                                           |
| `authoring/`   | Draft editors and the editor session. Draft rules are in `@authoring`.                                                                                                                                                         |
| `bootstrap.ts` | `createCore` (module-private to `CoreProvider`). One core per app.                                                                                                                                                             |
| `*Context.tsx` | Auth, server ports, and core. Hooks read the constant values `AppShell` mounted.                                                                                                                                               |

Solid rules are [`../../STYLE.md`](../../STYLE.md).

## Related

- [`../ARCHITECTURE.md`](../ARCHITECTURE.md)
- [`../../DESIGN.md`](../../DESIGN.md)
- [`../../TESTING.md`](../../TESTING.md)
