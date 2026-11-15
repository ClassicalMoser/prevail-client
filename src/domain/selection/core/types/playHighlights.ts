import type { UnitFacing } from '@classicalmoser/prevail-rules/domain';

/**
 * How a cell or card is lit: a pick the rules allow, or a pick already in the
 * draft.
 */
type CellHighlight = 'legal' | 'selected';

/**
 * Everything the table lights for the current choice and draft. Built by
 * `computeHighlights`; read by `boardCellsMemo` and the hand and rail memos.
 */
interface PlayHighlights {
  /** Board cells lit, by coordinate. */
  cells: Readonly<Partial<Record<string, CellHighlight>>>;
  /** Cells that should show the eight-direction facing picker. */
  facingPickerCells: ReadonlySet<string>;
  /** Allowed facings per picker cell (omit / empty = all eight). */
  facingPickerFacings: Readonly<Partial<Record<string, readonly UnitFacing[]>>>;
  /** Command card ids highlighted as legal / selected. */
  cardIds: Readonly<Partial<Record<string, CellHighlight>>>;
}

export type { CellHighlight, PlayHighlights };
