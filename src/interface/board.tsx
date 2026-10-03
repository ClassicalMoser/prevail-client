import { boardCellAccessibleName, commandersClusterLabel } from '@application';
import type {
  Board,
  PlayerSide,
  UnitFacing,
} from '@classicalmoser/prevail-rules/domain';
import { createMemo, createSignal, For, onCleanup, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import commanderBlack from '../assets/Icons/commander-black.svg';
import commanderWhite from '../assets/Icons/commander-white.svg';
import singleTile from '../assets/singleTile.png';
import { AnchoredPublishedCardPreview } from './components';
import { FacingArrowPad } from './facing-arrow-pad';
import { UnitComponent } from './unit';
import './board.css';

const commanderIconSrc = (side: PlayerSide): string =>
  side === 'white' ? commanderWhite : commanderBlack;

/** Presentational unit chip projected from authoritative board state. */
interface BoardUnitViewProps {
  label: string;
  facing: UnitFacing;
  imageSrc: string | undefined;
  /** Local pending placement (not yet committed on the server). */
  pending?: boolean;
  unitTypeId?: string;
  unitTypeVersion?: string;
  unitTypeName?: string;
}

/** Presentational cell content projected from authoritative board state. */
interface BoardCellViewProps {
  commanders: PlayerSide[];
  units: BoardUnitViewProps[];
  highlight?: 'legal' | 'selected';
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

function cellHighlightClass(
  highlight: 'legal' | 'selected' | undefined,
): string {
  if (highlight === 'legal') {
    return 'board-cell--legal';
  }
  if (highlight === 'selected') {
    return 'board-cell--selected';
  }
  return '';
}

const BoardCellBody = (props: {
  cell: string;
  view: Accessor<BoardCellViewProps | undefined>;
  onFacingClick?: (coordinate: string, facing: UnitFacing) => void;
  onUnitHoverStart?: (unit: BoardUnitViewProps, el: HTMLElement) => void;
  onUnitHoverEnd?: () => void;
}): JSX.Element => (
  <>
    <img src={singleTile} alt="" />
    <Show when={props.view()}>
      {(view) => (
        <>
          <Show when={view().commanders.length > 0}>
            <div
              class="board-cell-commanders"
              aria-label={commandersClusterLabel(view().commanders)}
            >
              <For each={view().commanders}>
                {(side) => (
                  <img
                    class={`board-cell-commander board-cell-commander--${side}`}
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
                imageSrc={unit.imageSrc}
                label={unit.label}
                pending={unit.pending}
                onHoverStart={(el) => {
                  props.onUnitHoverStart?.(unit, el);
                }}
                onHoverEnd={() => {
                  props.onUnitHoverEnd?.();
                }}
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
  cells: Accessor<Readonly<Partial<Record<string, BoardCellViewProps>>>>;
  onCellClick?: (coordinate: string) => void;
  onFacingClick?: (coordinate: string, facing: UnitFacing) => void;
}): JSX.Element => {
  const [unitHover, setUnitHover] = createSignal<
    UnitHoverPreview | undefined
  >();
  let dismissHoverListeners: (() => void) | undefined = undefined;

  const clearUnitHover = (): void => {
    setUnitHover(undefined);
    dismissHoverListeners?.();
    dismissHoverListeners = undefined;
  };

  const showUnitHover = (unit: BoardUnitViewProps, el: HTMLElement): void => {
    if (
      unit.unitTypeId === undefined ||
      unit.unitTypeVersion === undefined ||
      unit.unitTypeName === undefined
    ) {
      clearUnitHover();
      return;
    }
    clearUnitHover();
    setUnitHover({
      id: unit.unitTypeId,
      version: unit.unitTypeVersion,
      name: unit.unitTypeName,
      rect: el.getBoundingClientRect(),
    });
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
  const hoverAnchor = (): DOMRect | undefined => unitHover()?.rect;
  const hoverCard = (): UnitHoverPreview | undefined => unitHover();

  return (
    <Show when={props.board()}>
      {(_board) => (
        <>
          <div
            class="board-shell"
            style={{
              '--board-cols': layout().colCount,
              '--board-rows': layout().rowCount,
            }}
          >
            <h2 class="board-title" id="board-heading">
              Board
            </h2>
            <div class="board-grid" aria-labelledby="board-heading">
              <For each={rows()}>
                {(row) => (
                  <div class="board-row">
                    <For each={row}>
                      {(cell) => {
                        const cellView = (): BoardCellViewProps | undefined =>
                          props.cells()[cell];
                        const cellClass = (): string =>
                          `board-cell ${cellHighlightClass(cellView()?.highlight)} ${cellView()?.facingPicker === true ? 'board-cell--facing' : ''}`;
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
                        return (
                          <Show
                            when={cellView()?.facingPicker === true}
                            fallback={
                              <button
                                type="button"
                                class={cellClass()}
                                aria-label={cellName()}
                                onClick={() => props.onCellClick?.(cell)}
                              >
                                <BoardCellBody
                                  cell={cell}
                                  view={cellView}
                                  onFacingClick={props.onFacingClick}
                                  onUnitHoverStart={showUnitHover}
                                  onUnitHoverEnd={clearUnitHover}
                                />
                              </button>
                            }
                          >
                            {/* Nested facing buttons cannot live inside a <button>. */}
                            <div class={cellClass()} aria-label={cellName()}>
                              <BoardCellBody
                                cell={cell}
                                view={cellView}
                                onFacingClick={props.onFacingClick}
                                onUnitHoverStart={showUnitHover}
                                onUnitHoverEnd={clearUnitHover}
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
