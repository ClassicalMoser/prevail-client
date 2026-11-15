# Authoring components

What a player sees when making cards and armies: the form for each card kind, the army builder, and the card faces they preview.

Reads from application: `CardEditor` (for `CardEditorPage`), `ArmyBudgetProjection`, `ArmyCardAction`, `CardListMark`, `ArmyUnitBrowseQuery`, and the choice lists (`traitChoices`, `unitStatChoices`, `commandTypeChoices`, `maxCardModifiers`). The page passes in the editor; the form calls `updateDraft` or the setter it was handed. `AppNav` also reads `useAuth`.

## Where to look

A card editor page

- `CardEditorPage` — header, errors, form, and preview for any `CardEditor`
- `EditorToolbar`, `DraftErrorSummary`, `CardPreviewPanel` — its parts
- `CommandCardForm` (`command-cards/`) and `UnitCardForm` (`unit-cards/`) — one section file per group of fields

Shared field editors

- `RestrictionsEditor`, `ModifierListEditor` — used by both card kinds
- `UnitSupportEditor` and its variant fields — the command card's unit support

An army editor

- `ArmyEditorForm`, `ArmyNameControl` — the builder
- `army-card-browser`, `army-unit-browse-bar`, `army-card-list`, `army-card-actions` — the catalog and its row controls
- `army-composition-panel` — the budget and the notes

Card faces

- `PublishedCardFace`, `PublishedCardThumb`, `FaceDownCardThumb` — a card from its published SVG
- `AnchoredPublishedCardPreview` — an enlarged face beside an anchor, placed by `placeCardPreview`

The app bar

- `AppNav` — links, and sign in or out

## What stays out

- Saving and loading. The editor hook does that; these forms only read and write the draft.
- Validity. Messages come in as text.

## As it is now

- `AppNav` is a smart component inside a folder of forms.
