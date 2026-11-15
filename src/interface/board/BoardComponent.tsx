import type { BoardOrientation, MovePlayback } from '@application';
import type { Board, UnitFacing } from '@classicalmoser/prevail-rules/domain';
import { createMemo, For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { AnchoredPublishedCardPreview } from '@interface/components';
import singleTile from '../../assets/singleTile.png';
import { BoardCell } from './BoardCell';
import { BoardMoveToken } from './BoardMoveToken';
import { boardGridClass } from './boardCellClass';
import { boardGridLayout } from './boardGridLayout';
import type { BoardCellViewProps } from './types';
import { useUnitHover } from './useUnitHover';

/**
 * Draws the grid. Chips, names, and highlights arrive already built.
 * This component sorts coordinates and turns the frame for the seat.
 * It does not read a `BoardSpace` or decide which cells are legal.
 */
// The player sees the battlefield as a grid of squares, turned so their own
// edge is at the bottom, and may rest on a token to read its card. Mounted by
// `PlayPage`, `BotVsBotPage` and the home tutorial; it reads accessors only.
// TODO(wrong): the grid is a role-less `<div>` with `aria-labelledby`, which a
// screen reader ignores, so the "Board" heading names nothing; a `role="grid"`
// or a labelled group would carry it. TODO(wrong): the far seat's board is
// turned with CSS `rotate-180`, so its DOM and Tab order run opposite to what
// the player sees.
function BoardComponent(props: {
  /** The board the cells are drawn for; nothing is drawn until it exists. */
  board: Accessor<Board | undefined>;
  /**
   * Painted cells. Home passes `BoardCellView`. Play passes `PlayBoardCellView`.
   * Both are chips, a name, and a highlight. This component does not read a space.
   */
  cells: Accessor<Readonly<Partial<Record<string, BoardCellViewProps>>>>;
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
  onCellClick?: (coordinate: string) => void;
  /** The player chose a facing in a cell's picker. */
  onFacingClick?: (coordinate: string, facing: UnitFacing) => void;
  /** A cell is hovered or focused, so a move may be previewed. */
  onMovePreview?: (coordinate: string) => void;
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

  // The far seat sits across the table, so its board is turned half a turn and
  // the player's own units are nearest them. `half-turn` lets the tokens and
  // icons inside turn back (`in-[.half-turn]`), so art stays upright.
  const shellClass = (): string => {
    const frame = props.orientation?.() ?? 'canonical';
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
            <div
              class={boardGridClass}
              style={{ 'background-image': `url(${singleTile})` }}
              aria-labelledby="board-heading"
            >
              {/* Each row is `contents`, so cells stay direct grid items. */}
              <For each={rows()}>
                {(row) => (
                  <div class="contents">
                    <For each={row}>
                      {(cell) => (
                        <BoardCell
                          coordinate={cell}
                          cells={props.cells}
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
