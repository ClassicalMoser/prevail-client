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
 * - `gold` — the one invitation on a page. Black letters.
 * - `silver` — the main action in its context. Black letters.
 * - `bronze` — every other action. White letters.
 * - `iron` — destroys something. Iron is Mars, the blade. White letters. The
 *   label still has to say what goes; the metal is the second signal.
 * Gold and silver are heraldic metals, so their letters are a colour, given a
 * hairline stroke: dark letters on a light plate read thinner than light on
 * dark. Bronze and iron are dark working metals, lettered white.
 * A plate at full size is lettered in Cinzel: a few words at size, read at a
 * glance. A small plate (`sm`, `xs`), the kind that repeats down a list or
 * sits in a form, is lettered in Pagella bold small caps (`caps`), where
 * Cinzel costs legibility and, repeated, crowds the page.
 * The plate is square: its rims are straight gradients, and a radius would
 * only clip them.
 * A disabled plate stays opaque; `metal-plate` dulls it instead.
 */
const buttonVariants = cva({
  base: "group/button inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap text-sm font-medium transition-[translate] active:not-aria-[haspopup]:translate-y-px motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  variants: {
    variant: {
      iron: 'metal-plate metal-iron',
      silver: 'metal-plate metal-silver',
      bronze: 'metal-plate metal-bronze',
      gold: 'metal-plate metal-gold',
    },
    size: {
      default: 'h-9 gap-1.5 px-2.5 font-display tracking-wide',
      xs: "h-6 gap-1 px-2 text-xs caps font-bold [&_svg:not([class*='size-'])]:size-3",
      sm: 'h-8 gap-1 px-2.5 caps font-bold',
      lg: 'h-10 gap-1.5 px-2.5 font-display tracking-wide',
      /** The home page's invitations. */
      xl: 'h-11 gap-2 px-5 font-display tracking-wide',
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
  // Kobalte's polymorphic-props narrowing, the one assertion STYLE.md allows a primitive.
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
