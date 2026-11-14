import type { ErrorComponentProps } from '@tanstack/solid-router';
import { Button } from '@interface/components';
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
    <main class="container mx-auto p-4 py-8">
      <section role="alert" class="space-y-3">
        <h1 class="text-lg font-semibold">This page stopped working.</h1>
        <p class="text-muted-foreground text-sm">
          Something went wrong that the page could not recover from. Retrying
          reloads it.
        </p>
        <details class="text-sm">
          <summary>Details for a report</summary>
          <pre class="text-destructive mt-2 whitespace-pre-wrap">
            {message()}
          </pre>
        </details>
        <Button variant="silver" onClick={() => props.reset()}>
          Retry
        </Button>
      </section>
    </main>
  );
}
