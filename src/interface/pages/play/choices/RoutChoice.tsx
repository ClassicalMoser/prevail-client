import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

export function RoutChoice(props: {
  hint: Accessor<string | undefined>;
}): JSX.Element {
  return (
    <Show when={props.hint()}>
      {(hint) => <p class="text-xs text-muted-foreground">{hint()}</p>}
    </Show>
  );
}
