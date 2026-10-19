import { Button } from '@interface/components';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

export function CommitChoice(props: {
  canRefuseCommit: Accessor<boolean>;
  choicePending: Accessor<boolean>;
  onRefuseCommit: () => void;
}): JSX.Element {
  return (
    <Show when={props.canRefuseCommit()}>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={props.choicePending()}
        onClick={props.onRefuseCommit}
      >
        Don't commit
      </Button>
    </Show>
  );
}
