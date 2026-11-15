import type { Army } from '@classicalmoser/prevail-rules/domain';
import { armyDisplayName } from './armyLobbyOptionLabel';

/** The names of an army row's actions. Each carries the army, so a list of them is not "Edit, Edit, Edit". */
interface ArmyRowActionNames {
  /** The accessible name of the row's Edit control, naming the army. */
  edit: string;
  /** The accessible name of the row's Archive control, naming the army. */
  archive: string;
}

/** Names for one army's Edit and Archive, after the army's display name. */
// Called by the armies page for each row's two buttons.
function armyRowActionNames(army: Army): ArmyRowActionNames {
  // A screen-reader user hears one list of buttons, so each says which army
  // it acts on.
  const name = armyDisplayName(army);
  const names: ArmyRowActionNames = {
    edit: `Edit ${name}`,
    archive: `Archive ${name}`,
  };

  // The caller gets both names for the row.
  return names;
}

export { type ArmyRowActionNames, armyRowActionNames };
