import { useAuth } from '@application';
import { Button, Notice, Page, PageHeader } from '@interface/components';
import { Outlet } from '@tanstack/solid-router';
import { Show } from 'solid-js';
import type { JSX } from 'solid-js';

export function AdminLayout(): JSX.Element {
  const auth = useAuth();

  return (
    <Show
      when={!auth.isLoading()}
      fallback={
        <Page>
          <Notice>Checking sign-in status…</Notice>
        </Page>
      }
    >
      <Show
        when={auth.isAuthenticated()}
        fallback={
          <Page width="narrow">
            <PageHeader
              title="Admin"
              lede="Sign in to author and publish command and unit cards."
            />
            <div>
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
