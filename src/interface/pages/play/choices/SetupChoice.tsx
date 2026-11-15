import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

// The player places units and then their commander in their zone (§3.5). This
// rail says when the commander is next and when there is nothing to place.
// Mounted by `PlayChoicePanel`.
export function SetupChoice(props: {
  /** All units are placed; the commander goes next (§3.5.3). */
  awaitingCommander: Accessor<boolean>;
  /** This seat has units left to place. */
  hasSetupUnits: Accessor<boolean>;
}): JSX.Element {
  return (
    <>
      <Show when={props.awaitingCommander()}>
        <p class="text-xs font-medium text-foreground">
          Choose a setup-zone cell for your commander.
        </p>
      </Show>
      {/* A seat with nothing reserved is a setup fault, shown red. */}
      <Show when={!props.hasSetupUnits()}>
        <p class="text-destructive text-xs">No reserved units for this seat.</p>
      </Show>
    </>
  );
}
