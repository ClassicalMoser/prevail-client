import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

export function SetupChoice(props: {
  awaitingCommander: Accessor<boolean>;
  hasSetupUnits: Accessor<boolean>;
}): JSX.Element {
  return (
    <>
      <Show when={props.awaitingCommander()}>
        <p class="text-bronze-ink dark:text-bronze text-xs font-medium">
          Choose a setup-zone cell for your commander.
        </p>
      </Show>
      <Show when={!props.hasSetupUnits()}>
        <p class="text-destructive text-xs">No reserved units for this seat.</p>
      </Show>
    </>
  );
}
