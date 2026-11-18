# Game state

Import as `@gameState`.

Plain readings of a `GameState` or of one of its values: whose side is this in words, what is the phase called, is the game ending, what is on this cell. The same words serve a seat and a spectator.

Callers: `application/gameState/projections` builds the page's phase, outcome, and initiative lines and the board cells from them. `application/play/botVsBot/useBotVsBotTable` does the same for a watch. `selection` and `stateViews` use `unitKey` to name a unit. The interface reaches the labels (`playerSideLabel`, `phaseLabel`, `unitFacingLabel`) through `application`.

This layer imports `@utils` only. It reads the rules package for state and types. It does not decide what is legal and it holds no state.

## Where to look

- Sides and initiative — `playerSideLabel`, `initiativeLabel`, `commandersClusterLabel`
- Phase — `phaseLabel`, from the rules' phase state and `getSubstepsInProgress` (`none` before play starts); `substepLabel`
- Outcome — `gameOutcomeFromState` (`ongoing`, `ending`, `finished`), `gameOutcomeHeadline`, `gameOutcomeDetail`
- A unit — `unitKey` (side, type, instance), `unitInstanceLabel`, `unitMarkTemplate`
- Facing — `unitFacingLabel`, `unitFacings` (the rules' list)
- A board token — `boardUnitView`, `boardSpaceUnits` (a space's tokens), `boardCellAccessibleName`, `boardCoordinateLabel`. The cell is `@board`'s

## Conventions

- A reading takes a state or a value and returns a value. An absent game is an ordinary answer (`ongoing`, an empty string), not a throw.
- The enum key stays in the rules types. A label is made here.
