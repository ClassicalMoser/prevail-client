import {
  Control as CheckboxControl,
  Indicator as CheckboxIndicator,
  Input as CheckboxInput,
  Label as CheckboxLabelPrimitive,
  Root as CheckboxRoot,
} from '@kobalte/core/checkbox';
import type { CheckboxRootProps } from '@kobalte/core/checkbox';
import type { PolymorphicProps } from '@kobalte/core/polymorphic';
import { CheckIcon } from 'lucide-solid';
import { Show, splitProps } from 'solid-js';
import type { ComponentProps, JSX, ValidComponent } from 'solid-js';
import { cx } from '@interface/lib';

/**
 * Kobalte checkbox. The box is a well; checked, it holds a bronze inlay.
 * Its label is Kobalte's, tied to the hidden input. Wrapping the checkbox in a
 * <label> instead made a click on the box toggle it and the label toggle it
 * back.
 */
type CheckboxProps<T extends ValidComponent = 'div'> = PolymorphicProps<
  T,
  CheckboxRootProps<T>
> &
  Pick<ComponentProps<T>, 'class'> & {
    /** What the checkbox decides, beside the box. */
    label?: JSX.Element;
  };

/**
 * A box the player ticks to say yes or no to one thing, with its label. Used
 * by the card and army forms; it reads `label`, `id` and `class` and hands
 * the rest (checked, onChange, disabled) to Kobalte.
 */
const Checkbox = <T extends ValidComponent = 'div'>(
  props: CheckboxProps<T>,
): JSX.Element => {
  const [local, others] = splitProps(props as CheckboxProps, [
    'class',
    'id',
    'label',
  ]);

  // The real input is hidden but stays in the tab order, so the keyboard and
  // screen readers meet a native checkbox; the sighted box is its control.
  // TODO(wrong): a disabled checkbox fades with `opacity-50`; MATERIALS says a disabled plate is dulled, never faded. What would settle it: dull the well, not the whole control.
  return (
    <CheckboxRoot
      data-slot="checkbox"
      class="peer flex items-center gap-2 text-sm data-disabled:cursor-not-allowed data-disabled:opacity-50"
      {...others}
    >
      <CheckboxInput
        data-slot="checkbox-input"
        class="peer sr-only"
        id={local.id}
      />
      {/* The focus ring is drawn on the box when the hidden input has */}
      {/* focus, and the pseudo-element widens the pointer target to 24px+. */}
      {/* TODO(misleading): checked is a flat `bg-bronze`, not a metal inlay */}
      {/* as MATERIALS describes; what would settle it: a bronze inlay with */}
      {/* the plate's lighting. */}
      <CheckboxControl
        class={cx(
          'sunk peer-focus-visible:focus-ring relative flex size-4 shrink-0 items-center justify-center rounded-sm after:absolute after:-inset-x-3 after:-inset-y-2 data-checked:bg-bronze data-checked:text-side-white',
          local.class,
        )}
      >
        <CheckboxIndicator
          data-slot="checkbox-indicator"
          class="grid place-content-center text-current transition-none [&>svg]:size-3.5"
        >
          <CheckIcon class="size-3.5" />
        </CheckboxIndicator>
      </CheckboxControl>
      <Show when={local.label !== undefined}>
        <CheckboxLabelPrimitive data-slot="checkbox-label">
          {local.label}
        </CheckboxLabelPrimitive>
      </Show>
    </CheckboxRoot>
  );
};

export { type CheckboxProps, Checkbox };
