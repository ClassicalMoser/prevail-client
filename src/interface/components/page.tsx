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
 * The h1 of a page with no work on it (a sign-in, an error), cut into the
 * plaster as an inscription, and the page's actions at its end. A working
 * page puts its title on its table top instead (`TableTop`, `TitlePlate`). Anything read under the title, a lede or a version, is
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

/** A working page's h1: a bronze plate at the head of its table top. */
const TitlePlate = (props: {
  /** The page's title. */
  children: JSX.Element;
}): JSX.Element => <h1 class="title-plate self-start">{props.children}</h1>;

/**
 * A table top: a board of natural oak that a working page's work is laid out
 * on, the whole of it: the page's title and actions at its head, its pieces
 * (a folio, a form's sheets, a preview) on it with oak showing between them,
 * and any closing actions at its foot. Wood is furniture, so it is bounded,
 * never the page ground, and it carries no lettering itself: the title is a
 * plate on it, and what is read lies on hide or cloth, the less lasting on
 * the more. A page with no work on it (a sign-in, an error) has no table and
 * keeps its inscription on the stone (`PageHeader`).
 */
const TableTop = (props: {
  /** The head's left end: the title plate, after a back link if there is one. */
  head?: JSX.Element;
  /** The page's actions, at the head's right end. */
  actions?: JSX.Element;
  /** Closing actions, at the foot's right end. */
  foot?: JSX.Element;
  /** Extra classes for the board, such as its height. */
  class?: string;
  /** The pieces that lie on the table. */
  children: JSX.Element;
}): JSX.Element => (
  <div
    // `rounded-xl` is a soft corner; see the mark on `Card`.
    class={cx(
      'raised texture-wood-15 flex min-w-0 flex-col gap-4 rounded-xl bg-wood p-4 sm:gap-5 sm:p-5',
      props.class,
    )}
  >
    <Show when={props.head !== undefined || props.actions !== undefined}>
      <div class="flex shrink-0 flex-wrap items-center gap-3">
        <div class="flex min-w-0 flex-wrap items-center gap-3">
          {props.head}
        </div>
        <Show when={props.actions !== undefined}>
          {/* Right-aligned, and a row that wraps goes above the last, so the */}
          {/* last action keeps the bottom right corner. */}
          <div class="ml-auto flex flex-wrap-reverse items-center justify-end gap-2">
            {props.actions}
          </div>
        </Show>
      </div>
    </Show>
    {props.children}
    <Show when={props.foot !== undefined}>
      <div class="flex shrink-0 flex-wrap-reverse justify-end gap-2">
        {props.foot}
      </div>
    </Show>
  </div>
);

export { BackLink, Page, PageHeader, TableTop, TitlePlate };
