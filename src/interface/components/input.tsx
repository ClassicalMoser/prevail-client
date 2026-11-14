import { splitProps } from 'solid-js';
import type { ComponentProps, JSX } from 'solid-js';
import { cx } from '@interface/lib';

/** Text input: a well cut into the surface it sits on. */
type InputProps = ComponentProps<'input'>;

const Input = (props: InputProps): JSX.Element => {
  const [local, others] = splitProps(props, ['class']);

  // TODO(composition): the ink is fixed (text-side-black, placeholder and disabled text-ink-muted), where MATERIALS.md has text read the ground's variables. Every field sits on a light ground today. Settle by reading the variables or by stating that fields stay on light grounds.
  return (
    <input
      data-slot="input"
      class={cx(
        'sunk h-9 w-full min-w-0 rounded-md px-2.5 py-1 text-base text-side-black transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-ink-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:text-ink-muted md:text-sm',
        local.class,
      )}
      {...others}
    />
  );
};

export { type InputProps, Input };
