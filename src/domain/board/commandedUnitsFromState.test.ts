import {
  tempCommandCards,
  tempUnits,
} from '@classicalmoser/prevail-rules/sampleValues';
import {
  createEmptyGameState,
  createUnitInstance,
} from '@classicalmoser/prevail-rules/domain';
import type {
  Command,
  CommandCard,
  CommandSize,
  CommandType,
  GameState,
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

/** A card in play that carries `value`. */
function cardWith(value: Command): CommandCard {
  const [base] = tempCommandCards;
  return { ...base, command: value };
}

/** A round in which `units` were commanded, under these cards in play. */
function commanded(
  units: UnitInstance[],
  white: CommandCard | null,
  black: CommandCard | null,
): GameState {
  const state = createEmptyGameState('mini');
  const next: GameState = {
    ...state,
    currentRoundState: { ...state.currentRoundState, commandedUnits: units },
    cardState: {
      ...state.cardState,
      white: { ...state.cardState.white, inPlay: white },
      black: { ...state.cardState.black, inPlay: black },
    },
  };
  return next;
}

/** Commanded units carry their side's command. The map is what the board mark reads. */
describe('commandedUnitsFromState function', () => {
  it('names each commanded unit with its own side’s command in play', () => {
    expect.hasAssertions();

    const white = createUnitInstance('white', tempUnits[0], 1);
    const black = createUnitInstance('black', tempUnits[1], 1);
    const state = commanded(
      [white, black],
      cardWith(command('movement', 'units', 2)),
      cardWith(command('rangedAttack', 'units', 1)),
    );
    const marks = commandedUnitsFromState(state);

    expect([...marks.entries()]).toStrictEqual([
      [unitKey(white), 'Move 2 units'],
      [unitKey(black), 'Ranged attack 1 unit'],
    ]);
  }, 1000);

  it('marks every unit a line order commanded', () => {
    expect.hasAssertions();

    const first = createUnitInstance('white', tempUnits[0], 1);
    const middle = createUnitInstance('white', tempUnits[0], 2);
    const last = createUnitInstance('white', tempUnits[0], 3);
    const state = commanded(
      [last, middle, first],
      cardWith(command('movement', 'lines', 1)),
      null,
    );
    const marks = commandedUnitsFromState(state);

    expect([...marks.keys()]).toStrictEqual([
      unitKey(last),
      unitKey(middle),
      unitKey(first),
    ]);
  }, 1000);

  it('is empty when the round has commanded no one', () => {
    expect.hasAssertions();

    const marks = commandedUnitsFromState(createEmptyGameState('mini'));

    expect([...marks.entries()]).toStrictEqual([]);
  }, 1000);
});
