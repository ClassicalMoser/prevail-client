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

const Checkbox = <T extends ValidComponent = 'div'>(
  props: CheckboxProps<T>,
): JSX.Element => {
  const [local, others] = splitProps(props as CheckboxProps, [
    'class',
    'id',
    'label',
  ]);

  return (
    <CheckboxRoot
      data-slot="checkbox"
      class="peer flex items-center gap-2 font-sans text-sm data-disabled:cursor-not-allowed data-disabled:opacity-50"
      {...others}
    >
      <CheckboxInput
        data-slot="checkbox-input"
        class="peer sr-only"
        id={local.id}
      />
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
