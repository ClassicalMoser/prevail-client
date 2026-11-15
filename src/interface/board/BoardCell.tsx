import type { UnitFacing } from '@classicalmoser/prevail-rules/domain';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { BoardCellBody } from './BoardCellBody';
import { boardCellClass } from './boardCellClass';
import type { BoardCellViewProps, BoardUnitViewProps } from './types';

/**
 * One grid cell. A facing picker is a div, because the arrows are buttons
 * and a button cannot contain buttons. Every other cell is a button.
 * The accessible name is the string the projection already built.
 */
// The player sees one square of the board and clicks it to choose a cell, a
// destination or a unit. Mounted by `BoardComponent`, once per coordinate; it
// reads its own cell from `cells()` so a change repaints one cell. TODO(wrong):
// every cell is its own tab stop, so a keyboard player tabs through the whole
// grid to reach a move (UI.md Input: Tab order follows reading order; a grid
// wants one stop and arrow keys, or a roving tabindex). TODO(wrong): a
// `<button>` is rendered even when `onCellClick` is absent (the tutorial, a
// bot-vs-bot watch, a finished game), so watch-only boards offer controls that
// do nothing. TODO(wrong): the facing-picker cell is a `<div>` with
// `aria-label`, which a screen reader drops (UI.md ARIA: `aria-label` goes on
// an interactive element or a landmark).
function BoardCell(props: {
  /** The cell's address as the board keys it, such as `C-4`. */
  coordinate: string;
  /** All painted cells; this one reads its own entry. */
  cells: Accessor<Readonly<Partial<Record<string, BoardCellViewProps>>>>;
  /** The player chose this cell; absent where the board is only watched. */
  onCellClick?: (coordinate: string) => void;
  /** The player chose a facing in this cell's picker. */
  onFacingClick?: (coordinate: string, facing: UnitFacing) => void;
  /** The pointer or focus is on this cell, so a move may be previewed. */
  onMovePreview?: (coordinate: string) => void;
  /** The pointer or focus left, so the preview ends. */
  onMovePreviewEnd?: () => void;
  /** Open the unit's card after the hover delay. */
  showUnitHover: (unit: BoardUnitViewProps, el: HTMLElement) => void;
  /** Close or cancel the unit's card. */
  clearUnitHover: () => void;
}): JSX.Element {
  // Read through the accessor, so only this cell repaints when its view
  // changes.
  const cellView = (): BoardCellViewProps | undefined => {
    const view = props.cells()[props.coordinate];

    // The cell's painted view, or nothing before the first projection.
    return view;
  };
  const cellClass = (): string => {
    const cell = boardCellClass(cellView());

    // The classes for the tile, the wash and the frame.
    return cell;
  };
  const cellName = (): string => {
    // The name was built in domain; an unprojected cell is announced as blank.
    const name = cellView()?.accessibleName ?? '';

    // The string a screen reader speaks for the cell.
    return name;
  };
  // The token is rotated and must not be the click target.
  // A transformed child of the cell button drops the click.
  // Pointer enters: the unit's card is scheduled and the move is previewed.
  const enterCell = (el: HTMLElement): void => {
    const unit = cellView()?.units[0];
    if (unit !== undefined) {
      props.showUnitHover(unit, el);
    }
    props.onMovePreview?.(props.coordinate);
  };
  // Pointer leaves: any card and preview are dropped, so none outlives it.
  const leaveCell = (): void => {
    props.clearUnitHover();
    props.onMovePreviewEnd?.();
  };

  return (
    <Show
      when={cellView()?.facingPicker === true}
      fallback={
        <button
          type="button"
          class={cellClass()}
          aria-label={cellName()}
          onClick={() => props.onCellClick?.(props.coordinate)}
          onMouseEnter={(event) => {
            enterCell(event.currentTarget);
          }}
          onMouseLeave={leaveCell}
          // Focus previews a move as hover does, so the keyboard sees what the
          // pointer sees. The unit's card is not opened on focus. TODO(wrong):
          // the unit preview is hover-only (UI.md Input: nothing reachable only
          // by hover); focus shows the move preview but not the card.
          onFocus={() => props.onMovePreview?.(props.coordinate)}
          onBlur={() => props.onMovePreviewEnd?.()}
        >
          <BoardCellBody
            cell={props.coordinate}
            view={cellView}
            onFacingClick={props.onFacingClick}
          />
        </button>
      }
    >
      {/* Nested facing buttons cannot live inside a <button>. */}
      <div
        class={cellClass()}
        aria-label={cellName()}
        onMouseEnter={(event) => {
          enterCell(event.currentTarget);
        }}
        onMouseLeave={leaveCell}
      >
        <BoardCellBody
          cell={props.coordinate}
          view={cellView}
          onFacingClick={props.onFacingClick}
        />
      </div>
    </Show>
  );
}

export { BoardCell };
