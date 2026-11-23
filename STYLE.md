# Style

Code shape for this repository. Import edges are in [`boundaries.ts`](./boundaries.ts). What each layer is for is [`LAYERS.md`](./LAYERS.md). The target layering is [`src/ARCHITECTURE.md`](./src/ARCHITECTURE.md). What the interface must do for a player is [`UI.md`](./UI.md).

## Shape

Small functions, small files. One primary export per file. A function does one job. A name says what that job is.

No classes. Shared behavior is a function, or a closure that returns functions. Solid components are functions.

`return` stands on its own line and returns a name. Do not return a call. Do not build that call's arguments inline. Name each piece, then pass the names.

An exported function has an explicit return type.

No overloads, unless a single signature cannot say the return. An overload is a second assertion of the type.

A router or switch that only dispatches, one branch per case, may be long; its branches must not hand-roll operations. When splitting modules grows a folder past about a dozen, group them into sub-folders by what each part answers, with one barrel per folder and a README.

A component is small for the same reason a function is. One that fetches, decides and draws is three things: the fetch is a hook in application, the decision is a pure function, and the component draws.

## Names

Names use the game's own vocabulary, as the rules package and the rulebook use it. Do not drop a word that carries meaning, coin a term the rules do not use, or borrow a connotation the game lacks ("fire" for a ranged attack). Prefer the existing term even when it is a little long. The same holds for the code's own terms (legal options, draft, seat, table): reuse them rather than paraphrasing.

Player-facing words follow [`UI.md`](./UI.md): what the player reads is built in application or domain, not in a component.

A reader that answers `undefined` for an absence is a `find*`; one that throws is a `get*` ([`DESIGN.md`](./DESIGN.md)). A view built from state is named for what it builds (`combatContextFromState`) and says in its header which of the two it is.

```typescript
const groups = setupUnitsByType(units, placed);
const counts = groups.map(countSetupGroup);
return counts;
```

Components are PascalCase (`PlayPage.tsx`). Other modules are camelCase (`combatContextFromState.ts`). Filename case is left off in [`oxlint.config.ts`](./oxlint.config.ts).

## TypeScript

The project is strict. Do not use a type assertion (`as`, `!`) or `@ts-ignore`. There are two exceptions:

- A test that must pass a value the type forbids, only in a `*.test.ts` file, with a comment on that line saying why
- A Kobalte primitive's polymorphic props, narrowed to the default element so `splitProps` can read them (`splitProps(props as ButtonProps, …)`). This is Kobalte's own documented pattern: TypeScript cannot split props generic over the element. Only in a primitive in `src/interface/components` that wraps a Kobalte part, and only on that call

Game shapes and rule schemas come from `@classicalmoser/prevail-rules`. Wire shapes come from `@classicalmoser/prevail-contracts`. Do not redeclare either beside the import.

## Commentary

This section follows prevail-rules' `STYLE.md`, adapted for a client. There, a comment carries the rule of the game a step serves. Here a step serves a rule, or it serves the player: what they see, what they can do, what they are told. Both are meaning; the operation beneath the comment is not.

### How much

Commentary is extensive. 25% comments inside a function body is not too much; JSDoc does not count toward it. The measure is comment lines inside bodies over code lines inside bodies: nothing outside a body is in either count, and blank lines are in neither. In a struct the lines inside the body are the JSDoc on each member, so those count; the block above a declaration does not, however long it is. `pnpm check:commentary` reports it per layer. It renders no verdict and gates nothing: a comment restating the code raises the number and makes the file worse, so whether commentary is any good is a judgment for the read, not a measure.

Leave existing function commentary in place, including `@param` and `@returns`. JSDoc-style comments ahead of declarations are good for IDE readability. A shorter header is not a cleanup, so leave a long one alone. When a helper does several steps, comment each step: what it writes, and why.

### Headers

Every function, component, hook and struct has a JSDoc header, and so does every member of a struct or props type. That is a separate requirement from the 25%, and neither discharges the other. Keep a new header short: a few lines saying what the thing is and why it exists. Three paragraphs is not a better header.

A module's meaning includes its integration story: who asks it, and what they do with the answer. A function whose body is obvious and whose callers are unknown has not been understood, so read the call sites before writing a header. Name only callers in this repository. For a shape passed between modules, say who writes it and who reads it. For a signal, say who owns it and who may write it.

A header on a `find*` or `get*`, or on a view built from state, says which of the two it is: what it answers when the thing is absent, or that it throws.

### What a comment says

A comment says what the step is for, in terms of the game or of what the player sees. Where a step serves a rule, the comment names the rule (§4.3.10, "a commander may ride with the unit it stands with"). Where it serves the player, it says what the player gets ("the rail names the engagement so the player knows which melee the card is for"). A comment that names the operation beneath it ("map units to keys") repeats what the reader can see and leaves out the reason. Every step has a reason; only some of those reasons are rules.

Technical detail, such as the chain of slots a lookup walks through or the Solid primitive in use, is where the meaning gets lost. Where Solid itself is the reason (an `untrack`, a `reconcile` key, a `defer`), say what would go wrong for the player without it.

In a component, comment the decisions, not the markup: why a control is disabled rather than hidden, why focus moves, why an element is hidden from a screen reader, why this surface is this material. A JSX comment is `{/* … */}`.

In an effect, say what outside thing it keeps in step, and why a memo would not do.

Comment every `return`: what the caller gets, in the game's or the player's terms.

A comment refers to code by name, so a search finds it. It does not cite a commit, a line number, or "see above".

A comment must match the code beneath it. One that describes a branch, a parameter or a value that is not there is worse than none. A comment holding a place for a real one later is the same failure in advance: it passes review because something is there, and teaches a reader to skim.

Write plainly: short sentences, one idea each, and at most one example. Put one commented step per paragraph, with a blank line between steps.

### Authored commentary

Existing commentary is authored. Do not shorten, rewrite or delete it. Where it looks wrong, leave it and mark it (`TODO(misleading)`). Where you cannot state why a step is there, leave a `TODO(composition)` saying what you could not state rather than guessing. That mark is a finding, worth more than a bare step or a comment that fills the line. If you cannot place a step's reason, read its call sites: a low-level helper's meaning is often only visible where it is used.

This is a rule for what you add, not a licence to audit what is there. The remedy for a weak comment is a better comment, never a deleted one. A comment is never written to move a number.

A change keeps its own comments true. A commit that changes what code does rewrites the comments describing that behaviour, in the same commit, rather than leaving the old one with a mark beside it. `TODO(wrong)` is for when the right behaviour is in question, not for a comment the change itself made stale.

### Two practices

Both apply to every change, not only to a pass of cleanup.

**Write the comment before the code.** State the reason for a step, then write the step to match. Done the other way round, the comment describes the code just written, which is how a line naming the call beneath it gets there. Done this way, a step with no reason does not get written, and a comment that stops matching its code shows at once.

**State the meaning before a file is done.** For each finished file, say what each commented step serves: the rule, or what the player gets, per step. A step whose reason you cannot name gets a mark saying what could not be stated. The same sentence repeated for every step, or the function's own name written back, means the commentary is not carrying meaning yet and the file is not finished.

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
