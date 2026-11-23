import { unitFacings, unitFacingLabel } from '@application';
import type { UnitFacing } from '@classicalmoser/prevail-rules/domain';
import { cx } from './lib';
import { createMemo, For, mergeProps } from 'solid-js';
import type { JSX } from 'solid-js';

/** How far the dart turns from north for each facing. */
const FACING_TURN: Record<UnitFacing, string> = {
  north: 'rotate-0',
  northEast: 'rotate-45',
  east: 'rotate-90',
  southEast: 'rotate-135',
  south: 'rotate-180',
  southWest: '-rotate-135',
  west: '-rotate-90',
  northWest: '-rotate-45',
};

/**
 * A small dart pointing north, turned to its facing: a pointed triangle with
 * its base notched in. Drawn light in the current colour, shaded so it reads
 * on any ground. Decoration: the button's name says it.
 */
const FacingDart = (props: { facing: UnitFacing }): JSX.Element => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    class={cx(
      'size-3.5 fill-current drop-shadow-[0_0_1.5px_color-mix(in_oklab,var(--color-shade)_85%,transparent)]',
      FACING_TURN[props.facing],
    )}
  >
    <path d="M12 3 19 21 12 16 5 21Z" />
  </svg>
);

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
   * Facings that can be chosen. Only these darts are rendered.
   * Omit or pass all eight when every facing is legal (e.g. setup).
   * Pass `[]` to render nothing.
   */
  enabledFacings?: readonly UnitFacing[];
  /** Optional highlight for the currently chosen facing. */
  selectedFacing?: UnitFacing;
  /** Stops every chevron from taking a click, while the choice is in flight. */
  disabled?: boolean;
  /** Extra classes for the pad, such as its stacking. */
  class?: string;
  /** Called with the facing the player picked. */
  onSelectFacing: (facing: UnitFacing) => void;
}

/**
 * Facing control laid out as a 3×3 pad (center empty).
 * Renders only the enabled facing darts — illegal directions are omitted.
 * The player picks which way a unit will face on its cell. Mounted by
 * `BoardCellBody` over the cell while a facing is owed; it calls back with
 * the choice and owns no state.
 */
const FacingArrowPad = (rawProps: FacingArrowPadProps): JSX.Element => {
  const props = mergeProps(
    { disabled: false, enabledFacings: unitFacings },
    rawProps,
  );

  const facings = createMemo((): UnitFacing[] => [...props.enabledFacings]);

  // The pad lies over the cell, so it takes no pointer events itself and only
  // its darts do: a click beside a dart still reaches the cell below.
  return (
    <fieldset
      class={cx(
        'pointer-events-none absolute inset-0 m-0 grid min-w-0 grid-cols-3 grid-rows-3 place-items-center border-0 p-0',
        props.class,
      )}
    >
      {/* The group is named by its legend, hidden from the eye because the */}
      {/* darts say what they are for. */}
      <legend class="sr-only">Choose facing</legend>
      {/* Illegal facings are omitted, not disabled: there is nothing to */}
      {/* explain. */}
      <For each={facings()}>
        {(facing) => {
          const isSelected = (): boolean => props.selectedFacing === facing;
          return (
            <button
              type="button"
              // The target is at least 24px (UI.md Input). A dart is gold, as
              // every legal choice is, white under the pointer and woad once
              // chosen: at this size a change of colour reads where a change
              // of size does not.
              // TODO(wrong): `focus-visible:outline-bronze` loses to the global `:focus-visible !important` rule, so it is dead; MATERIALS says a control does not choose its own focus colour. What would settle it: drop it.
              class={cx(
                'pointer-events-auto grid h-[85%] max-h-6 min-h-6 w-[85%] max-w-6 min-w-6 cursor-pointer place-items-center border-0 bg-transparent p-0 text-legal transition-colors duration-150 hover:text-hovered focus-visible:rounded-xs focus-visible:outline focus-visible:outline-bronze disabled:cursor-default disabled:opacity-35',
                isSelected() && 'text-chosen',
              )}
              style={{ 'grid-area': FACING_GRID_AREA[facing] }}
              // The cell's Q and E keys find the next dart by its facing.
              data-facing={facing}
              disabled={props.disabled}
              // TODO(composition): this name is built here from a facing label; UI.md says names come from application. What would settle it: application words the control's name ("Face north").
              aria-label={`Face ${unitFacingLabel(facing)}`}
              // TODO(misleading): `aria-pressed` is for a toggle; this is one choice among eight, so a radio group says it better. What would settle it: radios in the group, or aria-current.
              aria-pressed={isSelected()}
              onClick={(event) => {
                // The click is the facing's, not the cell's, so it must not
                // also select the cell under the pad.
                event.stopPropagation();

                // TODO(composition): the `disabled` attribute already stops a click, so this is a second guard (DESIGN: no belt and braces). What would settle it: drop it.
                if (props.disabled) {
                  return;
                }
                props.onSelectFacing(facing);
              }}
            >
              <FacingDart facing={facing} />
            </button>
          );
        }}
      </For>
    </fieldset>
  );
};

export { type FacingArrowPadProps, FacingArrowPad };
