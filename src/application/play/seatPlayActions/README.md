# Seat play actions

What happens when the player clicks. A cell, a facing arrow, a card, a list button, Confirm, Undo: each becomes the next staged selection, or a player choice sent to the server.

`createSeatPlayActions` takes `SeatPlayActionsDeps` and returns `SeatPlayActions`, one handler per kind of click. It owns no state. The deps carry the accessors (`legalOptions`, `selection`, `gameState`), the `submit` that sends a choice, the narrow `submission` transitions (`lastAttempt`, `release`, `dismiss`), and `setSelection`. `useSeatPlaySession` builds the deps and owns the selection signal. No port is reached here.

## Where to look

Board clicks

- `createBoardActions` — `onCellClick`, `onFacingClick`; the cell text is read as a coordinate, and it throws if it is not one

Choices that submit at once

- `createChoiceListActions` — `onChoiceItem`
- `createCommitActions` — `onRefuseCommit`, `onChooseCardId`

Choices staged, then confirmed

- `createSetupActions` — `onSelectSetupUnit`
- `createIssueCommandActions` — `onSelectIssueCommand`, `onConfirmIssueCommand`, `onDoneIssuingCommands`
- `createMoveActions` — `onToggleBringCommander`
- `createRangedActions` — `onConfirmPerformRangedAttack`
- `createSupportActions` — `onSelectAssignUnitSupportCard`, `onConfirmAssignUnitSupport`
- `createRoutActions` — `onToggleRoutCard`

The draft and the rejection

- `createDraftActions` — `onUndo`, `onResetSelection`, `onRetryLastChoice`, `clearRejection`
- `unlockDraft` — a click on the draft stops the seat waiting on the last choice

## What stays out

- Solid. These are plain functions over accessors; `types.ts` imports only the `Accessor` type.
- Deciding what a click means. `@selection` does that (`handleCellClick`, `selectIssueCommand`, `buildIssueCommandSubmit`). Each handler reads the deps, calls it, and writes the result.
- Sending. `submit` is `submitPlayerChoice` in `../session`.

## As it is now

- `setSelection` in the deps is the selection signal's raw setter. DESIGN.md asks for a named writer.
- Handlers return quietly when `legalOptions()` or `gameState()` is undefined, instead of throwing.
