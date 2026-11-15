# Composition

Import as `@composition`.

Root wiring. This layer is the only one that may import both `@infrastructure` and `@interface`.

`initializeAppDependencies` in `dependencies.ts` runs from `src/index.tsx` before the app renders. It builds the auth port, the server ports, the local engine's storage and supplies, and the query client once, and returns them to `src/index.tsx`, which passes them to `AppShell` as a prop. Those singletons are session-stable; no module holds them.

`AppShell` mounts the provider stack in [`../ARCHITECTURE.md`](../ARCHITECTURE.md).

Do not construct a port, a query client, or a core inside a page.

## Related

- [`../../DESIGN.md`](../../DESIGN.md)
- [`../ports/README.md`](../ports/README.md)
