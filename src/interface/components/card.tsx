import { mergeProps, splitProps } from 'solid-js';
import type { ComponentProps, JSX } from 'solid-js';
import { cx } from '@interface/lib';

/**
 * What a card is made of, by the role it plays. Each role is written here
 * once, so a page names the role and every card in that role looks alike.
 * - `notice` — an error, a list of issues, an empty state: lettered on plaster
 * - `leather` — a section of a card form: pale undyed hide, dark letters
 * - `table` — the play table: bare natural oak, so its lettering lies on a record set on it
 * - `folio` — a lettered panel that holds records, such as a shelf of armies: madder-dyed hide, the banner's house red, light letters
 * Each sets its own inks, so a light card on a dark one reads, and back.
 */
const CARD_SURFACES = {
  notice: 'ground-light texture-stone-60 bg-plaster',
  leather: 'ground-light texture-leather-30 bg-leather',
  table: 'texture-wood-15 bg-wood',
  folio: 'ground-dark texture-leather-15 bg-madder',
} as const;

type CardSurface = keyof typeof CARD_SURFACES;

/** A surface's material classes, for a panel in a card's role that is not a div, such as a form section's fieldset. */
const cardSurfaceClass = (surface: CardSurface): string =>
  CARD_SURFACES[surface];

/** A raised panel of one material. Its edge is shade, not a stroke. */
type CardProps = ComponentProps<'div'> & {
  size?: 'default' | 'sm';
  /** The card's material, by role. A card is never a flat panel, and there is no default. */
  surface: CardSurface;
};

const Card = (props: CardProps): JSX.Element => {
  const mergedProps = mergeProps({ size: 'default' } as const, props);
  const [local, others] = splitProps(mergedProps, ['class', 'size', 'surface']);

  return (
    <div
      data-slot="card"
      data-size={local.size}
      class={cx(
        'raised group/card flex flex-col gap-6 overflow-hidden rounded-xl py-6 text-sm text-card-foreground data-[size=sm]:gap-4 data-[size=sm]:py-4',
        cardSurfaceClass(local.surface),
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
        'group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-xl px-6 group-data-[size=sm]/card:px-4 has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto]',
        local.class,
      )}
      {...others}
    />
  );
};

type CardTitleProps = ComponentProps<'h2'>;

/**
 * A card's title is a heading: each card is a section of its page, so a
 * screen reader's heading list finds it. Every card sits directly under the
 * page's h1, so it is an h2.
 */
const CardTitle = (props: CardTitleProps): JSX.Element => {
  const [local, others] = splitProps(props, ['class', 'children']);

  return (
    <h2
      data-slot="card-title"
      class={cx(
        'heading text-base leading-normal font-medium group-data-[size=sm]/card:text-sm',
        local.class,
      )}
      {...others}
    >
      {local.children}
    </h2>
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
        'flex items-center rounded-b-xl px-6 group-data-[size=sm]/card:px-4',
        local.class,
      )}
      {...others}
    />
  );
};

export {
  type CardSurface,
  cardSurfaceClass,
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
