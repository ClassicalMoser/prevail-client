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
// Mounted by `PlayLobbyPage` once per side. The player picks which of their
// armies fights for that side (§3.1).
function PlayLobbyArmyField(props: {
  /** The select's label, such as "White army". */
  label: string;
  /** The armies that meet the chosen mode. */
  armies: Accessor<Army[]>;
  /** The chosen army's id; empty when none is chosen. */
  armyId: Accessor<string>;
  /** The player chose an army. */
  onArmyId: (armyId: string) => void;
}): JSX.Element {
  // Each option names the army and its size, so two similar armies differ.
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
      // An empty id is shown as the placeholder, not as a selected blank.
      value={props.armyId() === '' ? undefined : props.armyId()}
      onChange={props.onArmyId}
    />
  );
}

export { PlayLobbyArmyField };
