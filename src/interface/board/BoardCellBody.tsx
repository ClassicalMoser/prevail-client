import type {
  Coordinate,
  UnitFacing,
} from '@classicalmoser/prevail-rules/domain';
import { For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { FacingArrowPad } from '@interface/facing-arrow-pad';
import { inspectAttributes } from '@interface/lib';
import { UnitComponent } from '@interface/unit';
import { cellWashClass } from './boardCellClass';
import { boardTile } from './boardTile';
import { commanderIconSrc } from './commanderIcon';
import type { BoardCellView } from '@application';

/**
 * What sits on one cell, built in the order it stacks, bottom to top: the
 * tile, the wash, unit tokens, commander markers, facing darts. Nothing here
 * sets a z-index; the cell is a stacking context, so the order is the stack.
 * The click target is the parent. A transformed token must not be the button,
 * because a transformed child drops the click.
 */
// The player sees the tile and what stands on it: its wash, unit tokens,
// commander icons and, while choosing a facing, up to eight darts. Mounted by `BoardCell` inside the
// cell's button or div; it reads the cell's view through an accessor.
// When the picker closes the dart the player chose unmounts; `BoardCell`
// returns focus to the cell.
function BoardCellBody(props: {
  /** The cell's address, handed back with a chosen facing. */
  cell: Coordinate;
  /** This cell's painted view; undefined before the first projection. */
  view: Accessor<BoardCellView | undefined>;
  /** The player chose a facing for the unit in this cell. */
  onFacingClick?: (coordinate: Coordinate, facing: UnitFacing) => void;
}): JSX.Element {
  return (
    <>
      {/* The tile is decoration; the cell's name already says what is here. */}
      <img
        src={boardTile.src}
        srcset={boardTile.srcset}
        sizes={boardTile.sizes}
        alt=""
      />
      <Show when={props.view()}>
        {(view) => (
          <>
            {/* The wash lights the tile, under anything standing on it. */}
            <Show when={cellWashClass(view())}>
              {(wash) => <div aria-hidden="true" class={wash()} />}
            </Show>
            {/* One token, or an engaged pair that share the cell (§2.2.1). */}
            <For each={view().units}>
              {(unit) => (
                <>
                  <UnitComponent
                    facing={unit.facing}
                    template={unit.template}
                    imageUrl={unit.unit.unitType.imageUrl}
                    engaged={unit.engaged}
                    label={unit.label}
                    pending={unit.pending}
                  />
                  {/* The unit's card, for the inspect layer (hold Alt) to */}
                  {/* find in this space; it draws nothing. */}
                  <span
                    hidden
                    {...inspectAttributes({
                      kind: 'unit',
                      id: unit.unit.unitType.id,
                      version: unit.unit.unitType.version,
                      name: unit.unit.unitType.name,
                    })}
                  />
                </>
              )}
            </For>
            {/* Commanders take no space (§2.2.2); they sit in a corner. */}
            <Show when={view().commanders.length > 0}>
              <div class="pointer-events-none absolute top-[3%] right-[3%] flex max-w-[42%] flex-row items-start justify-end gap-0.5">
                <For each={view().commanders}>
                  {(side) => (
                    <img
                      class={`block aspect-855/899 h-auto w-full max-w-5 object-contain in-[.half-turn]:rotate-180 ${side === 'white' ? 'drop-shadow-[0_0_0.05rem_color-mix(in_oklab,var(--color-shade)_90%,transparent)]' : 'drop-shadow-[0_0_0.12rem_color-mix(in_oklab,var(--color-shade)_55%,transparent)]'}`}
                      src={commanderIconSrc(side)}
                      alt=""
                    />
                  )}
                </For>
              </div>
            </Show>
            {/* The darts lie over everything while a facing is picked. */}
            <Show when={view().facingPicker === true}>
              <FacingArrowPad
                // Fail closed: missing list → no darts (never invent all eight).
                enabledFacings={view().enabledFacings}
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
}

export { BoardCellBody };
