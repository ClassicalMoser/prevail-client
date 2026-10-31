import { Outlet, useRouterState } from '@tanstack/solid-router';
import { AppNav } from '@interface/components';
import { Show } from 'solid-js';
import type { JSX } from 'solid-js';

/**
 * Full-table routes hide the app nav.
 * A seat is `/play/:gameId/white|black`.
 * A bot-vs-bot watch is `/play/bot-vs-bot/:gameId`.
 * The ground is light limestone. A page that paints its own surface covers it.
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
    <div class="texture-stone-30 flex h-dvh flex-col overflow-hidden bg-limestone text-foreground">
      <Show when={!hideAppNav()}>
        <AppNav />
      </Show>
      <div class="min-h-0 flex-1 overflow-y-auto">
        <Outlet />
      </div>
    </div>
  );
}
