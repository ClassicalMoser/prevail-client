import { AppShell, initializeAppDependencies } from '@composition';
/* @refresh reload */
import { render } from 'solid-js/web';
import type { JSX } from 'solid-js';
import './styles/app.css';

// The page this app mounts into. A page without `#root` cannot show anything,
// so that is a fault to throw, not a case to carry on from.
// TODO(wrong): `as HTMLElement` asserts the element exists; if `#root` is missing the app renders into null and fails later and far from the cause. Settle by looking it up and throwing "no #root element" when it is absent.
const root = document.querySelector('#root') as HTMLElement;

/** A plain full-page message, for the loading and failed-start screens. */
const bootScreen = (message: string): JSX.Element => (
  <div class="flex min-h-screen items-center justify-center bg-background text-foreground">
    {message}
  </div>
);

// The player sees "Loading…" while the session is found out, since nothing
// else can render until the dependencies exist.
const disposeLoading = render(() => bootScreen('Loading…'), root);

try {
  // The ports, the local game's supplies and the query cache, built once and
  // passed down to the shell.
  const dependencies = await initializeAppDependencies();

  // The ports exist, so the loading screen gives way to the app.
  disposeLoading();
  render(() => <AppShell dependencies={dependencies} />, root);
} catch (error: unknown) {
  // Startup failed (a session service that cannot be reached, for instance);
  // the player is told why instead of being left on "Loading…".
  disposeLoading();
  const message =
    error instanceof Error ? error.message : 'Failed to start the app.';
  render(() => bootScreen(message), root);
}
