import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { Button } from '@interface/components';

// The player moves a unit or a commander (§4.3, §4.2) by clicking the board;
// where a commander stands with the unit, they choose whether it rides along
// (§4.3.10). Mounted by `PlayChoicePanel`.
// TODO(composition): the hint `<p class="text-xs text-muted-foreground">` is repeated in five choices (commit, rout, support, issue command, move unit, ranged); one `ChoiceHint` would hold it.
export function MoveUnitChoice(props: {
  /** What to click next, in words from application. */
  progress: Accessor<string | undefined>;
  /** Present when a commander may ride with the unit; `bringing` is its state. */
  commanderRide: Accessor<{ bringing: boolean } | undefined>;
  /** The player flipped whether the commander rides along. */
  onToggleBringCommander: () => void;
}): JSX.Element {
  return (
    <>
      {/* The toggle shows only when a commander stands with the mover. */}
      <Show when={props.commanderRide()}>
        {(ride) => (
          <Button
            type="button"
            // The name is fixed and `aria-pressed` carries the state, so a
            // screen reader hears "Commander rides along, pressed" or not.
            // Silver marks the active state beside the bronze plates; that is a
            // metal standing in for a state (assessment, metalRank).
            variant={ride().bringing ? 'silver' : 'bronze'}
            aria-pressed={ride().bringing}
            onClick={props.onToggleBringCommander}
          >
            Commander rides along
          </Button>
        )}
      </Show>
      <Show when={props.progress()}>
        {(progress) => (
          <p class="text-xs text-muted-foreground">{progress()}</p>
        )}
      </Show>
    </>
  );
}
