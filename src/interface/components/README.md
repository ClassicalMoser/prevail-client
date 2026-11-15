# Components

The pieces every page is built from: buttons, fields, notices, page frames, tabs, and the card lists and editor forms. They draw what they are given and call back with what the player did.

Behavior comes from Kobalte where a widget needs it. Looks are Tailwind classes using the tokens in `app.css`. See [`../../../UI.md`](../../../UI.md) and [`../../../MATERIALS.md`](../../../MATERIALS.md).

Reads from application: pure helpers and choice lists (`traitChoices`, `cardListHeading`, `armyDisplayName`) and view types (`CardListMark`, `ArmyBudgetProjection`, `CardEditor`). One component, `AppNav`, calls `useAuth`.

## Where to look

Controls

- `Button` and `buttonVariants`, `Input`, `Select`, `Checkbox`, `Combobox` and `MultiCombobox`, `NumberField`
- `Fieldset`, `FormSection`, `FormField` — grouping and labels

Frames and feedback

- `Page`, `PageHeader`, `BackLink`, `TableTop` — the page frame and its heading
- `Card` and its parts — a surface
- `Notice`, `NoticeList` — a message in a tone
- `FolioTabs` and `CARD_KIND_DYES` — tabs and the dye for each card kind
- `Separator`

Card lists

- `card-browser/` — `CardList`, `CommandCardBrowseBar`, and the filter menu. It draws rows from the marks application gives it.

Card and army authoring

- `authoring/` — editor forms and card faces. Has its own README.

## What stays out

- Queries and mutations. A page calls them and passes the result in.
- Rules. A component never reads a `BoardSpace` or a legal option.
- Routing, except `Page` and `AppNav`, which render a router `Link`.

## As it is now

- `Combobox`, `MultiCombobox`, `NumberField`, `Fieldset`, and `FormSection` are not in `index.ts`; the authoring forms import them by path.
- `../README.md` calls `components/` presentational. `AppNav` reads `useAuth`.
