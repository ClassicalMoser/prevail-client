# Hints

Import as `@hints`.

The line the rail shows under a choice: what the player is waiting for, or what to click next. Each hint reads the legal options and the staged selection and returns a sentence, or `undefined` when it has nothing to say.

Callers: the choice presenters in `application/play/presentChoice/kinds` (`presentCommitChoice`, `presentIssueCommandChoice`, `presentMoveChoice`, `presentRangedChoice`, `presentRoutChoice`, `presentSupportChoice`) call the hint for their choice. `application/play/viewMemos/seatStatusMemo` and `PlayHeader` call `waitHint` when no choice is owed.

This layer imports `@utils`, `@gameState`, `@stateViews`, and `@selection`. It words the draft. It does not stage it, and it does not say what is legal.

## Where to look

- Waiting on the other side — `waitHint` (the other seat is choosing a card or resolving a command)
- Staging on the board — `boardProgressHint` for issue, move, and ranged drafts
- A commit — `commitHint`
- Rout — `routDiscardHint`
- Support — `assignUnitSupportHint`
- Standing instruction — `choiceInstruction`
- The live region — `tableAnnouncement` (with `seatTurnLine`, `rejectionNotice`, `roundPhaseLabel`, `endSentence`)

## Conventions

- A hint answers `undefined` when its choice is not the active one. The presenter tries its own and shows nothing otherwise.
