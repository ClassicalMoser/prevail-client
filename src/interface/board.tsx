import {
  boardCellAccessibleName,
  boardSpaceToCellView,
  boardUnitView,
} from '@application';
import type { BoardOrientation, BoardUnitView } from '@application';
import type {
  Board,
  PlayerSide,
  UnitFacing,
} from '@classicalmoser/prevail-rules/domain';
import type { PlayBoardCellView } from '@ports';
import { createMemo, createSignal, For, onCleanup, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import commanderBlack from '../assets/Icons/commander-black.svg';
import commanderWhite from '../assets/Icons/commander-white.svg';
import singleTile from '../assets/singleTile.png';
import { AnchoredPublishedCardPreview } from './components';
import { FacingArrowPad } from './facing-arrow-pad';
import { UnitComponent } from './unit';

const commanderIconSrc = (side: PlayerSide): string =>
  side === 'white' ? commanderWhite : commanderBlack;

/** Presentational unit chip projected from authoritative board state. */
interface BoardUnitViewProps extends BoardUnitView {
  /** Local pending placement (not yet committed on the server). */
  pending?: boolean;
}

/** Presentational cell content projected from authoritative board state. */
interface BoardCellViewProps {
  commanders: PlayerSide[];
  units: BoardUnitViewProps[];
  highlight?: 'legal' | 'selected' | 'preview' | 'none';
  /** Show reusable eight-direction facing arrows for this cell. */
  facingPicker?: boolean;
  /** Facings enabled on the picker; omit for all eight. */
  enabledFacings?: readonly UnitFacing[];
  /** Screen-reader name from application; required for play cells. */
  accessibleName?: string;
}

interface UnitHoverPreview {
  id: string;
  version: string;
  name: string;
  rect: DOMRect;
}

function parseCellCoordinate(cellCoordinate: string): {
  row: string;
  column: string;
} {
  const [row, column] = cellCoordinate.split('-');
  if (row === undefined || column === undefined) {
    throw new Error(`Invalid cell coordinate: ${cellCoordinate}`);
  }

  return { row, column };
}

function coordinateRow(cellCoordinate: string): string {
  const row = parseCellCoordinate(cellCoordinate).row;
  return row;
}

function coordinateColumn(cellCoordinate: string): string {
  const column = parseCellCoordinate(cellCoordinate).column;
  return column;
}

const cellWash =
  "after:pointer-events-none after:absolute after:inset-[4%] after:z-120 after:rounded-[0.2rem] after:content-['']";

const gridClass =
  'grid h-auto max-h-full w-[min(100%,calc(100cqh*var(--board-cols)/var(--board-rows)))] max-w-full bg-felt bg-repeat shadow-[0_0.25rem_0.85rem_color-mix(in_oklab,var(--color-side-black)_16%,transparent)] [aspect-ratio:var(--board-cols)/var(--board-rows)] [background-size:calc(100%/var(--board-cols))_calc(100%/var(--board-rows))] [grid-template-columns:repeat(var(--board-cols),1fr)] [grid-template-rows:repeat(var(--board-rows),1fr)]';

function cellHighlightClass(
  highlight: 'legal' | 'selected' | 'preview' | 'none' | undefined,
): string {
  if (highlight === 'legal') {
    return `${cellWash} after:bg-legal/12 after:shadow-[inset_0_0_0_2px_color-mix(in_oklab,var(--color-legal)_75%,transparent)]`;
  }
  if (highlight === 'selected') {
    return `${cellWash} after:bg-selected/18 after:shadow-[inset_0_0_0_2px_color-mix(in_oklab,var(--color-selected)_95%,transparent)]`;
  }
  if (highlight === 'preview') {
    return `${cellWash} after:bg-ring/18 after:shadow-[inset_0_0_0_2px_color-mix(in_oklab,var(--ring)_80%,transparent)]`;
  }
  return '';
}

type BoardGridCell = BoardCellViewProps | PlayBoardCellView;

function isPlayBoardCell(cell: BoardGridCell): cell is PlayBoardCellView {
  const playCell = 'pendingPlacements' in cell;
  return playCell;
}

function playCellProps(
  coordinate: string,
  view: PlayBoardCellView,
): BoardCellViewProps {
  const committed = boardSpaceToCellView(coordinate, view.space);
  const committedUnits = committed.units.map((unit) => {
    const chip: BoardUnitViewProps = {
      label: unit.label,
      facing: unit.facing,
      template: unit.template,
      imageUrl: unit.imageUrl,
      playerSide: unit.playerSide,
      unitTypeId: unit.unitTypeId,
      unitTypeVersion: unit.unitTypeVersion,
      unitTypeName: unit.unitTypeName,
      engaged: unit.engaged,
      pending: false,
    };
    return chip;
  });
  const pendingUnits = view.pendingPlacements.map((entry) => {
    const mark = boardUnitView(entry.unit, entry.placement.facing, false);
    const chip: BoardUnitViewProps = {
      label: mark.label,
      facing: mark.facing,
      template: mark.template,
      imageUrl: mark.imageUrl,
      playerSide: mark.playerSide,
      unitTypeId: mark.unitTypeId,
      unitTypeVersion: mark.unitTypeVersion,
      unitTypeName: mark.unitTypeName,
      engaged: mark.engaged,
      pending: true,
    };
    return chip;
  });
  const props: BoardCellViewProps = {
    commanders: view.space.commanders,
    units: [...committedUnits, ...pendingUnits],
    highlight: view.highlight,
    facingPicker: view.facingPicker,
    enabledFacings: view.enabledFacings,
    accessibleName: view.accessibleName,
  };
  return props;
}

function gridCellProps(
  coordinate: string,
  cell: BoardGridCell,
): BoardCellViewProps {
  if (isPlayBoardCell(cell)) {
    const props = playCellProps(coordinate, cell);
    return props;
  }
  return cell;
}

const BoardCellBody = (props: {
  cell: string;
  view: Accessor<BoardCellViewProps | undefined>;
  onFacingClick?: (coordinate: string, facing: UnitFacing) => void;
}): JSX.Element => (
  <>
    <img src={singleTile} alt="" />
    <Show when={props.view()}>
      {(view) => (
        <>
          <Show when={view().commanders.length > 0}>
            <div class="pointer-events-none absolute top-[3%] right-[3%] z-110 flex max-w-[42%] flex-row items-start justify-end gap-0.5">
              <For each={view().commanders}>
                {(side) => (
                  <img
                    class={`block aspect-[855/899] h-auto w-full max-w-5 object-contain in-[.half-turn]:rotate-180 ${side === 'white' ? 'drop-shadow-[0_0_0.05rem_color-mix(in_oklab,var(--color-side-black)_90%,transparent)]' : 'drop-shadow-[0_0_0.12rem_color-mix(in_oklab,var(--color-side-black)_55%,transparent)]'}`}
                    src={commanderIconSrc(side)}
                    alt=""
                  />
                )}
              </For>
            </div>
          </Show>
          <For each={view().units}>
            {(unit) => (
              <UnitComponent
                facing={unit.facing}
                template={unit.template}
                imageUrl={unit.imageUrl}
                engaged={unit.engaged}
                label={unit.label}
                pending={unit.pending}
              />
            )}
          </For>
          <Show when={view().facingPicker === true}>
            <FacingArrowPad
              // Fail closed: missing list → no arrows (never invent all eight).
              enabledFacings={view().enabledFacings ?? []}
              onSelectFacing={(facing) => {
                props.onFacingClick?.(props.cell, facing);
              }}
            />
          </Show>
        </>
      )}
    </Show>
  </>
);

const BoardComponent = (props: {
  board: Accessor<Board | undefined>;
  /**
   * Cell presentation. Play passes `PlayBoardCellView`.
   * Home tutorial passes the base board cell view.
   */
  cells: Accessor<Readonly<Partial<Record<string, BoardGridCell>>>>;
  /**
   * Seat frame. Omitted views stay on the canonical board (row A at the top).
   * Facing art stays in domain orientation; the frame turns the whole grid.
   */
  orientation?: Accessor<BoardOrientation>;
  onCellClick?: (coordinate: string) => void;
  onFacingClick?: (coordinate: string, facing: UnitFacing) => void;
  onMovePreview?: (coordinate: string) => void;
  onMovePreviewEnd?: () => void;
}): JSX.Element => {
  const [unitHover, setUnitHover] = createSignal<
    UnitHoverPreview | undefined
  >();
  let dismissHoverListeners: (() => void) | undefined = undefined;
  let hoverTimer: ReturnType<typeof setTimeout> | undefined = undefined;

  const clearUnitHover = (): void => {
    if (hoverTimer !== undefined) {
      clearTimeout(hoverTimer);
      hoverTimer = undefined;
    }
    setUnitHover(undefined);
    dismissHoverListeners?.();
    dismissHoverListeners = undefined;
  };

  const showUnitHover = (unit: BoardUnitViewProps, el: HTMLElement): void => {
    const id = unit.unitTypeId;
    const version = unit.unitTypeVersion;
    const name = unit.unitTypeName;
    if (id === undefined || version === undefined || name === undefined) {
      clearUnitHover();
      return;
    }
    clearUnitHover();
    const rect = el.getBoundingClientRect();
    hoverTimer = setTimeout(() => {
      hoverTimer = undefined;
      setUnitHover({ id, version, name, rect });
    }, 420);
    const dismiss = (): void => {
      clearUnitHover();
    };
    window.addEventListener('scroll', dismiss, true);
    window.addEventListener('resize', dismiss);
    dismissHoverListeners = (): void => {
      window.removeEventListener('scroll', dismiss, true);
      window.removeEventListener('resize', dismiss);
    };
  };

  onCleanup(clearUnitHover);

  const layout = createMemo(() => {
    const b = props.board();
    const boardMap = b?.board;
    if (!boardMap) {
      return { rows: [] as string[][], rowCount: 0, colCount: 0 };
    }
    const cellCoordinates = Object.keys(boardMap);

    const sorted = cellCoordinates.toSorted((cellA, cellB) => {
      const rowA = coordinateRow(cellA);
      const rowB = coordinateRow(cellB);
      if (rowA !== rowB) {
        return rowA.localeCompare(rowB);
      }
      return Number(coordinateColumn(cellA)) - Number(coordinateColumn(cellB));
    });

    const rows = sorted.reduce<string[][]>((acc, coord) => {
      const row = coordinateRow(coord);
      const last = acc.at(-1);
      const firstInLast = last?.[0];
      if (
        last === undefined ||
        firstInLast === undefined ||
        coordinateRow(firstInLast) !== row
      ) {
        acc.push([coord]);
      } else {
        last.push(coord);
      }
      return acc;
    }, []);

    const rowCount = rows.length;
    const colCount = rows.reduce((max, row) => Math.max(max, row.length), 0);

    return { rows, rowCount, colCount };
  });

  const rows = createMemo(() => layout().rows);
  const shellClass = (): string => {
    const frame = props.orientation?.() ?? 'canonical';
    const turned = frame === 'halfTurn' ? 'half-turn rotate-180' : '';
    return `z-0 flex h-full min-h-0 w-full flex-col items-center justify-center self-center text-center ${turned}`;
  };
  const hoverAnchor = (): DOMRect | undefined => unitHover()?.rect;
  const hoverCard = (): UnitHoverPreview | undefined => unitHover();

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
              class={gridClass}
              style={{ 'background-image': `url(${singleTile})` }}
              aria-labelledby="board-heading"
            >
              <For each={rows()}>
                {(row) => (
                  <div class="contents">
                    <For each={row}>
                      {(cell) => {
                        const cellView = (): BoardCellViewProps | undefined => {
                          const raw = props.cells()[cell];
                          if (raw === undefined) {
                            return undefined;
                          }
                          const propsForCell = gridCellProps(cell, raw);
                          return propsForCell;
                        };
                        const cellClass = (): string => {
                          const facing = cellView()?.facingPicker === true;
                          const wash = cellHighlightClass(
                            cellView()?.highlight,
                          );
                          const frame = facing
                            ? 'z-2 overflow-visible'
                            : 'overflow-hidden';
                          const soften =
                            facing && cellView()?.highlight === 'legal'
                              ? 'after:shadow-none'
                              : '';
                          return `relative m-0 box-border min-w-0 cursor-pointer border-0 bg-transparent p-0 [&_img:first-child]:block [&_img:first-child]:h-full [&_img:first-child]:w-full [&_img:first-child]:object-cover ${frame} ${wash} ${soften}`;
                        };
                        const cellName = (): string => {
                          const view = cellView();
                          if (view?.accessibleName !== undefined) {
                            return view.accessibleName;
                          }
                          const fallback = boardCellAccessibleName({
                            coordinate: cell,
                            units: view?.units ?? [],
                            commanders: view?.commanders,
                            highlight: view?.highlight,
                            facingPicker: view?.facingPicker,
                          });
                          return fallback;
                        };
                        // The token is rotated and must not be the click target.
                        // A transformed child of the cell button drops the click.
                        const enterCell = (el: HTMLElement): void => {
                          const unit = cellView()?.units[0];
                          if (unit !== undefined) {
                            showUnitHover(unit, el);
                          }
                          props.onMovePreview?.(cell);
                        };
                        const leaveCell = (): void => {
                          clearUnitHover();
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
                                onClick={() => props.onCellClick?.(cell)}
                                onMouseEnter={(event) => {
                                  enterCell(event.currentTarget);
                                }}
                                onMouseLeave={leaveCell}
                                onFocus={() => props.onMovePreview?.(cell)}
                                onBlur={() => props.onMovePreviewEnd?.()}
                              >
                                <BoardCellBody
                                  cell={cell}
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
                                cell={cell}
                                view={cellView}
                                onFacingClick={props.onFacingClick}
                              />
                            </div>
                          </Show>
                        );
                      }}
                    </For>
                  </div>
                )}
              </For>
            </div>
          </div>
          <Show when={hoverCard()}>
            {(card) => (
              <AnchoredPublishedCardPreview
                kind="unit"
                id={card().id}
                version={card().version}
                name={card().name}
                anchor={hoverAnchor}
              />
            )}
          </Show>
        </>
      )}
    </Show>
  );
};

export { type BoardUnitViewProps, type BoardCellViewProps, BoardComponent };
