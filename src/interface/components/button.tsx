import { Root } from '@kobalte/core/button';
import type { ButtonRootProps } from '@kobalte/core/button';
import type { PolymorphicProps } from '@kobalte/core/polymorphic';
import type { VariantProps } from 'cva';
import { splitProps } from 'solid-js';
import type { ComponentProps, JSX, ValidComponent } from 'solid-js';
import { cva } from '@interface/lib';

/**
 * Kobalte button. Every button is a metal plate; there is no flat variant.
 * The plates run gold, silver, bronze, the old order of the metals; iron
 * stands apart. Bronze is the default.
 * - `gold` — the one invitation on a page. Black Cinzel.
 * - `silver` — the main action in its context. Black Cinzel.
 * - `bronze` — every other action. White Cinzel.
 * - `iron` — destroys something. Iron is Mars, the blade. White Cinzel. The
 *   label still has to say what goes; the metal is the second signal.
 * Gold and silver are heraldic metals, so their letters are a colour, given a
 * hairline stroke: dark letters on a light plate read thinner than light on
 * dark. Bronze and iron are dark working metals, lettered white.
 * Plate letters are Cinzel: a label of a few words at size, read at a glance.
 * Smaller lettering is Pagella small caps (`caps`).
 * The plate is square: its rims are straight gradients, and a radius would
 * only clip them.
 * A disabled plate stays opaque; `metal-plate` dulls it instead.
 */
const buttonVariants = cva({
  base: "group/button inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap text-sm font-medium transition-[translate] active:not-aria-[haspopup]:translate-y-px motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  variants: {
    variant: {
      iron: 'metal-plate metal-iron font-display tracking-wide  ',
      silver: 'metal-plate metal-silver font-display tracking-wide  ',
      bronze: 'metal-plate metal-bronze font-display tracking-wide  ',
      gold: 'metal-plate metal-gold font-display tracking-wide  ',
    },
    size: {
      default: 'h-9 gap-1.5 px-2.5',
      xs: "h-6 gap-1 px-2 text-xs [&_svg:not([class*='size-'])]:size-3",
      sm: 'h-8 gap-1 px-2.5',
      lg: 'h-10 gap-1.5 px-2.5',
      icon: 'size-9',
      'icon-xs': "size-6 [&_svg:not([class*='size-'])]:size-3",
      'icon-sm': 'size-8',
      'icon-lg': 'size-10',
    },
  },
  defaultVariants: {
    variant: 'bronze',
    size: 'default',
  },
});

type ButtonProps<T extends ValidComponent = 'button'> = PolymorphicProps<
  T,
  ButtonRootProps<T>
> &
  VariantProps<typeof buttonVariants> &
  Pick<ComponentProps<T>, 'class'>;

const Button = <T extends ValidComponent = 'button'>(
  props: ButtonProps<T>,
): JSX.Element => {
  // TODO(composition): STYLE.md forbids type assertions; this is Kobalte's polymorphic-props pattern, also in checkbox and separator. Settle whether the pattern is an allowed exception.
  const [local, others] = splitProps(props as ButtonProps, [
    'variant',
    'size',
    'class',
  ]);

  return (
    <Root
      class={buttonVariants({
        variant: local.variant,
        size: local.size,
        class: local.class,
      })}
      data-slot="button"
      {...others}
    />
  );
};

export { buttonVariants, type ButtonProps, Button };
