# Client audit

The author reads and comprehends every line of code in this repo. This file tracks that reading. The process is [`AUDIT_PROCESS.md`](../AUDIT_PROCESS.md); what is open across the repo is [`ASSESSMENT-2026-11-14.md`](../ASSESSMENT-2026-11-14.md).

Each scope has two boxes. **Scouted** means the machine pass is done: headers, in-body commentary, marks, specs tidied, committed. **Read** means the author has read it by file and decided its marks. A scope that changes after its read is reopened here with the date.

Below each scope, a stuck list holds the questions the read could not answer in its time limit. A stuck question closes as a comment, a fix, or a known hard spot.

An earlier conventions walk (closed 2026-10-02) covered every layer against the rules then written. It predates the fault and state-ownership rules in `DESIGN.md`, the commentary standard in `STYLE.md` and this workflow, so it does not count as a read here.

---

## Order

Dependency order: a module is read after what it imports.

1. Domain, in the order of [`domain/README.md`](./domain/README.md)
2. `ports`
3. Application, inner to outer
4. `infrastructure`
5. `interface`, primitives before pages
6. `composition`, `testing`

---

## Domain

- [ ] `utils/` (`@utils`) — scouted [ ] read [ ]
- [ ] `gameState/` (`@gameState`) — scouted [ ] read [ ]
- [ ] `authoring/` (`@authoring`) — scouted [ ] read [ ]
  - [ ] `army/`
- [ ] `cards/` (`@cards`) — scouted [ ] read [ ]
- [ ] `botVsBot/` (`@botVsBot`) — scouted [ ] read [ ]
- [ ] `stateViews/` (`@stateViews`) — scouted [ ] read [ ]
  - [ ] `playVisibility/`
- [ ] `selection/` (`@selection`) — scouted [ ] read [ ]
  - [ ] `core/`
  - [ ] `dispatch/`
  - [ ] `phases/` — `setup`, `issueCommand`, `move`, `ranged`, `support`, `commit`, `resolve`, `rout`
- [ ] `board/` (`@board`) — scouted [ ] read [ ]
- [ ] `hints/` (`@hints`) — scouted [ ] read [ ]
- [ ] `labels/` (`@labels`) — scouted [ ] read [ ]

## Ports

- [ ] `ports/` (`@ports`) — scouted [ ] read [ ]
  - [ ] `auth/`, `engine/`, `server/`, `play/`

## Application

- [ ] `gameState/` — scouted [ ] read [ ]
- [ ] `cards/` — scouted [ ] read [ ]
- [ ] `play/presentChoice/` — scouted [ ] read [ ]
- [ ] `play/labels/`, `play/stateViews/` — scouted [ ] read [ ]
- [ ] `play/session/` — scouted [ ] read [ ]
- [ ] `play/seatPlayActions/` — scouted [ ] read [ ]
- [ ] `play/viewMemos/` — scouted [ ] read [ ]
- [ ] `play/botVsBot/` — scouted [ ] read [ ]
- [ ] `authoring/` — scouted [ ] read [ ]
- [ ] `queries/` — scouted [ ] read [ ]
- [ ] Root: `bootstrap.ts`, `coreContext.tsx`, `authContext.tsx`, `serverPortsContext.tsx` — scouted [ ] read [ ]

## Infrastructure

- [ ] `auth/` — scouted [ ] read [ ]
- [ ] `server/` — scouted [ ] read [ ]
- [ ] `engineStorage/` — scouted [ ] read [ ]

## Interface

- [ ] Root primitives (`unit.tsx`, `statIcon.ts`, `facing-arrow-pad.tsx`, the re-export shims) — scouted [ ] read [ ]
- [ ] `lib/` — scouted [ ] read [ ]
- [ ] `components/` — scouted [ ] read [ ]
- [ ] `board/` — scouted [ ] read [ ]
- [ ] `pages/` — `home`, `cards`, `unit-cards`, `command-cards`, `armies` — scouted [ ] read [ ]
- [ ] `pages/play/` — scouted [ ] read [ ]
- [ ] `routes/` — scouted [ ] read [ ]

## Composition and testing

- [ ] `composition/` and `src/index.tsx` — scouted [ ] read [ ]
- [ ] `testing/` (`@testing`) — scouted [ ] read [ ]
