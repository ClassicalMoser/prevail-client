# Selection

Import as `@selection`.

The seat's staged draft of a choice: what a click on a cell or a facing arrow does, which cells and cards light up, what the confirm button would send, and what undo takes back. The rules package says which choice is owed and what is legal. This layer holds the player's picks on the way to one `PlayerChoiceEvent`.

Callers: `application/play/seatPlayActions` (`boardActions`, `setupActions`, `issueCommandActions`, `moveActions`, `rangedActions`, `routActions`, `supportActions`, `commitActions`, `draftActions`) turn a click into the next `SeatSelection`, and submit the event when a handler returns one. `application/play/viewMemos` (`boardCellsMemo`, `choiceItemsMemo`, `choiceGatesMemo`, `handCardsMemo`) read highlights, list items, and confirm gates. `application/play/session` (`useSeatPlaySession`, `seatSelectionSync`, `submitPlayerChoice`) reads the legal options, resets the draft when they change, and has the rules check the choice before it is sent.

This layer imports `@utils`, `@gameState`, and `@stateViews`. Legality, validation of the move, and the engine's next event stay in `prevail-rules`. A handler stages picks from the options it is given and does not check them again.

## Where to look

- `core/` — the draft and its parts: `SeatSelection` (idle, setup, moveUnit, issueCommand, performRangedAttack, routDiscard, assignUnitSupport), `emptySelection`, `PlayHighlights`, `ChoiceListItem`, `CellClickResult`, and `rulesAccept`, which asks the rules whether a built choice would be accepted
- `dispatch/` — one function per question the page asks, each switching on the choice type: `selectionForOptions`, `handleCellClick`, `handleFacingClick`, `computeHighlights`, `choiceListItems`, `undoStagedSelection`, `hasStagedUndo`, `resetStagedSelection`, `realignSelection` (the draft that fits a changed choice, or the same one), `clickableUnitCoordinates`, `legalOptionsForSeat`
- `phases/` — the work for each kind of choice, one folder each: `setup`, `issueCommand` (its own [README](./phases/issueCommand/README.md)), `move`, `ranged`, `support`, `rout`, `commit`, `resolve` (card, melee, retreat, rally lists)
- `handCardsFromState` — the cards in a side's hand that this view can see

## Conventions

- A phase folder names its files by what they do: `initialSelection`, `handle*Click`, `apply*Highlights`, `undo*`, `build*Submit`. Whether a built choice may be sent is the rules' to say (`rulesAccept`). A choice with no staging, such as a commit, has only the highlights and the list items.
- A click handler returns a `CellClickResult`: the next selection, and a submit event only when that click completes the choice. A choice that needs a confirm button builds its event in a `build*Submit`.
- `legalOptionsForSeat` answers `undefined` when no choice is owed to this seat, and drops the engine's `null`. A throw from a rules `get*` inside a click handler is a fault and reaches the page.
