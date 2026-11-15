import { Button } from '@interface/components';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

// The player picks a unit to make a ranged attack (§7.4) and confirms it.
// Mounted by `PlayChoicePanel` for choosing the shooter and performing the
// attack.
// TODO(composition): the hint `<p class="text-xs text-muted-foreground">` is repeated in five choices (commit, rout, support, issue command, move unit, ranged); one `ChoiceHint` would hold it.
export function RangedChoice(props: {
  /** What to click next, in words from application. */
  progress: Accessor<string | undefined>;
  /** The staged shooter and supporters make an attack the rules accept. */
  canConfirm: Accessor<boolean>;
  /** The player confirmed the ranged attack. */
  onConfirm: () => void;
}): JSX.Element {
  return (
    <>
      <Show when={props.progress()}>
        {(progress) => (
          <p class="text-xs text-muted-foreground">{progress()}</p>
        )}
      </Show>
      {/* Disabled, not hidden: the focused control stays mounted, so focus is
          not lost to the body when the attack is confirmed. */}
      <Button
        type="button"
        variant="silver"
        disabled={!props.canConfirm()}
        onClick={props.onConfirm}
      >
        Confirm attack
      </Button>
    </>
  );
}
