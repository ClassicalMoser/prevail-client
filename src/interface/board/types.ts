import type { BoardUnitView, CellHighlight } from '@application';
import type {
  PlayerSide,
  UnitFacing,
} from '@classicalmoser/prevail-rules/domain';

/**
 * A chip the board can draw. `pending` is set by the play projection.
 * Home cells omit it. The unit component treats omission as published.
 */
// Written by application's play-board projection; read by `BoardCellBody`,
// which hands it to `UnitComponent`.
interface BoardUnitViewProps extends BoardUnitView {
  /** Local pending placement (not yet committed on the server). */
  pending?: boolean;
}

/**
 * One painted cell. Home passes `BoardCellView`. Play passes `PlayBoardCellView`.
 * Both are chips, a name, and a highlight. Neither carries a `BoardSpace`.
 */
// Written by application (`projectBoardCells`, the play-board projection); read
// by `BoardCell`, `BoardCellBody` and `boardCellClass`.
interface BoardCellViewProps {
  /** Sides whose commander stands here (§2.2.2). Drawn as small icons. */
  commanders: PlayerSide[];
  /** The tokens in the cell: none, one, or an engaged pair (§2.2.1). */
  units: BoardUnitViewProps[];
  /** What the cell is for in the player's selection; colours the wash. */
  highlight?: CellHighlight | 'preview' | 'none';
  /** Show reusable eight-direction facing arrows for this cell. */
  facingPicker?: boolean;
  /** Facings enabled on the picker; omit for all eight. */
  enabledFacings?: readonly UnitFacing[];
  /** Screen-reader name from application. */
  accessibleName?: string;
  /** A melee or engagement is being resolved in this space now. */
  fighting?: boolean;
}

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

export type { BoardCellViewProps, BoardUnitViewProps, UnitHoverPreview };
