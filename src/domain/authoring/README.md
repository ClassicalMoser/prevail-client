# Authoring

Import as `@authoring`.

What the card editor and the army editor need to build a draft and to say whether it may be published or played: the empty card to start from, a stored card opened for editing, the rules schema's verdict, and the options an author chooses from. Army drafts are in [`army/`](./army/README.md), reached through this barrel.

Callers: `application/authoring/useCommandCardEditor`, `useUnitCardEditor`, and `useCardEditor` start and validate card drafts. `application/queries` (`commandCards`, `unitCards`) recover a stored card with `recoverCommandCardDraft` and `recoverUnitCardDraft`. `application/authoring/army/useArmyEditor` edits an army. The editor's controls in `interface` read the choice lists.

This layer imports `@utils` and `@gameState`. Whether a card or army is valid is the rules package's schema and composition rules. Here a draft is parsed against them, and the refusal is turned into words.

## Where to look

- A new card — `defaultCommandCardDraft`, `defaultUnitCardDraft`, `unitArtworkUrlFromInput`
- A stored card — `recoverCommandCardDraft`, `recoverUnitCardDraft`. A card the current schema rejects still opens, with messages
- Validation — `validateCardDraft` (messages, not Zod paths), `maxCardModifiers`
- Options a control offers — `commandSizeChoices`, `commandTypeChoices`, `supportTypeChoices`, `statModifierChoices`, `traitChoices`, `unitStatChoices`, `restrictionFilterChoices`, `unitTypeChoices`
- Names an author reads — `modifierName`, `signedModifierValue`, `removeChoiceName`, `gameModeLabel`
- Restrictions — `restrictionsWithFilter`, `restrictionsWithTrait`, `restrictionsWithUnitTypes`, `restrictionsWithInspirationRange`, `isRestrictionType`
- Armies — see [`army/`](./army/README.md)

## Conventions

- An edit returns a new draft. It does not change the one it was given.
- `recover*` never throws on a stored card the schema rejects. It returns the card and the messages.
- A choice list carries the rules value and its words, so a control yields a rules value and parses nothing.
