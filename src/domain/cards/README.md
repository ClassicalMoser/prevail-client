# Cards

Import as `@cards`.

What the card browser and the army card list show of a card: which command cards pass the filters, in what order, and the marks and captions on a row. A command card is shown by initiative, commit, cost, command, round effect, and support. A unit card is shown by traits, eight stats, limit, and cost.

Callers: `CardBrowserPage` and `army-card-browser` filter and sort with `browseCommandCards`. `command-card-browse-bar` offers the filter choices. `army-card-list` and `card-list-row` draw the marks. `army-composition-panel` orders an army's cards.

This layer imports `@utils`, `@gameState`, and `@authoring` (for `modifierName`, `signedModifierValue`, and the labelled `statModifierChoices` and `traitChoices`). It reads cards but does not decide which may join an army. That is `@authoring`.

## Where to look

- Filter and sort — `browseCommandCards`, `openCommandCardBrowse`, `commandCardsInInitiativeOrder`
- The filter bar — `commandCardBrowseActiveLabels`, `commandCardBrowseFiltersCleared`, and the `commandCard*Choices` and `commandCard*FromInput` pairs: initiative, command, commit, support, trait, sort
- Choices narrowed by an army — `commandCardTraitChoicesForUnits`, `commandCardUnitChoicesForUnits`, `commandCardUnitTypeFromInput`
- A row — `commandCardListMarks`, `unitCardListMarks`, `cardListHeading`, `cardListStats`, `cardListStatName`
- A caption under a face — `commandCardFaceDetail`, `unitCardFaceDetail`

## Conventions

- A `*FromInput` takes a control's string and returns the typed value, or `undefined` when it is not one. A control never parses.
- Ties in a sort break by name, so the order is stable.
