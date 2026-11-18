import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { Checkbox } from '@interface/components';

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
      {/* The choice shows only when a commander stands with the mover. A
          ticked box says plainly whether it rides; the label is the
          question, and the box its answer. */}
      <Show when={props.commanderRide()}>
        {(ride) => (
          <Checkbox
            checked={ride().bringing}
            onChange={() => {
              props.onToggleBringCommander();
            }}
            label="Commander rides along"
          />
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
