import { splitProps } from 'solid-js';
import type { ComponentProps, JSX } from 'solid-js';
import { cx } from '@interface/lib';

/** Text input: a well cut into the surface it sits on. */
type InputProps = ComponentProps<'input'>;

/**
 * A text field the player types into. Used inside `FormField` and the card
 * and army forms; it reads `class` and passes the rest (value, onInput, id)
 * to the native input, so the label and the browser's own behaviour stay.
 */
const Input = (props: InputProps): JSX.Element => {
  const [local, others] = splitProps(props, ['class']);

  // A field is a well in its host, so its letters read the host's inks
  // (MATERIALS.md Tincture): dark on a light ground, light on a dark one.
  return (
    <input
      data-slot="input"
      class={cx(
        'sunk h-9 w-full min-w-0 rounded-md px-2.5 py-1 text-base text-foreground file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground disabled:text-muted-foreground md:text-sm',
        local.class,
      )}
      {...others}
    />
  );
};

export { type InputProps, Input };
