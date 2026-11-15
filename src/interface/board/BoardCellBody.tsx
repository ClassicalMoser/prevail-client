import type { UnitFacing } from '@classicalmoser/prevail-rules/domain';
import { For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { FacingArrowPad } from '@interface/facing-arrow-pad';
import { UnitComponent } from '@interface/unit';
import { commanderIconSrc } from './commanderIcon';
import singleTile from '../../assets/singleTile.png';
import type { BoardCellViewProps } from './types';

/**
 * What sits on one cell: the tile, commander markers, unit chips, facing arrows.
 * The click target is the parent. A transformed token must not be the button,
 * because a transformed child drops the click.
 */
// The player sees the tile and what stands on it: commander icons, unit tokens
// and, while choosing a facing, eight arrows. Mounted by `BoardCell` inside the
// cell's button or div; it reads the cell's view through an accessor.
// TODO(wrong): the facing arrow a player chose unmounts with its cell when the
// picker closes, so focus falls to `<body>` (UI.md Input: after an action focus
// goes somewhere sensible).
function BoardCellBody(props: {
  /** The cell's address, handed back with a chosen facing. */
  cell: string;
  /** This cell's painted view; undefined before the first projection. */
  view: Accessor<BoardCellViewProps | undefined>;
  /** The player chose a facing for the unit in this cell. */
  onFacingClick?: (coordinate: string, facing: UnitFacing) => void;
}): JSX.Element {
  return (
    <>
      {/* The tile is decoration; the cell's name already says what is here. */}
      <img src={singleTile} alt="" />
      <Show when={props.view()}>
        {(view) => (
          <>
            {/* Commanders take no space (§2.2.2); they sit in a corner. */}
            <Show when={view().commanders.length > 0}>
              <div class="pointer-events-none absolute top-[3%] right-[3%] z-110 flex max-w-[42%] flex-row items-start justify-end gap-0.5">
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
            {/* One token, or an engaged pair that share the cell (§2.2.1). */}
            <For each={view().units}>
              {(unit) => (
                <UnitComponent
                  facing={unit.facing}
                  template={unit.template}
                  imageUrl={unit.imageUrl}
                  engaged={unit.engaged}
                  label={unit.label}
                  pending={unit.pending}
                  commanded={unit.commanded}
                />
              )}
            </For>
            {/* The arrows overlay the tokens while a facing is picked. */}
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
}

export { BoardCellBody };
