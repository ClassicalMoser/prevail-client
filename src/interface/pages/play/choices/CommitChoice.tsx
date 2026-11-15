import { Button } from '@interface/components';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

// The player is asked to commit a card to a melee, a move or a ranged attack
// (§8) by choosing it in their hand; this rail says what is being asked and
// offers the other answer, not to commit. Mounted by `PlayChoicePanel`.
// TODO(composition): the hint `<p class="text-xs text-muted-foreground">` is
// repeated in five choices (commit, rout, support, issue command, move unit,
// ranged); one `ChoiceHint` would hold it.
export function CommitChoice(props: {
  /** What the commit asks, in words from application. */
  hint: Accessor<string | undefined>;
  /** The rules allow declining to commit. */
  canRefuseCommit: Accessor<boolean>;
  /** A choice is with the server. */
  choicePending: Accessor<boolean>;
  /** The player declined to commit. */
  onRefuseCommit: () => void;
}): JSX.Element {
  return (
    <>
      <Show when={props.hint()}>
        {(hint) => <p class="text-xs text-muted-foreground">{hint()}</p>}
      </Show>
      {/* Declining is offered where allowed; disabled while pending. */}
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
