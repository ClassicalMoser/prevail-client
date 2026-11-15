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
 * Plate letters are Cinzel: a label of a few words, read at a glance.
 * The plate is square: its rims are straight gradients, and a radius would
 * only clip them.
 * A disabled plate stays opaque; `metal-plate` dulls it instead.
 */
const buttonVariants = cva({
  base: "group/button inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap text-sm font-medium transition-[translate] active:not-aria-[haspopup]:translate-y-px motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  variants: {
    // A variant is a metal, ranked by how much the action matters (see the
    // header above); the size says how much room the plate takes.
    variant: {
      /** Destroys something; the label still says what goes. */
      iron: 'metal-plate metal-iron',
      /** The main action in its context. */
      silver: 'metal-plate metal-silver',
      /** Every other action, and the default. */
      bronze: 'metal-plate metal-bronze',
      /** The one invitation on a page. */
      gold: 'metal-plate metal-gold',
    },
    size: {
      /**
       * The usual plate, tall enough for a 44px-ish pointer target with its
       * rim.
       */
      default: 'h-9 gap-1.5 px-2.5 font-display tracking-wide',
      /**
       * A plate set inside a row or a list, 24px, the smallest target (UI.md).
       */
      xs: "h-6 gap-1 px-2 text-xs font-display tracking-wide [&_svg:not([class*='size-'])]:size-3",
      /** A plate in a bar of controls, such as the card browser's. */
      sm: 'h-8 gap-1 px-2.5 font-display tracking-wide',
      // TODO(composition): the sizes `lg`, `icon` and `icon-lg` are used nowhere (searched src/). What would settle it: remove them, or use them.
      lg: 'h-10 gap-1.5 px-2.5 font-display tracking-wide',
      /** The home page's invitations. */
      xl: 'h-11 gap-2 px-5 font-display tracking-wide',
      icon: 'size-9',
      /**
       * A square plate for one icon, such as Remove, at the smallest target.
       */
      'icon-xs': "size-6 [&_svg:not([class*='size-'])]:size-3",
      /** A square plate for one icon, at the bar's height. */
      'icon-sm': 'size-8',
      'icon-lg': 'size-10',
    },
  },
  defaultVariants: {
    variant: 'bronze',
    size: 'default',
  },
});

/**
 * A button's props: Kobalte's, plus a metal and a size. Polymorphic, so a plate
 * can be a link.
 */
type ButtonProps<T extends ValidComponent = 'button'> = PolymorphicProps<
  T,
  ButtonRootProps<T>
> &
  VariantProps<typeof buttonVariants> &
  Pick<ComponentProps<T>, 'class'>;

/**
 * A metal plate the player presses to do something. Mounted by every page
 * and form for its actions; it reads only its variant, size and class and
 * hands the rest (disabled, onClick, aria-*) to Kobalte's button.
 */
const Button = <T extends ValidComponent = 'button'>(
  props: ButtonProps<T>,
): JSX.Element => {
  // Kobalte's polymorphic-props narrowing, the one assertion STYLE.md allows a primitive.
  const [local, others] = splitProps(props as ButtonProps, [
    'variant',
    'size',
    'class',
  ]);

  // The plate's look is chosen here from the two props, so a caller cannot
  // build a flat button by passing its own colour classes.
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
