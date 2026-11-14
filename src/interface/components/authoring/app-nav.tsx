import { useAuth } from '@application';
import { Button } from '../button';
import { Link } from '@tanstack/solid-router';
import { Show } from 'solid-js';
import type { JSX } from 'solid-js';

/* A nav link's target is at least 24px tall (UI.md Input). */
const navLinkClass =
  'inline-flex min-h-6 items-center text-sm font-medium text-side-white';

// TODO(misleading): the bar is a madder cloth banner (texture-fabric-30 bg-madder), not a stone lintel, and its arris is edge-square, not shade along the bottom.
/** Dark stone lintel. Shade only along the bottom. Type on it is white. */
export const AppNav = (): JSX.Element => {
  const auth = useAuth();

  return (
    <header class="ground-dark edge-square texture-fabric-30 bg-madder text-side-white">
      <nav class="container mx-auto flex items-center gap-6 px-4 py-3">
        <Link
          to="/"
          class="font-display text-lg font-semibold tracking-wide text-side-white"
        >
          Prevail
        </Link>
        <div class="flex flex-1 items-center gap-4">
          <Link to="/cards" class={navLinkClass}>
            Cards
          </Link>
          <Show when={!auth.isLoading() && auth.isAuthenticated()}>
            <Link to="/play" class={navLinkClass}>
              Play
            </Link>
            <Link to="/armies" class={navLinkClass}>
              Armies
            </Link>
          </Show>
        </div>
        <Show
          when={!auth.isLoading()}
          fallback={<span class="text-sm text-side-white">…</span>}
        >
          <Show
            when={auth.isAuthenticated()}
            fallback={
              <Button
                type="button"
                variant="silver"
                size="sm"
                onClick={auth.login}
              >
                Log in
              </Button>
            }
          >
            <div class="flex items-center gap-3">
              <Show when={auth.authUser()?.email}>
                {(email) => (
                  <span class="hidden text-sm text-side-white sm:inline">
                    {email()}
                  </span>
                )}
              </Show>
              <Button
                type="button"
                variant="silver"
                size="sm"
                onClick={auth.logout}
              >
                Log out
              </Button>
            </div>
          </Show>
        </Show>
      </nav>
    </header>
  );
};
