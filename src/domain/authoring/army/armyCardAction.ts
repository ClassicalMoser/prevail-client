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
// Written by `unitCardAction`; read by `useArmyEditor` and the roster's count
// buttons.
interface UnitCardAction {
  /** Tells a unit action from a command one when the two are in one list. */
  kind: 'unit';
  /** The unit type's id. */
  id: string;
  /** The unit type's name, for the row. */
  name: string;
  /** The unit's cost; every copy counts toward the army's cost (§3.1.3). */
  cost: number;
  /** Copies of this unit type in the army now; zero when it is not listed. */
  count: number;
  /** There is a copy to remove. */
  canDecrease: boolean;
  /** A copy may be added: the type is in (below its limit) or a slot is free. */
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
// Written by `commandCardAction`; read by `useArmyEditor` and the card browser's
// add-or-remove button.
interface CommandCardAction {
  /** Tells a command action from a unit one when the two are in one list. */
  kind: 'command';
  /** The card's id. */
  id: string;
  /** The card's name, for the row. */
  name: string;
  /** The card's cost, which counts toward the army's cost (§3.1.3). */
  cost: number;
  /** The card is in the army now, so the button removes it. */
  inArmy: boolean;
  /** The card may be added: not listed (§3.1.5) and the mode has room. */
  canAdd: boolean;
  /** Where the card sits in the stored list; -1 when it is not there. */
  listIndex: number;
  /** The add-or-remove button's name: its word, then the card, so a list is not "Add, Add, Add". */
  toggleName: string;
}

/** Either control view; `kind` says which. What `armyCardAction` answers. */
type ArmyCardAction = UnitCardAction | CommandCardAction;

/** Catalogs are optional. A card already on the army does not need one. */
interface ArmyCardCatalogs {
  /** The published unit types, once the query has answered. */
  units: readonly UnitType[] | undefined;
  /** The published command cards, once the query has answered. */
  commands: readonly CommandCard[] | undefined;
}

/** The question `armyCardAction` answers: what may this card's control do? Built by `useArmyEditor`. */
interface ArmyCardActionQuery {
  /** The draft army the control acts on. */
  army: Army;
  /** The mode lens whose limits apply. */
  mode: GameModeName;
  /** Which kind of card the id names. */
  kind: 'unit' | 'command';
  /** The unit type or command card id. */
  id: string;
  /** Where a card not yet on the army can be found. */
  catalogs: ArmyCardCatalogs;
}

/**
 * Find, not get: `undefined` when the army and the catalog both lack the id.
 * Callers: `useArmyEditor`, before it edits a unit count.
 *
 * The roster copy wins, so an edit uses the type the army already holds.
 * The catalog is only how a type that is not listed yet can be added.
 */
function unitTypeForCard(
  units: readonly UnitCount[],
  catalog: readonly UnitType[] | undefined,
  id: string,
): UnitType | undefined {
  // A unit type already in the army is used as the army holds it, so an edit
  // never swaps the version the author chose.
  const listed = units.find((unit) => unit.unitType.id === id);
  if (listed !== undefined) {
    // The caller gets the army's own copy of the type.
    return listed.unitType;
  }

  // Otherwise the type is one the author is adding for the first time.
  const catalogued = catalog?.find((unit) => unit.id === id);

  // The caller gets the catalog's type, or nothing if the catalog is not loaded.
  return catalogued;
}

/** Same preference as {@link unitTypeForCard}: the army’s card, then the catalog. */
// Find, not get: `undefined` when neither has the id. Callers: `useArmyEditor`.
function commandCardForCard(
  cards: readonly CommandCard[],
  catalog: readonly CommandCard[] | undefined,
  id: string,
): CommandCard | undefined {
  // A card already in the army is used as the army holds it.
  const listed = cards.find((card) => card.id === id);
  if (listed !== undefined) {
    // The caller gets the army's own copy of the card.
    return listed;
  }

  // Otherwise the card is one the author is adding.
  const catalogued = catalog?.find((card) => card.id === id);

  // The caller gets the catalog's card, or nothing if the catalog is not loaded.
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
  // How many copies the army holds decides which buttons are live.
  const listed = army.units.find((entry) => entry.unitType.id === unit.id);
  const count = listed === undefined ? 0 : listed.count;

  // A unit's printed limit caps its copies (§3.1.4). The first copy also takes
  // one of the mode's unit-type slots (§3.1.3), so the mode decides that one.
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

  // The caller gets the count and the state of both buttons for the row.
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
  // The stored position is what a removal needs; -1 means the card is out.
  const listIndex = army.commandCards.findIndex(
    (listed) => listed.id === card.id,
  );
  const inArmy = listIndex !== -1;

  // No command card may appear twice (§3.1.5) and the mode caps the hand.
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

  // The caller gets whether the card is in, whether it may go in, and the
  // button's name.
  return action;
}

/**
 * The control view for a card id. Undefined means the id is not on the army
 * and not in the catalog, so there is nothing to render or edit.
 */
function armyCardAction(
  query: ArmyCardActionQuery,
  // Find, not get. Caller: `useArmyEditor`, which renders nothing for `undefined`.
): ArmyCardAction | undefined {
  // A unit control reads the unit type from the army or the catalog.
  if (query.kind === 'unit') {
    const unit = unitTypeForCard(
      query.army.units,
      query.catalogs.units,
      query.id,
    );
    if (unit === undefined) {
      // The id is on no roster and in no catalog; there is no control to show.
      return undefined;
    }
    const action = unitCardAction(query.army, query.mode, unit);

    // The caller gets the unit's count buttons.
    return action;
  }

  // Otherwise a command card control, found the same way.
  const card = commandCardForCard(
    query.army.commandCards,
    query.catalogs.commands,
    query.id,
  );
  if (card === undefined) {
    // The id is on no roster and in no catalog; there is no control to show.
    return undefined;
  }
  const action = commandCardAction(query.army, query.mode, card);

  // The caller gets the card's add-or-remove button.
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
