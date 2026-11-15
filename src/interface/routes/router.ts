import { createRouter } from '@tanstack/solid-router';
import { RouteError } from './RouteError';
import { routeTree } from './routeTree';

// Every route that throws shows the app's own error view instead of the router's bare default.
// The router is made once and handed to `AppShell`.
const router = createRouter({ routeTree, defaultErrorComponent: RouteError });

declare module '@tanstack/solid-router' {
  interface Register {
    router: typeof router;
  }
}

export { router };
