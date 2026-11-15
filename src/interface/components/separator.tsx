import type { PolymorphicProps } from '@kobalte/core/polymorphic';
import { Separator as SeparatorPrimitive } from '@kobalte/core/separator';
import type { SeparatorRootProps } from '@kobalte/core/separator';
import { mergeProps, splitProps } from 'solid-js';
import type { ComponentProps, JSX, ValidComponent } from 'solid-js';
import { cx } from '@interface/lib';

/** Kobalte separator. Visuals are Tailwind. */
type SeparatorProps<T extends ValidComponent = 'hr'> = PolymorphicProps<
  T,
  SeparatorRootProps<T>
> &
  Pick<ComponentProps<T>, 'class'>;

/**
 * A divider: a shaded wall beside a lit one, a pixel each, never a stroke.
 * It reads `class` and Kobalte's orientation.
 */
// TODO(composition): nothing mounts `Separator` (searched src/); it is exported from `index.ts` only. What would settle it: remove it, or use it.
const Separator = <T extends ValidComponent = 'hr'>(
  props: SeparatorProps<T>,
): JSX.Element => {
  // A divider runs across by default; a vertical one is asked for.
  const mergedProps = mergeProps({ orientation: 'horizontal' } as const, props);
  const [local, others] = splitProps(mergedProps as SeparatorProps, ['class']);

  return (
    <SeparatorPrimitive
      data-slot="separator"
      class={cx(
        'groove-line shrink-0 data-[orientation=horizontal]:h-0.5 data-[orientation=vertical]:h-full data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-0.5',
        local.class,
      )}
      {...others}
    />
  );
};

export { type SeparatorProps, Separator };
