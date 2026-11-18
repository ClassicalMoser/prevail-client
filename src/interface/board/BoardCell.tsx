import type {
  Coordinate,
  UnitFacing,
} from '@classicalmoser/prevail-rules/domain';
import { createEffect, createMemo, on, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { turnFacing } from '@application';
import { inspectAttributes } from '@interface/lib';
import type { BoardCellView, BoardUnitView, FacingTurn } from '@application';
import { BoardCellBody } from './BoardCellBody';
import { boardCellClass } from './boardCellClass';

/**
 * One grid cell, a `gridcell` of the board's grid. A facing picker is a div,
 * because the arrows are buttons and a button cannot contain buttons. A cell on
 * a board that is only watched (no `onCellClick`) is a div too, because it has
 * nothing to do: it is a named, focusable gridcell that arrow keys reach, as
 * a read-only grid is in the WAI-ARIA pattern, and not a button that does
 * nothing. Every other cell is a button inside its gridcell. Either way the focusable element
 * carries `data-cell`, and only the cell the board names as its tab stop is
 * tabbable (a roving tabindex); the board's arrow keys move between cells.
 * The accessible name is the string the projection already built.
 */
// The player sees one square of the board and clicks it to choose a cell, a
// destination or a unit. Mounted by `BoardComponent`, once per coordinate; it
// reads its own cell from `cells()` so a change repaints one cell.
function BoardCell(props: {
  /** The cell's address as the board keys it, such as `C-4`. */
  coordinate: Coordinate;
  /** All painted cells; this one reads its own entry. */
  cells: Accessor<Readonly<Partial<Record<Coordinate, BoardCellView>>>>;
  /** The one cell that is in the Tab order; the rest are reached by arrow keys. */
  tabStop: Accessor<string | undefined>;
  /** Whether focus was last in this cell, so it can be given back to it. */
  hadFocus: (coordinate: Coordinate) => boolean;
  /** The player chose this cell; absent where the board is only watched. */
  onCellClick?: (coordinate: Coordinate) => void;
  /** The player chose a facing in this cell's picker. */
  onFacingClick?: (coordinate: Coordinate, facing: UnitFacing) => void;
  /** The pointer or focus is on this cell, so a move may be previewed. */
  onMovePreview?: (coordinate: Coordinate) => void;
  /** The pointer or focus left, so the preview ends. */
  onMovePreviewEnd?: () => void;
  /** Open the unit's card after the hover delay. */
  showUnitHover: (unit: BoardUnitView, el: HTMLElement) => void;
  /** Close or cancel the unit's card. */
  clearUnitHover: () => void;
}): JSX.Element {
  // Read through the accessor, so only this cell repaints when its view
  // changes.
  const cellView = (): BoardCellView | undefined => {
    const view = props.cells()[props.coordinate];

    // The cell's painted view, or nothing before the first projection.
    return view;
  };
  // A cell is a plain, named gridcell when it holds the facing arrows or when
  // the board is only watched; otherwise it is a button.
  const plain = createMemo((): boolean => {
    const isPlain =
      cellView()?.facingPicker === true || props.onCellClick === undefined;

    // True when the cell is a div, false when it is a button.
    return isPlain;
  });
  const cellClass = (): string => {
    const cell = boardCellClass(cellView(), !plain());

    // The classes for the tile, the wash and the frame.
    return cell;
  };
  const cellName = (): string => {
    // The name was built in domain; an unprojected cell is announced as blank.
    const name = cellView()?.accessibleName ?? '';

    // The string a screen reader speaks for the cell.
    return name;
  };
  // A cell with a unit shows that unit's card to the inspect layer (hold
  // Alt), as a card face does.
  const unitCard = (): Record<string, string> => {
    const unitType = cellView()?.units[0]?.unit.unitType;
    const marks =
      unitType === undefined
        ? {}
        : inspectAttributes({
            kind: 'unit',
            id: unitType.id,
            version: unitType.version,
            name: unitType.name,
          });

    // The marks, or none for an empty cell.
    return marks;
  };
  // Only the board's tab stop is tabbable; the others are focusable by script,
  // so the board's arrow keys can land on them.
  const tabIndex = (): number => {
    const index = props.tabStop() === props.coordinate ? 0 : -1;

    // 0 puts the cell in the Tab order, -1 keeps it out.
    return index;
  };
  // The focusable element, whichever the cell is now.
  let cellElement: HTMLElement | undefined;
  // When the facing picker opens or closes, the element that held focus (the
  // cell's button, or the arrow the player chose) is removed and focus falls to
  // `<body>`. If it was in this cell, the cell's new element takes it back.
  createEffect(
    on(
      () => cellView()?.facingPicker === true,
      () => {
        const active = document.activeElement;
        const lost = active === null || active === document.body;
        if (lost && props.hadFocus(props.coordinate)) {
          cellElement?.focus();
        }
      },
      { defer: true },
    ),
  );
  // Q and E turn the facing picker: focus goes to the next legal dart
  // anticlockwise or clockwise, from the dart that has it, or from north when
  // the cell itself has it. Enter on the dart chooses it, as a click does.
  const turnPicker = (event: KeyboardEvent): void => {
    const keys: Partial<Record<string, FacingTurn>> = {
      q: 'anticlockwise',
      e: 'clockwise',
    };
    const way = keys[event.key.toLowerCase()];
    const view = cellView();
    if (
      way === undefined ||
      view?.facingPicker !== true ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    ) {
      return;
    }
    const legal = view.enabledFacings;
    const from = legal.find(
      (facing) =>
        event.target instanceof HTMLElement &&
        event.target.dataset.facing === facing,
    );
    const next = turnFacing(from, way, legal);
    if (next === undefined) {
      return;
    }
    event.preventDefault();
    cellElement?.querySelector<HTMLElement>(`[data-facing="${next}"]`)?.focus();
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
      when={plain()}
      fallback={
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a `td` would not take `display: contents` inside a div grid
        <div role="gridcell" class="contents">
          <button
            type="button"
            ref={(element) => {
              cellElement = element;
            }}
            data-cell={props.coordinate}
            {...unitCard()}
            tabIndex={tabIndex()}
            class={cellClass()}
            aria-label={cellName()}
            onClick={() => props.onCellClick?.(props.coordinate)}
            onMouseEnter={(event) => {
              enterCell(event.currentTarget);
            }}
            onMouseLeave={leaveCell}
            // Focus previews a move as hover does, so the keyboard sees what the
            // pointer sees. The unit's card is not opened on focus.
            // TODO(wrong): the unit preview is hover-only (UI.md Input: nothing reachable only by hover); focus shows the move preview but not the card.
            onFocus={() => props.onMovePreview?.(props.coordinate)}
            onBlur={() => props.onMovePreviewEnd?.()}
          >
            <BoardCellBody
              cell={props.coordinate}
              view={cellView}
              onFacingClick={props.onFacingClick}
            />
          </button>
        </div>
      }
    >
      {/* Facing buttons cannot live inside a <button>, and a watched cell */}
      {/* has no action to give one. */}
      <div
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a `td` would not take `display: contents` inside a div grid
        role="gridcell"
        ref={(element) => {
          cellElement = element;
        }}
        data-cell={props.coordinate}
        {...unitCard()}
        tabIndex={tabIndex()}
        class={cellClass()}
        aria-label={cellName()}
        onKeyDown={turnPicker}
        onMouseEnter={(event) => {
          enterCell(event.currentTarget);
        }}
        onMouseLeave={leaveCell}
        onFocus={() => props.onMovePreview?.(props.coordinate)}
        onBlur={() => props.onMovePreviewEnd?.()}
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
