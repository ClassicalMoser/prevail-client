# Contributing

## Checks

Use the scripts in `package.json`. Do not call `vp`, `vitest`, `tsc`, `oxlint`, or `oxfmt` directly.

```bash
pnpm install
pnpm test
pnpm typecheck
pnpm lint:fix
pnpm validate
```

`pnpm test` runs the colocated suite (`vp test run`).

`pnpm typecheck` checks everything with `tsconfig.json`, then the source alone with `tsconfig.source.json`, which adds `noUncheckedIndexedAccess`: an indexed read may be absent, so source says what it does then. Specs and test doubles are left out of that pass; a wrong index in a spec fails the spec.

`pnpm lint` runs Oxlint. `pnpm lint:fix` applies Oxlint fixes, including import order. It cannot fix an import that is circular or that names a module which does not exist.

`pnpm format` runs Oxfmt with `--check` and does not rewrite. `pnpm format:fix` runs Oxfmt and rewrites files.

`pnpm validate` is lint, format (the check), and typecheck; `pnpm validate:fix` runs the rewriting variants. It does not run tests. Run `pnpm test` and `pnpm validate` often, and both before a commit.

`pnpm check:commentary` reports in-body comment density per boundary. It renders no verdict and gates nothing, so `pnpm validate` does not run it.

Lint config is [`oxlint.config.ts`](./oxlint.config.ts), built from `classicalmoser-oxlint-config` with `jsx: 'solid'` and import boundaries from [`boundaries.ts`](./boundaries.ts). A file is named in camelCase, or PascalCase where it holds a component. Format config is [`oxfmt.config.ts`](./oxfmt.config.ts): single quotes, trailing commas, print width 80.

In an editor that type-checks as you type and applies fixes on save, a lot of this happens before you notice it. Agents and other setups do not share those defaults. Run `pnpm lint:fix`, `pnpm test`, and `pnpm validate` yourself.

## Settings

- `VITE_QUERY_DEVTOOLS=true` in `.env` shows TanStack Query's devtools in development. Without it they are left out.

## Commits

One kind of change per commit. Subjects follow [Conventional Commits](https://www.conventionalcommits.org): a type, an optional scope in parentheses, an optional `!` for a breaking change, then a colon, a space and a description. The types are `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`, and `merge` for a merge commit named by hand. A subject has at most one scope.

The subject says what changed, in about 72 characters and never more than 100. Why, and anything else worth keeping, goes in the body after a blank line. Neither says what was or was not checked; that belongs in the conversation, not the history.

[`.githooks/commit-msg`](./.githooks/commit-msg) checks the subject, and [`.githooks/pre-commit`](./.githooks/pre-commit) runs `pnpm validate`. Both are inert until git is pointed at them, which is a local choice and not done for you:

```bash
git config core.hooksPath .githooks
```

## Standards

- [`STYLE.md`](./STYLE.md) — functions, files, commentary, Solid
- [`UI.md`](./UI.md) — semantics, accessibility, input, tokens, layout
- [`DESIGN.md`](./DESIGN.md) — rules package, purity, state in a single-page app, faults and absence, who writes state, events
- [`src/ARCHITECTURE.md`](./src/ARCHITECTURE.md) — target layering, provider stack, current alignment
- [`LAYERS.md`](./LAYERS.md) — what each layer is for
- [`boundaries.ts`](./boundaries.ts) — which package may import which
- [`TESTING.md`](./TESTING.md) — how a spec is written and where it lives
- [`src/ports/README.md`](./src/ports/README.md) — ports are contracts only
- [`AUDIT_PROCESS.md`](./AUDIT_PROCESS.md) — how an audit pass runs; [`src/AUDIT.md`](./src/AUDIT.md) — which scopes are scouted and read
