import { Button } from '@interface/components';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

// The player gives orders (§4.3): they pick the units, or the lines, of their
// card's command on the board and confirm them all at once, or issue none.
// Mounted by `PlayChoicePanel`.
// TODO(composition): the hint `<p class="text-xs text-muted-foreground">` is repeated in five choices (commit, rout, support, issue command, move unit, ranged); one `ChoiceHint` would hold it.
export function IssueCommandChoice(props: {
  /** How far the staged orders have come, from application. */
  progress: Accessor<string | undefined>;
  /** The staged orders are ones the rules accept. */
  canConfirm: Accessor<boolean>;
  /** The player may issue no orders. */
  canIssueNoOrders: Accessor<boolean>;
  /** The player confirmed the staged orders. */
  onConfirm: () => void;
  /** The player issues no orders. */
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
          not lost to the body when the orders are confirmed. */}
      <Button
        type="button"
        variant="silver"
        disabled={!props.canConfirm()}
        onClick={props.onConfirm}
      >
        Confirm
      </Button>
      {/* Issue no orders is bronze; Confirm is the main action here. It
          stays mounted for the same reason. */}
      <Button
        type="button"
        variant="bronze"
        disabled={!props.canIssueNoOrders()}
        onClick={props.onDoneIssuing}
      >
        Issue no orders
      </Button>
    </>
  );
}
