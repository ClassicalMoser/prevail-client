import { Root } from '@kobalte/core/button';
import type { ButtonRootProps } from '@kobalte/core/button';
import type { PolymorphicProps } from '@kobalte/core/polymorphic';
import type { VariantProps } from 'cva';
import { splitProps } from 'solid-js';
import type { ComponentProps, JSX, ValidComponent } from 'solid-js';
import { cva } from '@interface/lib';

/**
 * Kobalte button. The plates run gold, silver, bronze, the old order of the
 * metals; iron stands apart.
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
 * The rims are straight gradients, so a radius clips them before they meet.
 * The size utilities set their own radius after the variant, and the compound
 * class puts the square plate back last.
 * A disabled plate stays opaque; `metal-plate` dulls it instead.
 */
const buttonVariants = cva({
  base: "group/button inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap rounded-md border border-transparent bg-clip-padding text-sm font-medium outline-none transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  variants: {
    variant: {
      default: 'bg-primary text-primary-foreground hover:bg-primary/80',
      outline:
        'border-border bg-background shadow-xs hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50',
      secondary:
        'bg-secondary text-secondary-foreground hover:bg-secondary/80 aria-expanded:bg-secondary aria-expanded:text-secondary-foreground',
      ghost:
        'hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50',
      link: 'text-primary underline-offset-4 hover:underline',
      iron: 'metal-plate metal-iron font-display tracking-wide focus-visible:border-side-white focus-visible:ring-side-white/50',
      silver:
        'metal-plate metal-silver font-display tracking-wide focus-visible:border-side-black focus-visible:ring-side-black/40',
      bronze:
        'metal-plate metal-bronze font-display tracking-wide focus-visible:border-side-white focus-visible:ring-side-white/50',
      gold: 'metal-plate metal-gold font-display tracking-wide focus-visible:border-side-black focus-visible:ring-side-black/40',
    },
    size: {
      default:
        'h-9 gap-1.5 px-2.5 in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2',
      xs: "h-6 gap-1 rounded-[min(var(--radius-md),8px)] px-2 text-xs in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
      sm: 'h-8 gap-1 rounded-[min(var(--radius-md),10px)] px-2.5 in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5',
      lg: 'h-10 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3',
      icon: 'size-9',
      'icon-xs':
        "size-6 rounded-[min(var(--radius-md),8px)] in-data-[slot=button-group]:rounded-md [&_svg:not([class*='size-'])]:size-3",
      'icon-sm':
        'size-8 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-md',
      'icon-lg': 'size-10',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
  compoundVariants: [
    {
      variant: ['iron', 'bronze', 'silver', 'gold'],
      class: 'rounded-none border-0 disabled:opacity-100',
    },
  ],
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
