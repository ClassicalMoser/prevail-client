import type { BoardOrientation } from '@application';
import type { Board, UnitFacing } from '@classicalmoser/prevail-rules/domain';
import { createMemo, For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { AnchoredPublishedCardPreview } from '@interface/components';
import singleTile from '../../assets/singleTile.png';
import { BoardCell } from './BoardCell';
import { boardGridClass } from './boardCellClass';
import { boardGridLayout } from './boardGridLayout';
import type { BoardCellViewProps } from './types';
import { useUnitHover } from './useUnitHover';

/**
 * Draws the grid. Chips, names, and highlights arrive already built.
 * This component sorts coordinates and turns the frame for the seat.
 * It does not read a `BoardSpace` or decide which cells are legal.
 */
function BoardComponent(props: {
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
  onCellClick?: (coordinate: string) => void;
  onFacingClick?: (coordinate: string, facing: UnitFacing) => void;
  onMovePreview?: (coordinate: string) => void;
  onMovePreviewEnd?: () => void;
}): JSX.Element {
  const hover = useUnitHover();
  const layout = createMemo(() => {
    const next = boardGridLayout(props.board());
    return next;
  });
  const rows = createMemo(() => {
    const next = layout().rows;
    return next;
  });
  const shellClass = (): string => {
    const frame = props.orientation?.() ?? 'canonical';
    const turned = frame === 'halfTurn' ? 'half-turn rotate-180' : '';
    const shell = `z-0 flex h-full min-h-0 w-full flex-col items-center justify-center self-center text-center ${turned}`;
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
            <h2 class="sr-only" id="board-heading">
              Board
            </h2>
            <div
              class={boardGridClass}
              style={{ 'background-image': `url(${singleTile})` }}
              aria-labelledby="board-heading"
            >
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
            </div>
          </div>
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
