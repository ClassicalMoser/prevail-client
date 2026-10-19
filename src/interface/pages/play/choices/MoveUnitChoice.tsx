import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

export function MoveUnitChoice(props: {
  progress: Accessor<string | undefined>;
}): JSX.Element {
  return (
    <Show when={props.progress()}>
      {(progress) => <p class="text-muted-foreground text-xs">{progress()}</p>}
    </Show>
  );
}
