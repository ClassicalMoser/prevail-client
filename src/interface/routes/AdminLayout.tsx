import { useAuth } from '@application';
import { Button, Notice, Page, PageHeader } from '@interface/components';
import { Outlet } from '@tanstack/solid-router';
import { Show } from 'solid-js';
import type { JSX } from 'solid-js';

/**
 * The gate in front of every signed-in route (card editors, armies, play). A
 * visitor sees one of three things: a short wait while the session is checked,
 * a sign-in prompt, or the page they asked for. Mounted by `routeTree` as the
 * parent of those routes. It reads `useAuth` for the session state and `login`.
 */
export function AdminLayout(): JSX.Element {
  const auth = useAuth();

  return (
    // The session check comes first, so a signed-in author is not shown a
    // sign-in prompt for the moment before the session resolves.
    <Show
      when={!auth.isLoading()}
      fallback={
        <Page>
          {/* TODO(wrong): the wait is plain text with no live region, so a screen reader is not told when it ends. UI.md: one polite live region owned by the page. Settle with the live region decision for route changes. */}
          <Notice>Checking sign-in status…</Notice>
        </Page>
      }
    >
      {/* A signed-out visitor is offered the one action that gets them in. */}
      <Show
        when={auth.isAuthenticated()}
        fallback={
          <Page width="narrow">
            <PageHeader
              title="Admin"
              lede="Sign in to author and publish command and unit cards."
            />
            <div>
              {/* Silver: the main action in this context (MATERIALS, */}
              {/* Controls). */}
              <Button type="button" variant="silver" onClick={auth.login}>
                Log in
              </Button>
            </div>
          </Page>
        }
      >
        <Outlet />
      </Show>
    </Show>
  );
}
