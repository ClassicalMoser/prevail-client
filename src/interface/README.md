# Interface

Import as `@interface`.

Views. What the interface must do for a player is [`../../UI.md`](../../UI.md). Layering is [`../ARCHITECTURE.md`](../ARCHITECTURE.md). Solid rules are [`../../STYLE.md`](../../STYLE.md).

`components/`, `board/` and the views at this level (`unit.tsx`, `FacingArrowPad.tsx`, `statIcon.ts`) are presentational. One exception: `components/authoring/AppNav.tsx` calls `useAuth`. The `.ts` files at this level (`select.ts`, `input.ts`, …) re-export primitives from `components/`. Route pages under `pages/` are the smart edge. They may call application hooks. `routes/` creates the router once and exports it for `AppShell`.
