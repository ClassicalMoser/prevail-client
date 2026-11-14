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
  width?: 'default' | 'narrow';
  class?: string;
  children: JSX.Element;
}): JSX.Element => (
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
  title: string;
  lede?: string;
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
  to: LinkProps['to'];
  label: string;
}): JSX.Element => (
  <Link to={props.to} class={buttonVariants({ variant: 'bronze', size: 'sm' })}>
    <span aria-hidden="true">←</span> {props.label}
  </Link>
);

export { BackLink, Page, PageHeader };
