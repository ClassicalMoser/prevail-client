import type { Army } from '@classicalmoser/prevail-rules/domain';
import { armyDisplayName } from './armyLobbyOptionLabel';

/** The names of an army row's actions. Each carries the army, so a list of them is not "Edit, Edit, Edit". */
interface ArmyRowActionNames {
  edit: string;
  archive: string;
}

/** Names for one army's Edit and Archive, after the army's display name. */
function armyRowActionNames(army: Army): ArmyRowActionNames {
  const name = armyDisplayName(army);
  const names: ArmyRowActionNames = {
    edit: `Edit ${name}`,
    archive: `Archive ${name}`,
  };
  return names;
}

export { type ArmyRowActionNames, armyRowActionNames };
