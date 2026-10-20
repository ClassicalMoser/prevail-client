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
function BoardCellBody(props: {
  cell: string;
  view: Accessor<BoardCellViewProps | undefined>;
  onFacingClick?: (coordinate: string, facing: UnitFacing) => void;
}): JSX.Element {
  return (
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
                  commanded={unit.commanded}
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
}

export { BoardCellBody };
