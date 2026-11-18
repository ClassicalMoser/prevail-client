import { boardGridLayout, boardKeyMove } from '@application';
import type {
  BoardCellView,
  BoardOrientation,
  MovePlayback,
} from '@application';
import type {
  Board,
  Coordinate,
  UnitFacing,
} from '@classicalmoser/prevail-rules/domain';
import { createMemo, createSignal, For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { AnchoredPublishedCardPreview } from '@interface/components';
import singleTile from '../../assets/singleTile.png';
import { BoardCell } from './BoardCell';
import { BoardMoveToken } from './BoardMoveToken';
import { boardGridClass } from './boardCellClass';
import { useUnitHover } from './useUnitHover';

/**
 * Draws the grid. Chips, names, and highlights arrive already built.
 * This component sorts coordinates and turns the frame for the seat.
 * It does not read a `BoardSpace` or decide which cells are legal.
 */
// The player sees the battlefield as a grid of squares, turned so their own
// edge is at the bottom, and may rest on a token to read its card. Mounted by
// `PlayPage`, `BotVsBotPage` and the home tutorial; it reads accessors only.
// The grid is the WAI-ARIA grid pattern: one tab stop, arrow keys move between
// cells as the player sees them (the far seat's board is turned, so the keys
// are mapped through the orientation), Home and End go to the ends of a row.
// A grid, not a group, because the cells are laid out in rows and columns and
// the arrow keys are the way across them; the facing picker lives inside one
// cell, and its arrows are reached by Tab from that cell.
// Q and E turn among those arrows anticlockwise and clockwise (`BoardCell`).
function BoardComponent(props: {
  /** The board the cells are drawn for; nothing is drawn until it exists. */
  board: Accessor<Board | undefined>;
  /**
   * Painted cells, the same `BoardCellView` at every table: chips, a name, and
   * a highlight. This component does not read a space.
   */
  cells: Accessor<Readonly<Partial<Record<Coordinate, BoardCellView>>>>;
  /**
   * Seat frame. Omitted views stay on the canonical board (row A at the top).
   * Facing art stays in domain orientation; the frame turns the whole grid.
   */
  orientation?: Accessor<BoardOrientation>;
  /** A move to replay as a travelling token over the grid. */
  movePlayback?: Accessor<MovePlayback | undefined>;
  /** The replay ran its course. */
  onMovePlaybackDone?: () => void;
  /** The player chose a cell; omitted on a board that is only watched. */
  onCellClick?: (coordinate: Coordinate) => void;
  /** The player chose a facing in a cell's picker. */
  onFacingClick?: (coordinate: Coordinate, facing: UnitFacing) => void;
  /** A cell is hovered or focused, so a move may be previewed. */
  onMovePreview?: (coordinate: Coordinate) => void;
  /** The hover or focus left, so the preview ends. */
  onMovePreviewEnd?: () => void;
}): JSX.Element {
  const hover = useUnitHover();

  // Rows and column count are derived once per board, so each cell is placed
  // from the same sorted layout.
  const layout = createMemo(() => {
    const next = boardGridLayout(props.board());
    return next;
  });
  const rows = createMemo(() => {
    const next = layout().rows;
    return next;
  });

  // The cell that was last focused is the grid's one tab stop; before any
  // focus it is the first cell on screen, which a turned seat finds at the
  // canonical end.
  const [focused, setFocused] = createSignal<Coordinate | undefined>();
  const orientation = (): BoardOrientation => {
    const frame = props.orientation?.() ?? 'canonical';

    // The frame the seat draws the board in.
    return frame;
  };
  const rowLengths = createMemo(() => {
    const lengths = rows().map((row) => row.length);

    // How many cells each canonical row holds.
    return lengths;
  });
  const tabStop = createMemo((): Coordinate | undefined => {
    const current = focused();
    if (current !== undefined && rows().some((row) => row.includes(current))) {
      // The player's last cell is still on the board.
      return current;
    }
    const first = boardKeyMove(
      'Home',
      true,
      { row: 0, col: 0 },
      rowLengths(),
      orientation(),
    );
    const start =
      first === undefined ? undefined : rows()[first.row]?.[first.col];

    // No focus yet: the first cell on screen.
    return start;
  });
  // The cell that holds focus now, if any. It is cleared only when focus is
  // handed out of the grid; an element removed under focus (the picker
  // closing) hands it to nothing, so the cell is remembered and `BoardCell`
  // takes focus back.
  let focusedCell: Coordinate | undefined;
  const hadFocus = (coordinate: Coordinate): boolean => {
    const had = focusedCell === coordinate;

    // True when focus was last in this cell and has not gone elsewhere.
    return had;
  };
  let gridElement: HTMLDivElement | undefined;
  // A cell's element names its coordinate as text; the grid's own coordinate
  // of that name is the typed one, and a name not on the board is none.
  const cellNamed = (name: string | undefined): Coordinate | undefined =>
    rows()
      .flat()
      .find((coordinate) => coordinate === name);
  // An arrow key, Home or End on a cell moves focus to the neighbour the player
  // sees. A key pressed in a facing picker's arrows is not the grid's.
  const moveFocus = (event: KeyboardEvent): void => {
    const cell = cellNamed(
      event.target instanceof HTMLElement
        ? event.target.dataset.cell
        : undefined,
    );
    if (cell === undefined || event.altKey || event.metaKey || event.shiftKey) {
      return;
    }
    const row = rows().findIndex((cells) => cells.includes(cell));
    const col = rows()[row]?.indexOf(cell) ?? -1;
    if (row === -1 || col < 0) {
      return;
    }
    const to = boardKeyMove(
      event.key,
      event.ctrlKey,
      { row, col },
      rowLengths(),
      orientation(),
    );
    const target = to === undefined ? undefined : rows()[to.row]?.[to.col];
    if (target === undefined) {
      return;
    }
    // The browser would scroll the page on an arrow; here it moves focus.
    event.preventDefault();
    gridElement?.querySelector<HTMLElement>(`[data-cell="${target}"]`)?.focus();
  };

  // The far seat sits across the table, so its board is turned half a turn and
  // the player's own units are nearest them. `half-turn` lets the tokens and
  // icons inside turn back (`in-[.half-turn]`), so art stays upright.
  const shellClass = (): string => {
    const frame = orientation();
    const turned = frame === 'halfTurn' ? 'half-turn rotate-180' : '';
    const shell = `z-0 flex h-full min-h-0 w-full flex-col items-center justify-center self-center text-center ${turned}`;

    // The caller gets the shell's classes, turned or not.
    return shell;
  };

  return (
    <Show when={props.board()}>
      {(_board) => (
        <>
          <div
            class={shellClass()}
            style={{
              '--board-cols': layout().colCount,
              '--board-rows': layout().rowCount,
            }}
          >
            {/* The heading is sr-only: the board needs a name, not a title. */}
            <h2 class="sr-only" id="board-heading">
              Board
            </h2>
            {/* A CSS grid with `contents` rows is the layout, so a `table` cannot carry it; the focusable parts are the cells, not the grid. */}
            {/* oxlint-disable-next-line jsx-a11y/interactive-supports-focus */}
            <div
              class={boardGridClass}
              style={{ 'background-image': `url(${singleTile})` }}
              role="grid"
              aria-readonly={props.onCellClick === undefined}
              aria-labelledby="board-heading"
              ref={(element) => {
                gridElement = element;
              }}
              onKeyDown={moveFocus}
              // Focus anywhere in a cell, its picker arrows included, makes
              // that cell the tab stop.
              onFocusIn={(event) => {
                const cell = cellNamed(
                  event.target.closest<HTMLElement>('[data-cell]')?.dataset
                    .cell,
                );
                if (cell !== undefined) {
                  focusedCell = cell;
                  setFocused(cell);
                }
              }}
              onFocusOut={(event) => {
                // Focus handed to another element means the player left the
                // grid. No such element means the focused one was removed (or
                // the player clicked bare ground), so the cell is kept.
                const next = event.relatedTarget;
                if (
                  next instanceof Node &&
                  !event.currentTarget.contains(next)
                ) {
                  focusedCell = undefined;
                }
              }}
            >
              {/* Each row is `contents`, so cells stay direct grid items. */}
              <For each={rows()}>
                {(row) => (
                  // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a `tr` would not take `display: contents` inside a div grid
                  <div role="row" class="contents">
                    <For each={row}>
                      {(cell) => (
                        <BoardCell
                          coordinate={cell}
                          cells={props.cells}
                          tabStop={tabStop}
                          hadFocus={hadFocus}
                          onCellClick={props.onCellClick}
                          onFacingClick={props.onFacingClick}
                          onMovePreview={props.onMovePreview}
                          onMovePreviewEnd={props.onMovePreviewEnd}
                          showUnitHover={hover.showUnitHover}
                          clearUnitHover={hover.clearUnitHover}
                        />
                      )}
                    </For>
                  </div>
                )}
              </For>
              {/* A replayed move slides over the grid as a layer. */}
              <Show when={props.movePlayback}>
                {(playback) => (
                  <BoardMoveToken
                    playback={playback()}
                    rows={rows}
                    onDone={() => props.onMovePlaybackDone?.()}
                  />
                )}
              </Show>
            </div>
          </div>
          {/* The unit card floats beside the cell, outside the frame. */}
          <Show when={hover.hoverCard()}>
            {(card) => (
              <AnchoredPublishedCardPreview
                kind="unit"
                id={card().id}
                version={card().version}
                name={card().name}
                anchor={hover.hoverAnchor}
              />
            )}
          </Show>
        </>
      )}
    </Show>
  );
}

export { BoardComponent };
