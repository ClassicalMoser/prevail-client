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

Two things to check before opening a scope:

- Do the module names describe the game or the player's view of it, or only a path through state? A scope of the second kind will yield a design finding rather than comprehension; mark it rather than grinding.
- How many local helpers are defined in more than one of its specs? Specs that share no vocabulary give no second reading cheaper than the first.

[`src/AUDIT.md`](./src/AUDIT.md) is the index of scopes and where each stands.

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

Commentary is the point of the pass.

**Never overwrite.** Existing commentary is authored. Do not remove, shorten, or rewrite it; where it looks wrong, leave it and mark it.

**A change keeps its own comments true.** The never-overwrite rule protects meaning someone wrote; it does not keep a description of code that has since changed. A commit that changes what code does rewrites the comments describing that behaviour, in the same commit. Do not leave the old comment standing with a `TODO(wrong)` beside it. That mark is for when the right behaviour is in question, not for a comment the change itself made stale.

Where a comment is missing, write one, following [`STYLE.md`](./STYLE.md). It will be clarified later; absent is worse than approximate. Every function, component, hook and struct gets a header. What is thinnest is in-body commentary: add the line that says why the check is there.

A comment traces the code to what it serves and makes that link obvious. Code that only reaches through state still serves something. `reads the phase, then its resolution, then the engagement` is accurate, but a reader needs to know which engagement this finds and what the rail does with it.

A comment must match the check the code makes. Run `pnpm check:commentary` before and after a scope to see where it stands; the number informs the read and is never the aim.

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

### Duplication

An ad-hoc walk, label or decision that repeats a shared helper is a finding. Search the whole repository, and the rules package, for the helper; do not rely on the names in scope. Mark the duplicate in production code and do not replace it. Two definitions can look the same and differ on whether they throw or what they answer for an absence; say which ones you compared and how.

Duplicated test helpers are the exception. Those are extracted, not marked.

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

Read by file: source, colocated spec, and the marks in those files. Do not read by commit or by walking a findings list first.

Write the line the machine could not: why the module exists, in terms a reader outside this code would follow. The finding is a module whose reason you cannot state simply, or whose only statable reason is a path through another type. Say that in place of the reason.

Decide each mark in the file: it closes as a fix, a comment worth keeping, or a deletion. Change production code only where the implementation is wrong.

Set a time limit for a file that will not open. When it runs out, write the specific question you cannot answer in the scope's stuck list in [`src/AUDIT.md`](./src/AUDIT.md), and move on. A stuck question closes as a comment, a fix, or a known hard spot. An empty stuck list after a slow scope is a symptom, not a clean bill.

When a scope's read is done, record it in [`src/AUDIT.md`](./src/AUDIT.md) with the date. A scope that changes after its read is reopened there.
