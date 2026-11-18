import type {
  PlayerSide,
  UnitFacing,
} from '@classicalmoser/prevail-rules/domain';
import type { BoardUnitView } from '@gameState';
import type { CellHighlight } from '@selection';

/**
 * What the board draws for one cell, at every table: a seat, a bot-vs-bot
 * watch, the home page's game. Built only by `paintBoardCells`; read by the
 * interface's board. There is no `BoardSpace` on this value.
 * Highlight idle is `'none'`. `'preview'` is a hovered destination, not a selection mark.
 */
interface BoardCellView {
  /** The commanders standing here; they take no room of their own (§2.2.2). */
  commanders: PlayerSide[];
  /** The unit chips: published occupants first, then staged setup placements. */
  units: BoardUnitView[];
  /** What the cell shows for the seat's selection; `'preview'` is hover only. */
  highlight: CellHighlight | 'preview' | 'none';
  /** Whether the cell offers the choice of facing now. */
  facingPicker: boolean;
  /** The facings the picker may offer; empty unless `facingPicker`. */
  enabledFacings: readonly UnitFacing[];
  /** A melee or engagement is being resolved in this space now (§4.4, §6.1). */
  fighting: boolean;
  /** Screen-reader name. The board reads this string and does not build another. */
  accessibleName: string;
}

export type { BoardCellView };
