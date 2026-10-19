import { Button } from '@interface/components';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

export function RangedChoice(props: {
  progress: Accessor<string | undefined>;
  canConfirm: Accessor<boolean>;
  onConfirm: () => void;
}): JSX.Element {
  return (
    <>
      <Show when={props.progress()}>
        {(progress) => (
          <p class="text-muted-foreground text-xs">{progress()}</p>
        )}
      </Show>
      <Show when={props.canConfirm()}>
        <Button type="button" size="sm" onClick={props.onConfirm}>
          Confirm attack
        </Button>
      </Show>
    </>
  );
}
