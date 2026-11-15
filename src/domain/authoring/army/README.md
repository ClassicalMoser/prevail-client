# Army drafts

Reached through the `@authoring` barrel.

What the army editor and the armies list ask of an army: what it costs, which mode it satisfies, which unit and card buttons may act, and what the roster shows. A mode is a lens on the army. It is not stored on it.

Callers: `application/authoring/army/useArmyEditor` applies the edits, builds the budget, and decides when the draft may be saved. `ArmiesPage` and `PlayLobbyPage` in `interface` list armies by mode, through `application`. The roster and browser components in `interface/components/authoring/armies` show the notes and the filtered units and cards.

It imports the rules package for `armyCompositionByMode` and the schemas. The mode's limits are the rules'. This folder reads them, it does not restate them.

## Where to look

- Validation — `validateArmyShape` (before a mode is chosen), `validateArmyForMode`, `armiesForMode`, `armiesInNoMode`
- Cost and limits — `projectArmyBudget`, `armyBudgetIsMet`, `armyCompositionNotes`, `maxCommandCardsForMode`, `maxCopiesForUnit`, `canAddUnitType`, `canAddCommandCard`, `compositionRules`
- Edits — `armyWithName`, `armyWithUnitCount`, `armyWithoutUnit`, `armyWithCommandCard`, `armyWithoutCommandCard`
- Button state — `armyCardAction` (`unitCardAction`, `commandCardAction`): the count, `canIncrease`, and the button names
- Modes — `armyLensModes` (every mode but the tutorial), `isArmyLensMode`, `isGameModeName`
- The unit browser — `browseArmyUnits`, `openArmyUnitBrowse`, `armyUnitBrowseActiveLabels`, `armyUnitBrowseFiltersCleared`, `armyUnitRosterChoices`, `armyUnitSortChoices`

## Conventions

- An edit returns a new army, or `undefined` when the mode refuses it. The caller then leaves the draft alone.
- A mode's absent cap is `undefined` here. The rules' `null` stays on the rules object.
- A button's name carries its unit or card, so a list of them is not "Add, Add, Add".
