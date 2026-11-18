import { AuthContext, CoreProvider, ServerPortsContext } from '@application';
import { router } from '@interface';
import { QueryClientProvider } from '@tanstack/solid-query';
import { SolidQueryDevtools } from '@tanstack/solid-query-devtools';
import { RouterProvider } from '@tanstack/solid-router';
import { Show } from 'solid-js';
import type { JSX } from 'solid-js';
import type { AppDependencies } from './dependencies';

/**
 * The whole app: the providers in the order the layers need them, then the
 * router. Mounted by `src/index.tsx` once the dependencies are built.
 * Everything below reads its ports from these providers, never a global.
 * `dependencies` is what `initializeAppDependencies` returned.
 */
export function AppShell(props: {
  dependencies: AppDependencies;
}): JSX.Element {
  // The singletons the root built before rendering and passed in; read once,
  // since they are the same for the whole session.
  // eslint-disable-next-line solid/reactivity -- constants built once at the root, never replaced
  const dependencies = props.dependencies;
  const { authPort, serverPorts, engineStorage, localGame, queryClient } =
    dependencies;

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
          {/* The cache inspector is left out unless asked for */}
          {/* (`VITE_QUERY_DEVTOOLS=true`), and starts shut when it is. */}
          <Show when={import.meta.env.VITE_QUERY_DEVTOOLS === 'true'}>
            <SolidQueryDevtools initialIsOpen={false} />
          </Show>
        </ServerPortsContext.Provider>
      </QueryClientProvider>
    </AuthContext.Provider>
  );
}
