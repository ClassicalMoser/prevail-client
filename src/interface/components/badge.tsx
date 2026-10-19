import { Root } from '@kobalte/core/badge';
import type { BadgeRootProps } from '@kobalte/core/badge';
import type { PolymorphicProps } from '@kobalte/core/polymorphic';
import type { VariantProps } from 'cva';
import { splitProps } from 'solid-js';
import type { JSX, ValidComponent } from 'solid-js';
import { cva } from '@interface/lib';

/** Kobalte badge. Visuals are Tailwind; the vega preset supplied the first values. */
const badgeVariants = cva({
  base: 'group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!',
  variants: {
    variant: {
      default: 'bg-primary text-primary-foreground [a]:hover:bg-primary/80',
      secondary:
        'bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80',
      destructive:
        'bg-destructive/10 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 [a]:hover:bg-destructive/20',
      outline:
        'border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground',
      ghost:
        'hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50',
      link: 'text-primary underline-offset-4 hover:underline',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

type BadgeProps<T extends ValidComponent = 'span'> = PolymorphicProps<
  T,
  BadgeRootProps<T>
> &
  VariantProps<typeof badgeVariants>;

const Badge = <T extends ValidComponent = 'span'>(
  props: BadgeProps<T>,
): JSX.Element => {
  const [local, others] = splitProps(props as BadgeProps, ['class', 'variant']);

  return (
    <Root
      class={badgeVariants({ variant: local.variant, class: local.class })}
      data-slot="badge"
      data-variant={local.variant}
      {...others}
    />
  );
};

export { badgeVariants, type BadgeProps, Badge };
