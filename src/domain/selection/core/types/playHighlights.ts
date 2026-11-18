import type {
  Coordinate,
  UnitFacing,
} from '@classicalmoser/prevail-rules/domain';

/** How a card is lit: a pick the rules allow, or a pick already in the draft. */
type CardHighlight = 'legal' | 'selected';

/**
 * How a cell is lit: as a card is, or as a unit left exposed: one the support
 * check has not yet given a place, which routs if it gets none (§10.4.4).
 */
type CellHighlight = CardHighlight | 'exposed';

/**
 * Everything the table lights for the current choice and draft. Built by
 * `computeHighlights`; read by `boardCellsMemo` and the hand and rail memos.
 */
interface PlayHighlights {
  /** Board cells lit, by coordinate. */
  cells: Readonly<Partial<Record<Coordinate, CellHighlight>>>;
  /** Cells that should show the eight-direction facing picker. */
  facingPickerCells: ReadonlySet<Coordinate>;
  /** Allowed facings per picker cell (omit / empty = all eight). */
  facingPickerFacings: Readonly<
    Partial<Record<Coordinate, readonly UnitFacing[]>>
  >;
  /** Command card ids highlighted as legal / selected. */
  cardIds: Readonly<Partial<Record<string, CardHighlight>>>;
}

export type { CardHighlight, CellHighlight, PlayHighlights };
