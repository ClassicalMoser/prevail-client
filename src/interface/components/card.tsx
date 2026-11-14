import { mergeProps, splitProps } from 'solid-js';
import type { ComponentProps, JSX } from 'solid-js';
import { cx } from '@interface/lib';

/**
 * What a card is made of, by the role it plays. Each role is written here
 * once, so a page names the role and every card in that role looks alike.
 * - `paper` — a sheet on the page or on a catalog: paper with a faint weave
 * - `leather` — a section of a card form, in buff leather
 * - `wood` — a shelf of armies, on the table's wood
 */
const CARD_SURFACES = {
  paper: 'texture-fabric-15 bg-paper',
  leather: 'texture-leather-30 bg-leather',
  wood: 'texture-wood-15 bg-wood',
} as const;

type CardSurface = keyof typeof CARD_SURFACES;

/** Card chrome. Visuals are Tailwind; the vega preset supplied the first values. */
type CardProps = ComponentProps<'div'> & {
  size?: 'default' | 'sm';
  /** The card's material, by role. A card is never a flat panel; paper is the default. */
  surface?: CardSurface;
};

const Card = (props: CardProps): JSX.Element => {
  const mergedProps = mergeProps(
    { size: 'default', surface: 'paper' } as const,
    props,
  );
  const [local, others] = splitProps(mergedProps, ['class', 'size', 'surface']);

  return (
    <div
      data-slot="card"
      data-size={local.size}
      class={cx(
        'group/card flex flex-col gap-6 overflow-hidden rounded-xl py-6 text-sm text-card-foreground shadow-xs ring-1 ring-foreground/10 has-[>img:first-child]:pt-0 data-[size=sm]:gap-4 data-[size=sm]:py-4 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl',
        CARD_SURFACES[local.surface],
        local.class,
      )}
      {...others}
    />
  );
};

type CardHeaderProps = ComponentProps<'div'>;

const CardHeader = (props: CardHeaderProps): JSX.Element => {
  const [local, others] = splitProps(props, ['class']);

  return (
    <div
      data-slot="card-header"
      class={cx(
        'group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-xl px-6 group-data-[size=sm]/card:px-4 has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-6 group-data-[size=sm]/card:[.border-b]:pb-4',
        local.class,
      )}
      {...others}
    />
  );
};

type CardTitleProps = ComponentProps<'div'>;

const CardTitle = (props: CardTitleProps): JSX.Element => {
  const [local, others] = splitProps(props, ['class']);

  return (
    <div
      data-slot="card-title"
      class={cx(
        'font-heading text-base leading-normal font-medium group-data-[size=sm]/card:text-sm',
        local.class,
      )}
      {...others}
    />
  );
};

type CardDescriptionProps = ComponentProps<'div'>;

const CardDescription = (props: CardDescriptionProps): JSX.Element => {
  const [local, others] = splitProps(props, ['class']);

  return (
    <div
      data-slot="card-description"
      class={cx('text-sm text-muted-foreground', local.class)}
      {...others}
    />
  );
};

type CardActionProps = ComponentProps<'div'>;

const CardAction = (props: CardActionProps): JSX.Element => {
  const [local, others] = splitProps(props, ['class']);

  return (
    <div
      data-slot="card-action"
      class={cx(
        'col-start-2 row-span-2 row-start-1 self-start justify-self-end',
        local.class,
      )}
      {...others}
    />
  );
};

type CardContentProps = ComponentProps<'div'>;

const CardContent = (props: CardContentProps): JSX.Element => {
  const [local, others] = splitProps(props, ['class']);

  return (
    <div
      data-slot="card-content"
      class={cx('px-6 group-data-[size=sm]/card:px-4', local.class)}
      {...others}
    />
  );
};

type CardFooterProps = ComponentProps<'div'>;

const CardFooter = (props: CardFooterProps): JSX.Element => {
  const [local, others] = splitProps(props, ['class']);

  return (
    <div
      data-slot="card-footer"
      class={cx(
        'flex items-center rounded-b-xl px-6 group-data-[size=sm]/card:px-4 [.border-t]:pt-6 group-data-[size=sm]/card:[.border-t]:pt-4',
        local.class,
      )}
      {...others}
    />
  );
};

export {
  type CardSurface,
  type CardProps,
  Card,
  type CardHeaderProps,
  CardHeader,
  type CardTitleProps,
  CardTitle,
  type CardDescriptionProps,
  CardDescription,
  type CardActionProps,
  CardAction,
  type CardContentProps,
  CardContent,
  type CardFooterProps,
  CardFooter,
};
