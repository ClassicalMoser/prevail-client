import { Button } from '@interface/components';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

export function CommitChoice(props: {
  hint: Accessor<string | undefined>;
  canRefuseCommit: Accessor<boolean>;
  choicePending: Accessor<boolean>;
  onRefuseCommit: () => void;
}): JSX.Element {
  return (
    <>
      <Show when={props.hint()}>
        {(hint) => <p class="text-xs text-muted-foreground">{hint()}</p>}
      </Show>
      <Show when={props.canRefuseCommit()}>
        <Button
          type="button"
          variant="bronze"
          disabled={props.choicePending()}
          onClick={props.onRefuseCommit}
        >
          Don't commit
        </Button>
      </Show>
    </>
  );
}
