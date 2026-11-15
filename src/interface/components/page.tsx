import { Link } from '@tanstack/solid-router';
import type { LinkProps } from '@tanstack/solid-router';
import { Show } from 'solid-js';
import type { JSX } from 'solid-js';
import { cx } from '@interface/lib';
import { buttonVariants } from './button';

/**
 * A page of the site: one column on the plaster ground. `narrow` for a page
 * that is a single form. A page that fills the window, such as the play
 * table or the army builder, lays out its own `<main>`.
 */
const Page = (props: {
  /** `narrow` for a page that is a single form. */
  width?: 'default' | 'narrow';
  /** Extra classes for the column. */
  class?: string;
  /** The page's content. */
  children: JSX.Element;
}): JSX.Element => (
  // The one `<main>` of the page, so a screen reader can jump to it.
  <main
    class={cx(
      'page-column flex flex-col gap-6 p-4 py-8',
      props.width === 'narrow' && 'max-w-2xl',
      props.class,
    )}
  >
    {props.children}
  </main>
);

/**
 * A page's h1, cut into the plaster as an inscription, and the page's
 * actions at its end. Anything read under the title, a lede or a version, is
 * on a record: bare plaster takes inscriptions only (MATERIALS.md Lettering).
 * The actions move under the title when the header is narrow.
 */
const PageHeader = (props: {
  /** The page's h1. */
  title: string;
  /** A line under the title, set on a record. */
  lede?: string;
  /** The page's actions, at the end of the title's row. */
  actions?: JSX.Element;
}): JSX.Element => (
  <div class="@container">
    <div class="flex flex-col gap-4 @wide:flex-row @wide:items-center @wide:justify-between">
      <div class="flex min-w-0 flex-col items-start gap-2">
        <h1 class="inscription">{props.title}</h1>
        <Show when={props.lede}>
          {(lede) => (
            <p class="record rounded-sm px-3 py-1.5 text-sm text-muted-foreground">
              {lede()}
            </p>
          )}
        </Show>
      </div>
      <Show when={props.actions !== undefined}>
        {/* Right-aligned, and a row that wraps goes above the last, so the last action keeps the bottom right corner. */}
        <div class="flex flex-wrap-reverse justify-end gap-2">
          {props.actions}
        </div>
      </Show>
    </div>
  </div>
);

/** Back to the page a sub-page belongs to: a bronze plate, its arrow hidden from assistive technology. */
const BackLink = (props: {
  /** The page to return to. */
  to: LinkProps['to'];
  /** The words on the plate; the arrow is added. */
  label: string;
}): JSX.Element => (
  // A link, since it goes to a page, drawn as a plate to match the actions.
  <Link to={props.to} class={buttonVariants({ variant: 'bronze', size: 'sm' })}>
    <span aria-hidden="true">←</span> {props.label}
  </Link>
);

/**
 * A table top: a board of natural oak that work is laid out on, such as the
 * card browser's folio, the army builder's roster and catalog, or a card
 * editor's preview. Wood is furniture, so it is bounded, never the page
 * ground, and it carries no lettering itself: what lies on it does. Hide and
 * cloth lie on wood, the less lasting on the more.
 */
const TableTop = (props: {
  /** Extra classes for the board, such as its height. */
  class?: string;
  /** What lies on the table. */
  children: JSX.Element;
}): JSX.Element => (
  <div
    // `rounded-xl` is a soft corner; see the mark on `Card`.
    class={cx(
      'raised texture-wood-15 rounded-xl bg-wood p-3 sm:p-4',
      props.class,
    )}
  >
    {props.children}
  </div>
);

export { BackLink, Page, PageHeader, TableTop };
