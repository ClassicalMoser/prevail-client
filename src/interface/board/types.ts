/** Published unit card opened by hovering a token. Identity only, no rules object. */
// Held by `useUnitHover`; read by `BoardComponent`, which opens the card.
interface UnitHoverPreview {
  /** The unit type's card id. */
  id: string;
  /** The card version the board's unit was built from. */
  version: string;
  /** The unit type's name, for the preview's title. */
  name: string;
  /** Where the cell was on screen, so the card opens beside it. */
  rect: DOMRect;
}

export type { UnitHoverPreview };
