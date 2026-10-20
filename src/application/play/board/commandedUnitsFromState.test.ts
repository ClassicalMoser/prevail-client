import {
  createEmptyGameState,
  createUnitInstance,
  tempUnits,
} from '@classicalmoser/prevail-rules/domain';
import type {
  Command,
  Event,
  GameState,
  IssueCommandEvent,
} from '@classicalmoser/prevail-rules/domain';
import { unitKey } from '../selection';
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
  units: IssueCommandEvent['units'],
  eventNumber: number,
): IssueCommandEvent {
  const event: IssueCommandEvent = {
    eventType: 'playerChoice',
    choiceType: 'issueCommand',
    eventNumber,
    player,
    command: commandValue,
    units,
  };
  return event;
}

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
describe('commanded units from state', () => {
  it('maps each side to its first command and ignores a later order for the same unit', () => {
    expect.hasAssertions();

    const white = createUnitInstance('white', tempUnits[0], 1);
    const black = createUnitInstance('black', tempUnits[1], 1);
    const state = withEvents([
      issue('white', command('movement', 'units', 2), [white], 0),
      issue('black', command('rangedAttack', 'lines', 1), [black], 1),
      issue('white', command('movement', 'lines', 1), [white], 2),
    ]);
    const marks = commandedUnitsFromState(state);

    expect([...marks.entries()]).toStrictEqual([
      [unitKey(white), 'Move 2 units'],
      [unitKey(black), 'Ranged attack 1 line'],
    ]);
  }, 1000);

  it('is empty when the round has issued nothing', () => {
    expect.hasAssertions();

    const marks = commandedUnitsFromState(createEmptyGameState('mini'));
    const entries = [...marks.entries()];

    expect(entries).toStrictEqual([]);
  }, 1000);
});
