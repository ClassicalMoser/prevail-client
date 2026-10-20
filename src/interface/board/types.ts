import type { BoardUnitView, CellHighlight } from '@application';
import type {
  PlayerSide,
  UnitFacing,
} from '@classicalmoser/prevail-rules/domain';

/**
 * A chip the board can draw. `pending` is set by the play projection.
 * Home cells omit it. The unit component treats omission as published.
 */
interface BoardUnitViewProps extends BoardUnitView {
  /** Local pending placement (not yet committed on the server). */
  pending?: boolean;
}

/**
 * One painted cell. Home passes `BoardCellView`. Play passes `PlayBoardCellView`.
 * Both are chips, a name, and a highlight. Neither carries a `BoardSpace`.
 */
interface BoardCellViewProps {
  commanders: PlayerSide[];
  units: BoardUnitViewProps[];
  highlight?: CellHighlight | 'preview' | 'none';
  /** Show reusable eight-direction facing arrows for this cell. */
  facingPicker?: boolean;
  /** Facings enabled on the picker; omit for all eight. */
  enabledFacings?: readonly UnitFacing[];
  /** Screen-reader name from application. */
  accessibleName?: string;
}

/** Published unit card opened by hovering a token. Identity only, no rules object. */
interface UnitHoverPreview {
  id: string;
  version: string;
  name: string;
  rect: DOMRect;
}

export type { BoardCellViewProps, BoardUnitViewProps, UnitHoverPreview };
