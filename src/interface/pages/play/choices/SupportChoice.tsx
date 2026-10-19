import { Button } from '@interface/components';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

export function SupportChoice(props: {
  hint: Accessor<string | undefined>;
  canConfirm: Accessor<boolean>;
  onConfirm: () => void;
}): JSX.Element {
  return (
    <>
      <Show when={props.hint()}>
        {(hint) => <p class="text-muted-foreground text-xs">{hint()}</p>}
      </Show>
      <Show when={props.canConfirm()}>
        <Button type="button" size="sm" onClick={props.onConfirm}>
          Confirm support
        </Button>
      </Show>
    </>
  );
}
