import type {
  Coordinate,
  UnitFacing,
} from '@classicalmoser/prevail-rules/domain';
import type {
  CardHighlight,
  CellHighlight,
  PlayHighlights,
} from './types/playHighlights';

/**
 * The highlights one phase handler writes into on the way to a
 * `PlayHighlights`.
 * `computeHighlights` makes one, passes it to the `apply*Highlights` for the
 * choice, and finalizes it. A handler writes it; nothing reads it until then.
 */
interface HighlightDraft {
  /**
   * Board cells to light, by coordinate: a legal pick, one already staged, or
   * an exposed unit.
   */
  cells: Partial<Record<Coordinate, CellHighlight>>;
  /** Command cards to light, by card id. */
  cardIds: Partial<Record<string, CardHighlight>>;
  /**
   * Cells that show the facing arrows, so the player chooses a facing there.
   */
  facingPickerCells: Set<Coordinate>;
  /**
   * The arrows each picker cell offers; a cell with none listed offers all
   * eight.
   */
  facingPickerFacings: Partial<Record<Coordinate, readonly UnitFacing[]>>;
}

/**
 * A draft with nothing lit. `computeHighlights` starts every call from it, so
 * no choice inherits another's cells.
 */
function emptyHighlightDraft(): HighlightDraft {
  // Nothing is lit until a handler marks a cell, card or picker.
  return {
    cells: {},
    cardIds: {},
    facingPickerCells: new Set(),
    facingPickerFacings: {},
  };
}

/**
 * The finished highlights the board and hand read, from a handler's draft.
 * Called once at the end of `computeHighlights`.
 */
function finalizeHighlights(draft: HighlightDraft): PlayHighlights {
  // The board and hand get the draft's four maps as read-only highlights.
  return {
    cells: draft.cells,
    cardIds: draft.cardIds,
    facingPickerCells: draft.facingPickerCells,
    facingPickerFacings: draft.facingPickerFacings,
  };
}

export { type HighlightDraft, emptyHighlightDraft, finalizeHighlights };
