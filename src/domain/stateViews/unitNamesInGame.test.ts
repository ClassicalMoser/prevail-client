import { tempUnits } from '@classicalmoser/prevail-rules/sampleValues';
import {
  addUnitToBoard,
  createEmptyGameState,
  createUnitInstance,
} from '@classicalmoser/prevail-rules/domain';
import { unitNamesInGame } from './unitNamesInGame';

describe('unitNamesInGame function', () => {
  it('names the unit types on the board and in reserve, for both sides', () => {
    expect.hasAssertions();
    const [onBoard, inReserve] = tempUnits;
    const empty = createEmptyGameState('mini');
    const state = {
      ...empty,
      boardState: addUnitToBoard(empty.boardState, {
        unit: createUnitInstance('black', onBoard, 1),
        placement: { coordinate: 'A-1', facing: 'south' },
      }),
      reservedUnits: [createUnitInstance('white', inReserve, 1)],
    };

    expect(Object.fromEntries(unitNamesInGame(state))).toStrictEqual({
      [onBoard.id]: onBoard.name,
      [inReserve.id]: inReserve.name,
    });
  }, 1000);

  it('names nothing before a game arrives', () => {
    expect.hasAssertions();

    expect(unitNamesInGame(undefined).size).toBe(0);
  }, 1000);
});
