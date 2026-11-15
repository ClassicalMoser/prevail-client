# Authoring

The editors for cards and armies: a local draft the player changes, checked and saved to the server.

State owned here: each editor hook keeps its own signals (`draft`, `validationErrors`, the preview, and for armies the mode lens). Each hook writes only its own. Card drafts are also parked in a module-level `createCardEditorSessions` store per card kind, so leaving the page does not lose edits. Ports reached: only through `../queries` (`useCommandCards`, `useUnitCards`, `useArmies`). Draft rules are in `@authoring`.

## Where to look

Edit a card

- `useCardEditor` — one editor for any kind of card; the kind supplies a `CardEditorKind`
- `useCommandCardEditor`, `useUnitCardEditor` — the two kinds
- `createCardEditorSessions` — drafts by card id, one store per kind

When is a card loading, and what went wrong

- `cardEditorIsLoading`, `cardEditorLoadError`, `publishedCardFace` — pure decisions with a spec
- `findCardListItem` — the catalog row for an id

Edit an army (`army/`)

- `useArmyEditor` — load one owned army, hold the draft, validate shape, save
- Re-exports from `@authoring`: `validateArmyShape`, `validateArmyForMode`, `armiesForMode`, `armiesInNoMode`, `armyCardAction`, `armyCompositionNotes`

Choices for form fields

- `index.ts` re-exports `unitStatChoices`, `traitChoices`, `commandTypeChoices`, `restrictionFilterChoices`, and similar from `@authoring`, for the interface to render.

## What stays out

- Card and army validity. `validateCardDraft` and the schemas decide; the hook shows `messages`.
- Fetching. A hook calls a query or mutation from `../queries`, never a port directly.
- Rendering. The editor pages in `@interface` read the accessors.

## As it is now

- `cardEditorLoad.ts` holds pure functions inside application. They are specced but belong beside the other pure draft rules.
- The `cards/` folder next to this one holds `cardsAbsentFromCurrent`, also pure.
- `useCardEditor` keeps a preview error as its own signal, and takes a save failure from the `publish` mutation's state.
