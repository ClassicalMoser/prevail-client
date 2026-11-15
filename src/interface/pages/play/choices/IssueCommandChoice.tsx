import { Button } from '@interface/components';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

// The player gives orders (§4.3): they pick a card's units on the board,
// confirm the command, and say when they are done issuing. Mounted by
// `PlayChoicePanel`. TODO(composition): the hint `<p class="text-xs
// text-muted-foreground">` is repeated in five choices (commit, rout, support,
// issue command, move unit, ranged); one `ChoiceHint` would hold it.
// TODO(wrong): Confirm is inside `<Show when={canConfirm()}>` rather than
// disabled, so when it unmounts after a click focus falls to `<body>` (UI.md
// Input: focus is never lost to `<body>`).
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
      <Show when={props.canConfirm()}>
        <Button type="button" variant="silver" onClick={props.onConfirm}>
          Confirm
        </Button>
      </Show>
      {/* Done issuing is bronze; Confirm is the main action here. */}
      <Show when={props.canDoneIssuing()}>
        <Button type="button" variant="bronze" onClick={props.onDoneIssuing}>
          Done issuing
        </Button>
      </Show>
    </>
  );
}
