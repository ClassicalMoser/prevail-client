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
function BoardCell(props: {
  coordinate: string;
  cells: Accessor<Readonly<Partial<Record<string, BoardCellViewProps>>>>;
  onCellClick?: (coordinate: string) => void;
  onFacingClick?: (coordinate: string, facing: UnitFacing) => void;
  onMovePreview?: (coordinate: string) => void;
  onMovePreviewEnd?: () => void;
  showUnitHover: (unit: BoardUnitViewProps, el: HTMLElement) => void;
  clearUnitHover: () => void;
}): JSX.Element {
  const cellView = (): BoardCellViewProps | undefined => {
    const view = props.cells()[props.coordinate];
    return view;
  };
  const cellClass = (): string => {
    const cell = boardCellClass(cellView());
    return cell;
  };
  const cellName = (): string => {
    const name = cellView()?.accessibleName ?? '';
    return name;
  };
  // The token is rotated and must not be the click target.
  // A transformed child of the cell button drops the click.
  const enterCell = (el: HTMLElement): void => {
    const unit = cellView()?.units[0];
    if (unit !== undefined) {
      props.showUnitHover(unit, el);
    }
    props.onMovePreview?.(props.coordinate);
  };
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
