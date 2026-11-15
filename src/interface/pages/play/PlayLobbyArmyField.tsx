import { armyLobbyOptionLabel } from '@application';
import type { Army } from '@classicalmoser/prevail-rules/domain';
import type { Accessor, JSX } from 'solid-js';
import { Select } from '@interface/select';

/**
 * One army select on the play lobby. The page owns the id signal and passes
 * only the armies that meet the chosen mode, so no army offered needs a
 * warning. An empty id means nothing is selected yet, and the placeholder
 * shows.
 */
function PlayLobbyArmyField(props: {
  label: string;
  armies: Accessor<Army[]>;
  armyId: Accessor<string>;
  onArmyId: (armyId: string) => void;
}): JSX.Element {
  const choices = (): { value: string; label: string }[] =>
    props.armies().map((army) => ({
      value: army.id,
      label: armyLobbyOptionLabel(army),
    }));

  return (
    <Select
      label={props.label}
      placeholder="Select army…"
      choices={choices()}
      value={props.armyId() === '' ? undefined : props.armyId()}
      onChange={props.onArmyId}
    />
  );
}

export { PlayLobbyArmyField };
