# Audit process

An audit brings code back in line with the standards in this repo. It runs on one scope at a time.

The read that follows is for comprehension: the author understands the scope well enough to change it unaided. The machine pass exists to make that read cheap. It makes the scope readable, fixes what is obviously wrong, and leaves what it must not decide marked where it stands.

The same workflow governs prevail-rules (its `AUDIT_PROCESS.md`). This one is adapted for a Solid client.

## Criteria

- [`DESIGN.md`](./DESIGN.md) — rules package, purity, faults and absence, who writes state
- [`STYLE.md`](./STYLE.md) — functions, files, commentary, Solid
- [`UI.md`](./UI.md) — semantics, accessibility, input, tokens, layout
- [`TESTING.md`](./TESTING.md) — how a spec is written
- [`LAYERS.md`](./LAYERS.md) and [`boundaries.ts`](./boundaries.ts) — what each layer is for, who imports whom
- [`src/ARCHITECTURE.md`](./src/ARCHITECTURE.md) — provider stack and current alignment

Those docs own the rules. This one owns the workflow.

## Scope order

Dependency order: the domain layers in the order [`src/domain/README.md`](./src/domain/README.md) lists them, then `ports`, then `application` (`gameState`, `play/presentChoice`, `play/session`, `play/seatPlayActions`, `play/viewMemos`, `play/botVsBot`, `authoring`, `queries`), then `infrastructure`, `interface`, `composition`. A module is read after what it imports.

Before opening a scope, check whether its module names describe the game or the player's view of it, or only a path through state. A scope of the second kind will yield a design finding rather than comprehension; mark it rather than grinding.

## The pass

### Before starting

- Record `pnpm test` and `pnpm validate`. A failure already there is not the audit's.
- Commit before the pass reaches the scope.

### Marks

Anything the pass must not change itself is marked where it stands:

- `TODO(wrong)` — looks incorrect, and the right behaviour is in question
- `TODO(misleading)` — a name, comment, or title that says the wrong thing
- `TODO(composition)` — duplication, a decision in the wrong layer, a shape that repeats, state passed where it should not be

A mark names what is wrong and what would settle it. Marks in the files are the report: they sit where the work is.

### Commentary

Existing commentary is authored. Do not remove, shorten, or rewrite it; where it looks wrong, mark it. Where a comment is missing, write one, following [`STYLE.md`](./STYLE.md). A comment must match the check the code makes.

### What it may change

**Structure, without changing behaviour.** Split a file to one primary export, moving its spec with it. Name an intermediate. Move a decision out of an effect into a pure function the effect calls. Replace a setter bag with named writers. Pass an accessor instead of a thunk around it.

**Tests.** Build setup from rules-package factories and transforms. Extract a helper two specs share. Rewrite a title that states no fact. An expected value stays a literal.

### What it may fix

A fix is allowed when all of these hold:

- The code contradicts its comment, its type, a test, or a rule in the docs.
- The right behaviour is not in question.
- The fix is small.

A swallowing `catch` that the rules package's `find*` reader replaces is such a fix: the question was fair, and the reader answers it without hiding other faults. So is a silent guard behind a gate another layer owns, which becomes a throw.

A fix that changes behaviour gets a spec first where one can be written, and its own commit.

### What it leaves alone

A change to what the player sees or can do, beyond a fault now surfacing. A change to the wire. A possible bug that could be a design decision. Those get a mark.

### Commits

One kind per commit, in this order where they apply:

1. Refiling and splits
2. Commentary and marks
3. Specs
4. Fixes, one per commit

### Before finishing

Run `pnpm test` and `pnpm validate` on the whole repo. A failure that was not there at the start is the audit's to explain.

## The human read

Read by file: source, colocated spec, and the marks in those files. Write the line the machine could not: why the module exists, in terms a reader outside this code would follow. Decide each mark: it closes as a fix, a comment worth keeping, or a deletion.
