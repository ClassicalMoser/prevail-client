import type { ErrorComponentProps } from '@tanstack/solid-router';
import { Button, Notice, Page, PageHeader } from '@interface/components';
import type { JSX } from 'solid-js';

/**
 * What a page shows when something under it threw.
 *
 * The client lets a fault throw where it is found (DESIGN.md, Faults and
 * absence), so this is where the player meets one. The page says plainly that
 * it stopped, keeps the fault's own message for whoever reports it, and offers
 * a retry: the router re-renders the route from scratch.
 */
export function RouteError(props: ErrorComponentProps): JSX.Element {
  // The message is the throw's own words; anything thrown that is not an Error is shown as text.
  const message = (): string =>
    props.error instanceof Error ? props.error.message : String(props.error);

  return (
    <Page width="narrow">
      {/* The one `role="alert"` in the interface: a thrown fault is */}
      {/* announced at once, since the page the player was on is gone. */}
      <section role="alert" class="flex flex-col gap-4">
        <PageHeader
          title="This page stopped"
          lede="Something went wrong that the page could not recover from. Retrying reloads it."
        />
        {/* The raw message is folded away: a player needs to know the page */}
        {/* stopped, and only whoever reports it needs the text. */}
        <Notice tone="destructive">
          <details>
            <summary>Details for a report</summary>
            <pre class="mt-2 whitespace-pre-wrap">{message()}</pre>
          </details>
        </Notice>
        <div>
          {/* Silver: the one thing to do here. */}
          <Button variant="silver" onClick={() => props.reset()}>
            Retry
          </Button>
        </div>
      </section>
    </Page>
  );
}
