import { unitFacingLabel } from '@application';
import { unitFacings } from '@classicalmoser/prevail-rules/domain';
import type { UnitFacing } from '@classicalmoser/prevail-rules/domain';
import { cx } from './lib';
import { createMemo, For, mergeProps } from 'solid-js';
import type { JSX } from 'solid-js';

const FACING_GLYPH: Record<UnitFacing, string> = {
  north: '↑',
  northEast: '↗',
  east: '→',
  southEast: '↘',
  south: '↓',
  southWest: '↙',
  west: '←',
  northWest: '↖',
};

/** CSS grid cell (1-based) for each facing in a 3×3 pad (center empty). */
const FACING_GRID_AREA: Record<UnitFacing, string> = {
  northWest: '1 / 1',
  north: '1 / 2',
  northEast: '1 / 3',
  west: '2 / 1',
  east: '2 / 3',
  southWest: '3 / 1',
  south: '3 / 2',
  southEast: '3 / 3',
};

interface FacingArrowPadProps {
  /**
   * Facings that can be chosen. Only these arrows are rendered.
   * Omit or pass all eight when every facing is legal (e.g. setup).
   * Pass `[]` to render nothing.
   */
  enabledFacings?: readonly UnitFacing[];
  /** Optional highlight for the currently chosen facing. */
  selectedFacing?: UnitFacing;
  disabled?: boolean;
  class?: string;
  onSelectFacing: (facing: UnitFacing) => void;
}

/**
 * Facing control laid out as a 3×3 pad (center empty).
 * Renders only the enabled facing arrows — illegal directions are omitted.
 */
const FacingArrowPad = (rawProps: FacingArrowPadProps): JSX.Element => {
  const props = mergeProps(
    { disabled: false, enabledFacings: unitFacings },
    rawProps,
  );

  const facings = createMemo((): UnitFacing[] => [...props.enabledFacings]);

  return (
    <fieldset
      class={cx(
        'pointer-events-none absolute inset-0 z-130 m-0 grid min-w-0 grid-cols-3 grid-rows-3 place-items-center border-0 p-0',
        props.class,
      )}
      aria-label="Choose facing"
    >
      <For each={facings()}>
        {(facing) => {
          const isSelected = (): boolean => props.selectedFacing === facing;
          return (
            <button
              type="button"
              class={cx(
                'pointer-events-auto grid h-[85%] max-h-6 min-h-6 w-[85%] max-w-6 min-w-6 cursor-pointer place-items-center border-0 bg-transparent p-0 text-[0.9rem] leading-none font-semibold text-ink/60 transition duration-150 [text-shadow:0_0_2px_color-mix(in_oklab,var(--color-halo)_75%,transparent),0_1px_0_color-mix(in_oklab,var(--color-halo)_45%,transparent)] hover:scale-120 hover:text-ink focus-visible:rounded-xs focus-visible:outline focus-visible:outline-bronze disabled:cursor-default disabled:opacity-35',
                isSelected() && 'scale-125 text-bronze-ink',
              )}
              style={{ 'grid-area': FACING_GRID_AREA[facing] }}
              disabled={props.disabled}
              aria-label={`Face ${unitFacingLabel(facing)}`}
              aria-pressed={isSelected()}
              onClick={(event) => {
                event.stopPropagation();
                if (props.disabled) {
                  return;
                }
                props.onSelectFacing(facing);
              }}
            >
              <span aria-hidden="true">{FACING_GLYPH[facing]}</span>
            </button>
          );
        }}
      </For>
    </fieldset>
  );
};

export { type FacingArrowPadProps, FacingArrowPad };
