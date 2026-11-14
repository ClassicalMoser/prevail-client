import type {
  Army,
  CommandCard,
  GameModeName,
  UnitCount,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import { armyCanAddUnit } from './armyDraftEdits';
import { canAddCommandCard, maxCopiesForUnit } from './armyEditLimits';

/**
 * What the count buttons may do for one unit type.
 * The interface renders this. It does not decide it.
 */
interface UnitCardAction {
  kind: 'unit';
  id: string;
  name: string;
  cost: number;
  count: number;
  canDecrease: boolean;
  canIncrease: boolean;
  /** The − button's name. It carries the unit, so a list of them is not "Decrease, Decrease". */
  decreaseName: string;
  /** The + button's name. */
  increaseName: string;
}

/**
 * What add or remove may do for one command card.
 * `listIndex` is the stored army order. -1 means the card is not in the army.
 */
interface CommandCardAction {
  kind: 'command';
  id: string;
  name: string;
  cost: number;
  inArmy: boolean;
  canAdd: boolean;
  listIndex: number;
  /** The add-or-remove button's name: its word, then the card, so a list is not "Add, Add, Add". */
  toggleName: string;
}

type ArmyCardAction = UnitCardAction | CommandCardAction;

/** Catalogs are optional. A card already on the army does not need one. */
interface ArmyCardCatalogs {
  units: readonly UnitType[] | undefined;
  commands: readonly CommandCard[] | undefined;
}

interface ArmyCardActionQuery {
  army: Army;
  mode: GameModeName;
  kind: 'unit' | 'command';
  id: string;
  catalogs: ArmyCardCatalogs;
}

/**
 * The roster copy wins, so an edit uses the type the army already holds.
 * The catalog is only how a type that is not listed yet can be added.
 */
function unitTypeForCard(
  units: readonly UnitCount[],
  catalog: readonly UnitType[] | undefined,
  id: string,
): UnitType | undefined {
  const listed = units.find((unit) => unit.unitType.id === id);
  if (listed !== undefined) {
    return listed.unitType;
  }
  const catalogued = catalog?.find((unit) => unit.id === id);
  return catalogued;
}

/** Same preference as {@link unitTypeForCard}: the army’s card, then the catalog. */
function commandCardForCard(
  cards: readonly CommandCard[],
  catalog: readonly CommandCard[] | undefined,
  id: string,
): CommandCard | undefined {
  const listed = cards.find((card) => card.id === id);
  if (listed !== undefined) {
    return listed;
  }
  const catalogued = catalog?.find((card) => card.id === id);
  return catalogued;
}

/**
 * The control view for one unit type under the current mode lens.
 * Zero means the type is absent, so the mode’s slot cap decides the first copy.
 * A listed type increases only until its own copy limit.
 */
function unitCardAction(
  army: Army,
  mode: GameModeName,
  unit: UnitType,
): UnitCardAction {
  const listed = army.units.find((entry) => entry.unitType.id === unit.id);
  const count = listed === undefined ? 0 : listed.count;
  const maxCount = maxCopiesForUnit(unit);
  const canIncrease =
    count === 0 ? armyCanAddUnit(army, mode, unit) : count < maxCount;
  const action: UnitCardAction = {
    kind: 'unit',
    id: unit.id,
    name: unit.name,
    cost: unit.cost,
    count,
    canDecrease: count > 0,
    canIncrease,
    decreaseName: `Remove one ${unit.name}`,
    increaseName: `Add one ${unit.name}`,
  };
  return action;
}

/**
 * The control view for one command card.
 * Add is refused when the card is already listed or the mode cap is full.
 * Remove uses `listIndex` in the stored list, not the initiative display order.
 */
function commandCardAction(
  army: Army,
  mode: GameModeName,
  card: CommandCard,
): CommandCardAction {
  const listIndex = army.commandCards.findIndex(
    (listed) => listed.id === card.id,
  );
  const inArmy = listIndex !== -1;
  const canAdd = canAddCommandCard(army, mode, card);
  const action: CommandCardAction = {
    kind: 'command',
    id: card.id,
    name: card.name,
    cost: card.cost,
    inArmy,
    canAdd,
    listIndex,
    toggleName: inArmy
      ? `Remove ${card.name} from the army`
      : `Add ${card.name} to the army`,
  };
  return action;
}

/**
 * The control view for a card id. Undefined means the id is not on the army
 * and not in the catalog, so there is nothing to render or edit.
 */
function armyCardAction(
  query: ArmyCardActionQuery,
): ArmyCardAction | undefined {
  if (query.kind === 'unit') {
    const unit = unitTypeForCard(
      query.army.units,
      query.catalogs.units,
      query.id,
    );
    if (unit === undefined) {
      return undefined;
    }
    const action = unitCardAction(query.army, query.mode, unit);
    return action;
  }
  const card = commandCardForCard(
    query.army.commandCards,
    query.catalogs.commands,
    query.id,
  );
  if (card === undefined) {
    return undefined;
  }
  const action = commandCardAction(query.army, query.mode, card);
  return action;
}

export {
  type ArmyCardAction,
  type ArmyCardActionQuery,
  type ArmyCardCatalogs,
  type CommandCardAction,
  type UnitCardAction,
  armyCardAction,
  commandCardAction,
  commandCardForCard,
  unitCardAction,
  unitTypeForCard,
};
