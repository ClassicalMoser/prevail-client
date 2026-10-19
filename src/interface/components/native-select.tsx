import { ChevronDown } from 'lucide-solid';
import { mergeProps, splitProps } from 'solid-js';
import type { ComponentProps, JSX } from 'solid-js';
import { cx } from '@interface/lib';

/** Native select. Visuals are Tailwind; the vega preset supplied the first values. */
type NativeSelectProps = ComponentProps<'select'> & {
  size?: 'sm' | 'default';
};

const NativeSelect = (props: NativeSelectProps): JSX.Element => {
  const mergedProps = mergeProps({ size: 'default' }, props);
  const [local, others] = splitProps(mergedProps, ['class', 'size']);

  return (
    <div
      class={cx(
        'group/native-select relative w-full has-[select:disabled]:opacity-50',
        local.class,
      )}
      data-slot="native-select-wrapper"
      data-size={local.size}
    >
      <select
        data-slot="native-select"
        data-size={local.size}
        class="h-9 w-full min-w-0 appearance-none rounded-md border border-input bg-transparent py-1 pr-8 pl-2.5 text-sm shadow-xs transition-[color,box-shadow] outline-none select-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 data-[size=sm]:h-8 dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 selection:bg-primary selection:text-primary-foreground"
        {...others}
      />
      <ChevronDown
        class="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground select-none"
        data-slot="native-select-icon"
      />
    </div>
  );
};

const NativeSelectOption = (props: ComponentProps<'option'>): JSX.Element => (
  <option data-slot="native-select-option" {...props} />
);

const NativeSelectOptGroup = (
  props: ComponentProps<'optgroup'>,
): JSX.Element => {
  const [local, others] = splitProps(props, ['class']);

  return (
    <optgroup
      data-slot="native-select-optgroup"
      class={cx(local.class)}
      {...others}
    />
  );
};

export {
  type NativeSelectProps,
  NativeSelect,
  NativeSelectOption,
  NativeSelectOptGroup,
};
