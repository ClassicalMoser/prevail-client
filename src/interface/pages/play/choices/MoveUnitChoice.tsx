import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { Button } from '@interface/components';

export function MoveUnitChoice(props: {
  progress: Accessor<string | undefined>;
  commanderRide: Accessor<{ bringing: boolean } | undefined>;
  onToggleBringCommander: () => void;
}): JSX.Element {
  return (
    <>
      <Show when={props.commanderRide()}>
        {(ride) => (
          <Button
            type="button"
            variant={ride().bringing ? 'silver' : 'bronze'}
            aria-pressed={ride().bringing}
            onClick={props.onToggleBringCommander}
          >
            {ride().bringing ? 'Commander rides along' : 'Commander stays'}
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
