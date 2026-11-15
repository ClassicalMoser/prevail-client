import { QueryClient } from '@tanstack/solid-query';

/**
 * The one cache the whole app shares: every query and mutation hook reads and
 * invalidates through it. Made at import and never replaced, and handed to
 * `QueryClientProvider` by `AppShell`.
 */
// TODO(composition): a module singleton made at import, with the library's defaults (refetch on focus and on reconnect), outside the dependencies the root builds. `useArmyEditor` depends on those defaults without saying so. Settle by building it in `initializeAppDependencies` with the defaults written down.
export const queryClient = new QueryClient();
