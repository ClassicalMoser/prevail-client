import type {
  BoardSpace,
  UnitFacing,
  UnitWithPlacement,
} from '@classicalmoser/prevail-rules/domain';

/**
 * One cell on the play board.
 * `space` and `pendingPlacements` are rules objects.
 * The other fields are UI state and are always present.
 */
interface PlayBoardCellView {
  space: BoardSpace;
  /** Setup placements staged on this cell and not yet on `space`. */
  pendingPlacements: readonly UnitWithPlacement[];
  highlight: 'legal' | 'selected' | 'preview' | 'none';
  facingPicker: boolean;
  enabledFacings: readonly UnitFacing[];
  /** Screen-reader name for the cell control. */
  accessibleName: string;
}

export type { PlayBoardCellView };
