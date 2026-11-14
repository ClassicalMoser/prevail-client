import { Outlet, useRouterState } from '@tanstack/solid-router';
import { AppNav } from '@interface/components';
import { Show } from 'solid-js';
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

export function RootLayout(): JSX.Element {
  const hideAppNav = useRouterState({
    select: (state) => isImmersivePlayPath(state.location.pathname),
  });

  return (
    // One scrollbar, the window's full height: the frame itself scrolls, and
    // the banner sticks to its top. A page that fills the window (the play
    // table, the army builder) gets exactly the height under the banner. The
    // frame is positioned, so every absolutely positioned descendant (each
    // visually hidden label is one) is placed and clipped inside it rather
    // than against the page, where it gave the document a second scrollbar.
    <div class="texture-stone-60 relative flex h-dvh flex-col overflow-y-auto bg-plaster text-foreground">
      <Show when={!hideAppNav()}>
        <div class="sticky top-0 z-40 shrink-0">
          <AppNav />
        </div>
      </Show>
      <div class="min-h-0 flex-1">
        <Outlet />
      </div>
    </div>
  );
}
