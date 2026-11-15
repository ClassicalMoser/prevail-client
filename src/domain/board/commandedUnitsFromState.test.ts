import { tempUnits } from '@classicalmoser/prevail-rules/sampleValues';
import {
  createEmptyGameState,
  createUnitInstance,
} from '@classicalmoser/prevail-rules/domain';
import type {
  Command,
  Event,
  GameState,
  IssueCommandEvent,
  UnitInstance,
} from '@classicalmoser/prevail-rules/domain';
import { unitKey } from '@gameState';
import { commandedUnitsFromState } from './commandedUnitsFromState';

function command(
  type: Command['type'],
  size: Command['size'],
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
  player: IssueCommandEvent['player'],
  commandValue: Command,
  selection: IssueCommandEvent['selection'],
): IssueCommandEvent {
  const event: IssueCommandEvent = {
    eventType: 'playerChoice',
    choiceType: 'issueCommand',
    player,
    command: commandValue,
    selection,
  };
  return event;
}

/** An order given to these units. */
function unitsOf(...units: UnitInstance[]): IssueCommandEvent['selection'] {
  return { selectionType: 'units', units };
}

/**
 * A round that logged these events. `commandedUnits` is the rules' own record
 * of who was commanded, which is how a line order's middle units are known.
 */
function withEvents(
  events: Event[],
  commandedUnits: UnitInstance[] = [],
): GameState {
  const state = createEmptyGameState('mini');
  const next: GameState = {
    ...state,
    currentRoundState: {
      ...state.currentRoundState,
      events,
      commandedUnits,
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

  it("marks the units between a line order's ends, read from the commanded record", () => {
    expect.hasAssertions();

    const first = createUnitInstance('white', tempUnits[0], 1);
    const middle = createUnitInstance('white', tempUnits[0], 2);
    const last = createUnitInstance('white', tempUnits[0], 3);
    const state = withEvents(
      [
        issue('white', command('movement', 'lines', 1), {
          selectionType: 'line',
          ends: [last, first],
        }),
      ],
      [first, middle, last],
    );
    const marks = commandedUnitsFromState(state);

    expect([...marks.keys()]).toStrictEqual([
      unitKey(first),
      unitKey(middle),
      unitKey(last),
    ]);
  }, 1000);

  it('is empty when the round has issued nothing', () => {
    expect.hasAssertions();

    const marks = commandedUnitsFromState(createEmptyGameState('mini'));
    const entries = [...marks.entries()];

    expect(entries).toStrictEqual([]);
  }, 1000);
});
