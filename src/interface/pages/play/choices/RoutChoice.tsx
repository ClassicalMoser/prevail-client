import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

// The player discards cards to pay for a rout (§9.3.2), choosing them in their
// hand; this line says how many. Mounted by `PlayChoicePanel`.
export function RoutChoice(props: {
  /** What the discard asks, in words from application. */
  hint: Accessor<string | undefined>;
}): JSX.Element {
  return (
    <Show when={props.hint()}>
      {(hint) => <p class="text-xs text-muted-foreground">{hint()}</p>}
    </Show>
  );
}
