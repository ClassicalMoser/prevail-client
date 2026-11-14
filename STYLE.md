# Style

Code shape for this repository. Import edges are in [`boundaries.ts`](./boundaries.ts). What each layer is for is [`LAYERS.md`](./LAYERS.md). The target layering is [`src/ARCHITECTURE.md`](./src/ARCHITECTURE.md). What the interface must do for a player is [`UI.md`](./UI.md).

## Shape

Small functions, small files. One primary export per file. A function does one job. A name says what that job is.

No classes. Shared behavior is a function, or a closure that returns functions. Solid components are functions.

`return` stands on its own line and returns a name. Do not return a call. Do not build that call's arguments inline. Name each piece, then pass the names.

An exported function has an explicit return type.

No overloads, unless a single signature cannot say the return. An overload is a second assertion of the type.

A reader that answers `undefined` for an absence is a `find*`; one that throws is a `get*` ([`DESIGN.md`](./DESIGN.md)). A view built from state is named for what it builds (`combatContextFromState`) and says in its header which of the two it is.

```typescript
const groups = setupUnitsByType(units, placed);
const first = groups[0];
return first;
```

Components are PascalCase (`PlayPage.tsx`). Other modules are camelCase (`combatContextFromState.ts`). Filename case is left off in [`oxlint.config.ts`](./oxlint.config.ts).

## TypeScript

The project is strict. Do not use a type assertion (`as`, `!`) or `@ts-ignore`. There are two exceptions:

- A test that must pass a value the type forbids, only in a `*.test.ts` file, with a comment on that line saying why
- A Kobalte primitive's polymorphic props, narrowed to the default element so `splitProps` can read them (`splitProps(props as ButtonProps, …)`). This is Kobalte's own documented pattern: TypeScript cannot split props generic over the element. Only in a primitive in `src/interface/components` that wraps a Kobalte part, and only on that call

Game shapes and rule schemas come from `@classicalmoser/prevail-rules`. Wire shapes come from `@classicalmoser/prevail-contracts`. Do not redeclare either beside the import.

## Commentary

Commentary is extensive. 25% comments is not too much. Leave existing function commentary in place, including `@param` and `@returns`. JSDoc-style comments ahead of declarations are good for IDE readability. A shorter header is not a cleanup. When a helper does several steps, comment each step: what it writes, and why.

Every function, component and struct has a JSDoc header. Keep a new header short: what the thing is and why it exists. A module's meaning includes who asks it and what they do with the answer, so read the call sites before writing one.

A comment says what the step is for, in terms of the game or of what the player sees. Where a step serves a rule, the comment names the rule (§4.3.10, "a commander may ride with the unit it stands with"). Where it serves the player, it says what the player gets ("the rail names the engagement so the player knows which melee the card is for"). A comment that names the operation beneath it ("map units to keys") repeats what the reader can see and leaves out the reason.

A comment refers to code by name, so a search finds it. It does not cite a commit, a line number, or "see above".

A comment must match the code beneath it. One that describes a branch, a parameter or a value that is not there is worse than none.

Existing commentary is authored. Do not shorten, rewrite or delete it. Where it looks wrong, leave it and mark it (`TODO(misleading)`). Where you cannot state why a step is there, leave a `TODO(composition)` saying what you could not state rather than guessing.

Write the comment before the code. State the reason for a step, then write the step to match. Done the other way round, the comment describes the code just written.

## Solid

This project uses Solid, not React. React-style patterns compile but silently break reactivity.

### TanStack Solid Query

1. Query options are always a function: `useQuery(() => ({ queryKey, queryFn }))`. Never pass a plain options object.
2. Never destructure query or mutation results. No `const { data } = useQuery(...)`. Keep the store: `const query = useQuery(...)`, and read `query.data` / `query.isLoading` at consumption in JSX or reactive primitives.
3. Resolve context ports once when setting up the hook. Close over them in `queryFn` / `mutationFn`. Never call `useContext` inside async query work.

### Props and signals

4. Never destructure props. No `const UserCard = ({ name }) => ...`. Use `(props)` and read `props.name` in JSX. Use `mergeProps` / `splitProps` for defaults and splitting.
5. Never read a signal or store outside a reactive context. Do not copy one into `const x = ...` at component setup. Read in JSX, `createEffect`, `createMemo`, or an event handler at use time.
6. Dumb interface components receive accessors, not values. Pass `name={() => user.name()}`, not `name={user.name()}`. The leaf reads `props.name()` in JSX.
7. Derived values use `createMemo`. Do not write `const derived = signal()` at setup from other reactive sources.

### Smart and dumb

- Smart (pages, application hooks) owns queries, signals, and mutations, and passes accessors and callbacks down.
- Dumb (`src/interface` presentational) does not call `useQuery` or context hooks. It reads `props.field()` in JSX only.
- Do not prop-drill a TanStack query store into a dumb child. Pass accessors built by the smart parent.

### Before shipping UI

- [ ] Every `useQuery` / `useMutation` uses a factory: `() => ({ ... })`
- [ ] No `{ data, isLoading } = query` anywhere
- [ ] No `({ foo, bar })` component params
- [ ] No `const x = props.foo` or `const x = signal()` at the top of a component body (except hook and store refs such as `const query = useQuery(...)`)
- [ ] Dumb components only see `Accessor<T>` props for changing data

## Tests

[`TESTING.md`](./TESTING.md).
