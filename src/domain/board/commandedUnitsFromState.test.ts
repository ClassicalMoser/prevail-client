import { tempUnits } from '@classicalmoser/prevail-rules/sampleValues';
import {
  createEmptyGameState,
  createUnitInstance,
} from '@classicalmoser/prevail-rules/domain';
import type {
  Command,
  CommandSize,
  CommandType,
  Event,
  GameState,
  IssueCommandEvent,
  OrderSelection,
  PlayerSide,
  UnitInstance,
} from '@classicalmoser/prevail-rules/domain';
import { unitKey } from '@gameState';
import { commandedUnitsFromState } from './commandedUnitsFromState';

function command(
  type: CommandType,
  size: CommandSize,
  number: number,
): Command {
  const value: Command = {
    type,
    size,
    number,
    restrictions: {
      restrictionType: 'none',
      inspirationRangeRestriction: -1,
    },
    modifiers: [],
  };
  return value;
}

function issue(
  player: PlayerSide,
  commandValue: Command,
  selection: OrderSelection,
): IssueCommandEvent {
  const event: IssueCommandEvent = {
    eventType: 'playerChoice',
    choiceType: 'issueCommand',
    player,
    order: { command: commandValue, selection },
  };
  return event;
}

/** An order given to these units. */
function unitsOf(...units: UnitInstance[]): OrderSelection {
  return { selectionType: 'units', units };
}

/** A round that logged these events. */
function withEvents(events: Event[]): GameState {
  const state = createEmptyGameState('mini');
  const next: GameState = {
    ...state,
    currentRoundState: {
      ...state.currentRoundState,
      events,
    },
  };
  return next;
}

/** Issued commands name the units. The map is what the board mark reads. */
describe('commandedUnitsFromState function', () => {
  it('maps each side to its first command and ignores a later order for the same unit', () => {
    expect.hasAssertions();

    const white = createUnitInstance('white', tempUnits[0], 1);
    const black = createUnitInstance('black', tempUnits[1], 1);
    const state = withEvents([
      issue('white', command('movement', 'units', 2), unitsOf(white)),
      issue('black', command('rangedAttack', 'units', 1), unitsOf(black)),
      issue('white', command('movement', 'units', 1), unitsOf(white)),
    ]);
    const marks = commandedUnitsFromState(state);

    expect([...marks.entries()]).toStrictEqual([
      [unitKey(white), 'Move 2 units'],
      [unitKey(black), 'Ranged attack 1 unit'],
    ]);
  }, 1000);

  it('marks every unit a line order lists', () => {
    expect.hasAssertions();

    const first = createUnitInstance('white', tempUnits[0], 1);
    const middle = createUnitInstance('white', tempUnits[0], 2);
    const last = createUnitInstance('white', tempUnits[0], 3);
    const state = withEvents([
      issue('white', command('movement', 'lines', 1), {
        selectionType: 'line',
        units: [last, middle, first],
      }),
    ]);
    const marks = commandedUnitsFromState(state);

    expect([...marks.keys()]).toStrictEqual([
      unitKey(last),
      unitKey(middle),
      unitKey(first),
    ]);
  }, 1000);

  it('marks nobody for a player who stops issuing', () => {
    expect.hasAssertions();

    const stop: IssueCommandEvent = {
      eventType: 'playerChoice',
      choiceType: 'issueCommand',
      player: 'white',
      order: null,
    };
    const marks = commandedUnitsFromState(withEvents([stop]));

    expect([...marks.entries()]).toStrictEqual([]);
  }, 1000);

  it('is empty when the round has issued nothing', () => {
    expect.hasAssertions();

    const marks = commandedUnitsFromState(createEmptyGameState('mini'));
    const entries = [...marks.entries()];

    expect(entries).toStrictEqual([]);
  }, 1000);
});
