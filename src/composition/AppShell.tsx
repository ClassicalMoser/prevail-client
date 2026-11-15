import { AuthContext, CoreProvider, ServerPortsContext } from '@application';
import { router } from '@interface';
import { QueryClientProvider } from '@tanstack/solid-query';
import { SolidQueryDevtools } from '@tanstack/solid-query-devtools';
import { RouterProvider } from '@tanstack/solid-router';
import type { JSX } from 'solid-js';
import { appDependencies } from './dependencies';
import { queryClient } from './queryClient';

/**
 * The whole app: the providers in the order the layers need them, then the
 * router. Mounted by `src/index.tsx` once the dependencies are built.
 * Everything below reads its ports from these providers, never a global.
 */
export function AppShell(): JSX.Element {
  // The singletons the root built before rendering; read once, since they are
  // the same for the whole session.
  const { authPort, serverPorts, engineStorage, localGame } = appDependencies();

  // Auth is outermost, since the server ports' token getter and the nav read
  // the session. The cache sits outside the ports so every query hook can
  // reach it, and the core sits inside them so the local game can too.
  return (
    <AuthContext.Provider value={authPort}>
      <QueryClientProvider client={queryClient}>
        <ServerPortsContext.Provider value={serverPorts}>
          <CoreProvider engineStorage={engineStorage} localGame={localGame}>
            <RouterProvider router={router} />
          </CoreProvider>
          {/* The cache inspector starts shut so it does not cover the page. */}
          <SolidQueryDevtools initialIsOpen={false} />
        </ServerPortsContext.Provider>
      </QueryClientProvider>
    </AuthContext.Provider>
  );
}
