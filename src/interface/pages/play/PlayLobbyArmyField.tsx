import { armyLobbyOptionLabel } from '@application';
import type { Army } from '@classicalmoser/prevail-rules/domain';
import { For } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { Select } from '@interface/select';

/**
 * One army select on the play lobby, plus the soft warnings under it.
 * The page owns the id signal and the warning list. This only draws them.
 * An empty id means nothing is selected yet, and the placeholder shows.
 */
function PlayLobbyArmyField(props: {
  label: string;
  armies: Accessor<Army[]>;
  armyId: Accessor<string>;
  warnings: Accessor<string[]>;
  onArmyId: (armyId: string) => void;
}): JSX.Element {
  const choices = (): { value: string; label: string }[] =>
    props.armies().map((army) => ({
      value: army.id,
      label: armyLobbyOptionLabel(army),
    }));

  return (
    <div class="flex flex-col gap-1">
      <Select
        label={props.label}
        placeholder="Select army…"
        choices={choices()}
        value={props.armyId() === '' ? undefined : props.armyId()}
        onChange={props.onArmyId}
      />
      <For each={props.warnings()}>
        {(warning) => <span class="text-destructive text-xs">{warning}</span>}
      </For>
    </div>
  );
}

export { PlayLobbyArmyField };
