import { useAuth } from '@application';
import { Button } from '../button';
import { Link } from '@tanstack/solid-router';
import { Show } from 'solid-js';
import type { JSX } from 'solid-js';

/* A nav link's target is at least 24px tall (UI.md Input). */
const navLinkClass =
  'inline-flex min-h-6 items-center font-body text-sm font-medium text-side-white';

/** A madder cloth banner across the top, its edge a thin arris. Type on it is white. */
// Mounted by `RootLayout` on every page except a seat or a watch. It shows the
// way around (Cards, and for a signed-in author Play and Armies) and the
// sign-in or sign-out button.
// TODO(composition): this calls `useAuth`, so a component that should be dumb is smart (`interface/README.md` names it as the one exception). Settle by `RootLayout` reading `useAuth` and passing accessors and `onLogin` / `onLogout` down.
export const AppNav = (): JSX.Element => {
  const auth = useAuth();

  return (
    // Madder cloth: the house red is the banner (MATERIALS, Dyes), and a dark
    // ground sets its letters in white (tincture: metal on colour).
    <header class="ground-dark edge-square texture-fabric-30 bg-madder text-side-white">
      <nav class="page-column flex items-center gap-6 px-4 py-3">
        {/* TODO(wrong): the wordmark is Cinzel `font-semibold`, but only the 400 cut is loaded, so the browser synthesises a bold. MATERIALS: Cinzel has no heavier cut. Settle by dropping `font-semibold`. */}
        <Link
          to="/"
          class="font-display text-lg font-semibold tracking-wide text-side-white"
        >
          Prevail
        </Link>
        {/* Cards are public; Play and Armies need a session, so they appear */}
        {/* only for a signed-in author. */}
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
        {/* While the session is checked, neither Log in nor Log out is */}
        {/* shown, so a signed-in author is not offered a login for a moment. */}
        <Show
          when={!auth.isLoading()}
          fallback={<span class="text-sm text-side-white">…</span>}
        >
          <Show
            when={auth.isAuthenticated()}
            fallback={
              // TODO(wrong): Log in and Log out are silver plates, and silver is the page's main action (MATERIALS, Controls); the nav is not the page's action. Settle by bronze for both.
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
              {/* The signed-in account is shown only where there is room */}
              {/* (the banner's `sm` breakpoint); on a narrow screen the */}
              {/* button alone stays. */}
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
