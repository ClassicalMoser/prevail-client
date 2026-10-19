import {
  Control as CheckboxControl,
  Indicator as CheckboxIndicator,
  Input as CheckboxInput,
  Label as CheckboxLabelPrimitive,
  Root as CheckboxRoot,
} from '@kobalte/core/checkbox';
import type {
  CheckboxLabelProps as KobalteCheckboxLabelProps,
  CheckboxRootProps,
} from '@kobalte/core/checkbox';
import type { PolymorphicProps } from '@kobalte/core/polymorphic';
import { CheckIcon } from 'lucide-solid';
import { splitProps } from 'solid-js';
import type { ComponentProps, JSX, ValidComponent } from 'solid-js';
import { cx } from '@interface/lib';

/** Kobalte checkbox. Visuals are Tailwind; the vega preset supplied the first values. */
type CheckboxProps<T extends ValidComponent = 'div'> = PolymorphicProps<
  T,
  CheckboxRootProps<T>
> &
  Pick<ComponentProps<T>, 'class'>;

const Checkbox = <T extends ValidComponent = 'div'>(
  props: CheckboxProps<T>,
): JSX.Element => {
  const [local, others] = splitProps(props as CheckboxProps, ['class', 'id']);

  return (
    <CheckboxRoot
      data-slot="checkbox"
      class="peer data-disabled:cursor-not-allowed data-disabled:opacity-50"
      {...others}
    >
      <CheckboxInput
        data-slot="checkbox-input"
        class="peer sr-only"
        id={local.id}
      />
      <CheckboxControl
        class={cx(
          'relative flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input shadow-xs transition-shadow outline-none after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-primary group-has-disabled/field:opacity-50 dark:bg-input/30 dark:data-checked:bg-primary dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40',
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
    </CheckboxRoot>
  );
};

type CheckboxLabelProps<T extends ValidComponent = 'label'> = PolymorphicProps<
  T,
  KobalteCheckboxLabelProps<T>
> &
  Pick<ComponentProps<T>, 'class' | 'children'>;

const CheckboxLabel = <T extends ValidComponent = 'label'>(
  props: CheckboxLabelProps<T>,
): JSX.Element => {
  const [local, others] = splitProps(props as CheckboxLabelProps, [
    'class',
    'children',
  ]);

  return (
    <CheckboxLabelPrimitive
      data-slot="checkbox-label"
      class={cx(
        'text-sm leading-none font-medium peer-data-disabled:cursor-not-allowed peer-data-disabled:opacity-70',
        local.class,
      )}
      {...others}
    >
      {local.children}
    </CheckboxLabelPrimitive>
  );
};

export { type CheckboxProps, Checkbox, type CheckboxLabelProps, CheckboxLabel };
