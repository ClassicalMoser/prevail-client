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
          <p class="text-muted-foreground text-xs">{progress()}</p>
        )}
      </Show>
      <Show when={props.canConfirm()}>
        <Button type="button" size="sm" onClick={props.onConfirm}>
          Confirm
        </Button>
      </Show>
      <Show when={props.canDoneIssuing()}>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={props.onDoneIssuing}
        >
          Done issuing
        </Button>
      </Show>
    </>
  );
}
