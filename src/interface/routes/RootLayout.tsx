import { routeDocumentTitle } from '@application';
import { Outlet, useRouterState } from '@tanstack/solid-router';
import { AppNav, CardInspectLayer } from '@interface/components';
import { createEffect, Show } from 'solid-js';
import type { JSX } from 'solid-js';

/**
 * Full-table routes hide the app nav.
 * A seat is `/play/:gameId/white|black`.
 * A bot-vs-bot watch is `/play/bot-vs-bot/:gameId`.
 * The ground is lime plaster. A page that paints its own surface covers it.
 */
const isImmersivePlayPath = (pathname: string): boolean => {
  const seat = /^\/play\/[^/]+\/(?:white|black)\/?$/u.test(pathname);
  const watch = /^\/play\/bot-vs-bot\/[^/]+\/?$/u.test(pathname);
  return seat || watch;
};

/**
 * The frame around every page: a full-height plaster scroller with the app nav
 * on top, except on a seat or a watch, where the table fills the window.
 * Mounted once by `routeTree` as the root route.
 */
// TODO(wrong): nothing here moves focus or announces a route change (WCAG 2.4.3), so after a link press focus stays on the old link. The document title is set below; settle the rest by a focus move to the page's heading in this frame.
export function RootLayout(): JSX.Element {
  // The nav is hidden by path, not by a page prop, so a page need not know it
  // is immersive.
  const hideAppNav = useRouterState({
    select: (state) => isImmersivePlayPath(state.location.pathname),
  });

  // The tab and the history name the page, not the site alone (WCAG 2.4.2). A
  // route change is told to a screen reader by the title and the new page's
  // `<h1>`; no extra announcement is made. An effect, not a memo: it keeps the
  // document's title, which lives outside Solid, in step with the route.
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  createEffect(() => {
    document.title = routeDocumentTitle(pathname());
  });

  return (
    // One scrollbar, the window's full height: the frame itself scrolls, and
    // the banner sticks to its top. A page that fills the window (the play
    // table, the army builder) gets exactly the height under the banner. The
    // frame is positioned, so every absolutely positioned descendant (each
    // visually hidden label is one) is placed and clipped inside it rather
    // than against the page, where it gave the document a second scrollbar.
    <div class="texture-stone-60 relative flex h-dvh flex-col overflow-y-auto bg-plaster text-foreground">
      {/* The banner sticks to the top so the way home is always in reach. */}
      <Show when={!hideAppNav()}>
        <div class="sticky top-0 z-40 shrink-0">
          <AppNav />
        </div>
      </Show>
      {/* `min-h-0` lets a page that fills the window shrink to the space */}
      {/* under the banner instead of pushing the frame taller. */}
      <div class="min-h-0 flex-1">
        <Outlet />
      </div>
      {/* Hold Alt over any card to see it large, on every page alike. */}
      <CardInspectLayer />
    </div>
  );
}
