import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

export function MoveUnitChoice(props: {
  progress: Accessor<string | undefined>;
}): JSX.Element {
  return (
    <Show when={props.progress()}>
      {(progress) => <p class="text-xs text-ink-muted">{progress()}</p>}
    </Show>
  );
}
