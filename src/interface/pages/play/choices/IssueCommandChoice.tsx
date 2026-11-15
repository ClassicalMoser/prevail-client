import { Button } from '@interface/components';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

// The player gives orders (§4.3): they pick a card's units on the board,
// confirm the command, and say when they are done issuing. Mounted by
// `PlayChoicePanel`.
// TODO(composition): the hint `<p class="text-xs text-muted-foreground">` is repeated in five choices (commit, rout, support, issue command, move unit, ranged); one `ChoiceHint` would hold it.
export function IssueCommandChoice(props: {
  /** How many commands are issued and which remain, from application. */
  progress: Accessor<string | undefined>;
  /** The staged units make a command the rules accept. */
  canConfirm: Accessor<boolean>;
  /** The player may stop issuing, as no command remains or none is wanted. */
  canDoneIssuing: Accessor<boolean>;
  /** The player confirmed the staged command. */
  onConfirm: () => void;
  /** The player has finished issuing commands. */
  onDoneIssuing: () => void;
}): JSX.Element {
  return (
    <>
      <Show when={props.progress()}>
        {(progress) => (
          <p class="text-xs text-muted-foreground">{progress()}</p>
        )}
      </Show>
      {/* Disabled, not hidden: the focused control stays mounted, so focus is
          not lost to the body when the command is confirmed. */}
      <Button
        type="button"
        variant="silver"
        disabled={!props.canConfirm()}
        onClick={props.onConfirm}
      >
        Confirm
      </Button>
      {/* Done issuing is bronze; Confirm is the main action here. It stays
          mounted for the same reason. */}
      <Button
        type="button"
        variant="bronze"
        disabled={!props.canDoneIssuing()}
        onClick={props.onDoneIssuing}
      >
        Done issuing
      </Button>
    </>
  );
}
