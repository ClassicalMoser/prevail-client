import { armyLobbyOptionLabel } from '@application';
import type { Army } from '@classicalmoser/prevail-rules/domain';
import { For } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

/**
 * One army `<select>` on the play lobby, plus the soft warnings under it.
 * The page owns the id signal and the warning list. This only draws them.
 * An empty option value means nothing is selected yet.
 */
function PlayLobbyArmyField(props: {
  label: string;
  armies: Accessor<Army[]>;
  armyId: Accessor<string>;
  warnings: Accessor<string[]>;
  onArmyId: (armyId: string) => void;
}): JSX.Element {
  return (
    <label class="flex flex-col gap-1 text-sm">
      <span class="font-medium">{props.label}</span>
      <select
        class="border-input bg-paper-deep rounded-md border px-3 py-2"
        value={props.armyId()}
        onChange={(event) => props.onArmyId(event.currentTarget.value)}
      >
        <option value="">Select army…</option>
        <For each={props.armies()}>
          {(army) => (
            <option value={army.id}>{armyLobbyOptionLabel(army)}</option>
          )}
        </For>
      </select>
      <For each={props.warnings()}>
        {(warning) => <span class="text-destructive text-xs">{warning}</span>}
      </For>
    </label>
  );
}

export { PlayLobbyArmyField };
