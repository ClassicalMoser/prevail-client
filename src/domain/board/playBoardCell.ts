import type {
  PlayerSide,
  UnitFacing,
} from '@classicalmoser/prevail-rules/domain';
import type { BoardUnitView } from '@gameState';
import type { CellHighlight } from '@selection';

/**
 * One token on the play board.
 * The chip is `BoardUnitView`. `pending` is the only field this view adds:
 * a setup placement staged on the cell and not yet on the published space.
 */
interface PlayBoardUnitView extends BoardUnitView {
  /** True for a setup placement staged on this cell and not yet published (§3.5.1). */
  pending: boolean;
}

/**
 * What the board draws for one play cell.
 * Units are chips from `boardUnitView`. There is no `BoardSpace` on this value.
 * Highlight idle is `'none'`. `'preview'` is a hovered destination, not a selection mark.
 */
interface PlayBoardCellView {
  /** The commanders standing here; they take no room of their own (§2.2.2). */
  commanders: PlayerSide[];
  /** The unit chips: published occupants first, then staged setup placements. */
  units: PlayBoardUnitView[];
  /** What the cell shows for the seat's selection; `'preview'` is hover only. */
  highlight: CellHighlight | 'preview' | 'none';
  /** Whether the cell offers the choice of facing now. */
  facingPicker: boolean;
  /** The facings the picker may offer; empty unless `facingPicker`. */
  enabledFacings: readonly UnitFacing[];
  /** Screen-reader name. The board reads this string and does not build another. */
  accessibleName: string;
}

export type { PlayBoardCellView, PlayBoardUnitView };
