import type {
  PlayerSide,
  UnitFacing,
} from '@classicalmoser/prevail-rules/domain';
import type { BoardUnitView } from '@application/gameState';
import type { CellHighlight } from '../selection';

/**
 * One token on the play board.
 * The chip is `BoardUnitView`. `pending` is the only field this view adds:
 * a setup placement staged on the cell and not yet on the published space.
 */
interface PlayBoardUnitView extends BoardUnitView {
  pending: boolean;
}

/**
 * What the board draws for one play cell.
 * Units are chips from `boardUnitView`. There is no `BoardSpace` on this value.
 * Highlight idle is `'none'`. `'preview'` is a hovered destination, not a selection mark.
 */
interface PlayBoardCellView {
  commanders: PlayerSide[];
  units: PlayBoardUnitView[];
  highlight: CellHighlight | 'preview' | 'none';
  facingPicker: boolean;
  enabledFacings: readonly UnitFacing[];
  /** Screen-reader name. The board reads this string and does not build another. */
  accessibleName: string;
}

export type { PlayBoardCellView, PlayBoardUnitView };
