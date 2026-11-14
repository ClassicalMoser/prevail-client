import { Button } from '@interface/components';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

export function IssueCommandChoice(props: {
  progress: Accessor<string | undefined>;
  canConfirm: Accessor<boolean>;
  canDoneIssuing: Accessor<boolean>;
  onConfirm: () => void;
  onDoneIssuing: () => void;
}): JSX.Element {
  return (
    <>
      <Show when={props.progress()}>
        {(progress) => (
          <p class="text-xs text-muted-foreground">{progress()}</p>
        )}
      </Show>
      <Show when={props.canConfirm()}>
        <Button type="button" variant="silver" onClick={props.onConfirm}>
          Confirm
        </Button>
      </Show>
      <Show when={props.canDoneIssuing()}>
        <Button type="button" variant="bronze" onClick={props.onDoneIssuing}>
          Done issuing
        </Button>
      </Show>
    </>
  );
}
